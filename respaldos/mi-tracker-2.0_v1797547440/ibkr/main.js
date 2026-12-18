import { DEFAULTS, validateSettings } from './settings.js';
import { loadAccount, keepPrevious, loadFicha, createFichaSession, pinModel } from './load.js';
import { posicionesModel, renderPosiciones } from './view-posiciones.js';
import { parseResearch } from './research.js';
import { parseNews } from './news.js';
import { openStore } from './store.js';
import { createSaver, singleFlight, createProposalSession } from './state.js';
import { h } from './dom.js';
import { cuentaModel, renderCuenta } from './view-cuenta.js';
import { fetchPlanQuotes, proposePlans } from './plans.js';
import { applyChoice, noteDraft } from './diary.js';
import { createExplorer } from './explore.js';
import { createDraft, freshDraft } from './orders.js';
import { createBatchSession, pendingLines } from './batch.js';
import { estrategiaModel, createAmountSync, renderEstrategia } from './view-estrategia.js';

const VIEWS = ['cuenta', 'posiciones', 'estrategia'];
let root = null;
const $ = id => root.querySelector(`#ibkr-${id}`);
const state = {
  ready: false, loading: true, mcp: null, sample: null, store: null,
  settings: structuredClone(DEFAULTS), diary: null, researchDoc: undefined, newsDoc: undefined, account: null,
  view: 'cuenta', period: '1Y',
  amountRaw: '', unreachable: [], plannedAt: null, proposing: false, choosing: null, limitsMessage: null,
};
const notices = new Map();

const research = () => parseResearch(state.researchDoc, new Date());
const model = () => cuentaModel(state.account, state.settings, research().reviews, new Date());

function notice(key, text) {
  if (text) notices.set(key, text); else notices.delete(key);
  draw();
}

function draw() {
  const vm = model();
  const messages = [...notices.values(), vm.banner, ...vm.sectionNotes.map(n => n.text)].filter(Boolean);
  $('warnings').replaceChildren(...messages.map(text => h('p', { class: 'warn' }, text)));
  $('updated').textContent = state.loading ? 'Leyendo IBKR…' : vm.atText;
  $('refresh').disabled = state.loading;
  // Solo se dibuja la pestaña a la vista; las otras se dibujan al abrirlas.
  if (state.view === 'cuenta') {
    renderCuenta($('cuenta'), vm, {
      period: state.period,
      onPeriod: p => { state.period = p; draw(); },
    });
  }
  drawPositions();
  drawStrategy();
}

const ficha = createFichaSession((id, range) => loadFicha(state.mcp, id, range), () => drawPositions());

function drawPositions() {
  if (state.view !== 'posiciones') return;
  if (state.loading && !state.account) return;
  renderPosiciones($('posiciones'), posicionesModel(state.account, state.diary), ficha);
}

const writeSettings = createSaver({
  get: () => state.settings,
  set: value => { state.settings = value; },
  // Siempre se relee antes de escribir: puede haber cambiado en otro dispositivo.
  read: async () => {
    if (!state.store) throw new Error('sin almacenamiento');
    return state.store.loadSettings();
  },
  write: value => state.store.saveSettings(value),
});

const writeDiary = createSaver({
  get: () => ({ entries: state.diary }),
  set: value => { state.diary = value.entries; },
  // Si la lectura falla no se escribe, para no perder decisiones.
  read: async () => {
    if (!state.store) throw new Error('sin diario');
    return { entries: await state.store.loadDiary() };
  },
  write: value => state.store.saveDiary(value.entries),
});

async function saveDiary(change) {
  const saved = await writeDiary(current => ({ entries: change(current.entries) }));
  notice('diary-save', saved ? null : 'No pude guardar tu diario.');
  return saved;
}

// ---- Claude con herramientas de solo lectura ----
async function explorerFor() {
  const limits = await state.sample?.limits?.().catch(() => null);
  if (!limits?.tools || !state.mcp) return null;
  const explorer = createExplorer(state.mcp, new Date());
  return { ...explorer, tools: explorer.tools.slice(0, limits.tools.maxCount ?? explorer.tools.length) };
}

// ---- Estrategia ----
const plans = createProposalSession(async (amountMxn, description) => {
  const a = state.account;
  const { instruments } = research();
  const [quotes, explorer] = await Promise.all([fetchPlanQuotes(state.mcp, instruments), explorerFor()]);
  const result = await proposePlans(state.sample, {
    amountMxn, description, instruments, quotes, explorer, diary: state.diary ?? [], settings: state.settings,
    mxnPerUsd: a?.balances?.fx?.mxnPerUsd ?? null, positions: a?.positions ?? null, positionRows: a?.positionRows ?? [],
    positionsKnown: Array.isArray(a?.positions), watchSymbols: (a?.watchlist ?? []).map(i => i.symbol),
    news: parseNews(state.newsDoc, new Date()).items,
  });
  Object.assign(state, { unreachable: result.unreachable, plannedAt: Date.now() });
  return result;
}, () => drawStrategy());

const syncAmount = createAmountSync(plans);
const strategy = () => estrategiaModel(state.account, state.settings, research(), state.diary, new Date());

// Todas las órdenes de un plan juntas; cada borrador creado se anota en el diario al momento.
const batch = createBatchSession({
  prepare: line => freshDraft(state.mcp, line),
  create: (draft, options) => createDraft(state.mcp, draft, options),
  save: (decisionId, symbol, result) => saveDiary(entries => noteDraft(entries, decisionId, symbol, { id: result.id, url: result.url, at: new Date().toISOString() })),
  onChange: () => draw(),
});

function drawStrategy() {
  const m = strategy();
  syncAmount(m.cash, state.amountRaw);
  if (state.view !== 'estrategia') return;
  renderEstrategia($('estrategia'), m, {
    session: plans, batch, canSend: Boolean(state.mcp), account: state.account, settings: state.settings, loading: state.loading || state.proposing,
    canAsk: Boolean(state.sample && state.mcp), amountRaw: state.amountRaw, unreachable: state.unreachable, plannedAt: state.plannedAt,
    choosing: state.choosing, limitsMessage: state.limitsMessage,
    isChosen: key => Boolean(state.diary?.some(d => d.id === key)),
    onAmount: value => { state.amountRaw = value; drawStrategy(); },
    onPropose: propose,
    onChoose: choose,
    onSaveLimits: saveLimits,
    onPrepareAll: decision => batch.start(decision),
    onSendAll: sendAll,
  });
}

async function propose() {
  if (state.proposing || plans.state.busy) return;
  state.proposing = true; draw();
  try {
    await refresh(); // antes de armar la estrategia se vuelve a leer la cuenta
    const description = plans.state.description.trim();
    if (description) writeSettings(current => ({ descriptions: [description, ...(current.descriptions ?? []).filter(d => d !== description)].slice(0, 10) }));
    syncAmount(strategy().cash, state.amountRaw, true);
    state.proposing = false;
    await plans.run();
  } finally {
    state.proposing = false;
    draw();
  }
}

async function choose(plan) {
  if (state.choosing?.busy) return;
  batch.cancel(); // el resumen de un envío anterior no tapa el plan nuevo
  state.choosing = { key: plan.key, busy: true }; drawStrategy();
  const message = await applyChoice(plan, plan.amountMxn, new Date(), { saveSettings: writeSettings, saveDiary });
  state.choosing = { key: plan.key, busy: false, message };
  draw();
}

async function saveLimits(capText, feeText, fractions) {
  const patch = { complementCap: capText.trim() === '' ? NaN : Number(capText) / 100, commissionUsd: feeText.trim() === '' ? null : Number(feeText), fractions };
  const checked = validateSettings(patch, state.settings);
  state.limitsMessage = !checked.ok ? checked.errors[0] : await writeSettings(patch) ? 'Guardado.' : 'No pude guardar. Inténtalo de nuevo.';
  drawStrategy();
}

async function sendAll() {
  if (!await batch.send()) return;
  const { phase, decisionId, items } = batch.state;
  // Enviado todo el plan, las propuestas salen de Estrategia.
  const left = pendingLines(state.diary?.find(d => d.id === decisionId));
  if (phase === 'listo' && !left.length) plans.clear();
  if (items.some(i => i.result?.status === 'creado' || i.result?.status === 'incierto')) await refresh();
}
const refresh = singleFlight(async () => {
  if (!state.ready) return;
  if (!state.mcp) {
    state.loading = false;
    notice('ibkr', 'Esta vista no puede leer IBKR. Abre la página dentro de Claude.');
    return;
  }
  state.loading = true; draw();
  try {
    state.account = keepPrevious(state.account, await loadAccount(state.mcp, state.settings));
    notices.delete('ibkr');
  } catch {
    notices.set('ibkr', 'No pude leer IBKR. Toca Actualizar en un momento.');
  } finally {
    state.loading = false;
    draw();
  }
  if (ficha.state.id) ficha.setRange(ficha.state.range);
  const fx = state.account?.balances?.fx;
  if (state.store && fx && !fx.stale && state.settings.lastFx?.date !== fx.date) {
    await writeSettings({ lastFx: { mxnPerUsd: fx.mxnPerUsd, date: fx.date } });
  }
});

const TITLES = { cuenta: 'Cuenta', posiciones: 'Posiciones', estrategia: 'Estrategia' };

// Las tarjetas entran con animación solo al abrir una pestaña, no en cada actualización.
let entraTimer = 0;
function entrada() {
  root.classList.add('entra');
  clearTimeout(entraTimer);
  entraTimer = setTimeout(() => root.classList.remove('entra'), 1200);
}

function setView(view) {
  state.view = view;
  for (const v of VIEWS) $(v).hidden = v !== view;
  for (const b of root.querySelectorAll('.ibkr-tabs button')) b.setAttribute('aria-pressed', String(b.dataset.view === view));
  entrada();
  window.scrollTo(0, 0);
}

// Pinta la pestaña IBKR del Tracker dentro de `host` y empieza a leer la cuenta.
export async function mount(host) {
  root = host;
  host.replaceChildren(h('div', { class: 'ibkr-wrap' },
    h('header', { class: 'cab' },
      h('div', null, h('h1', { class: 'titulo' }, 'IBKR'), h('p', { class: 'sub', id: 'ibkr-updated' }, 'Leyendo IBKR…')),
      h('button', { type: 'button', class: 'ghost', id: 'ibkr-refresh' }, 'Actualizar')),
    h('div', { class: 'seg ibkr-tabs', role: 'group', 'aria-label': 'Tableros de IBKR' },
      VIEWS.map(v => h('button', { type: 'button', 'data-view': v, onClick: () => { setView(v); draw(); } }, TITLES[v]))),
    h('div', { id: 'ibkr-warnings', role: 'status' }),
    h('div', { class: 'view', id: 'ibkr-cuenta' }),
    h('div', { class: 'view', id: 'ibkr-posiciones', hidden: true }),
    h('div', { class: 'view', id: 'ibkr-estrategia', hidden: true }),
    h('p', { class: 'muted ibkr-foot' }, 'No es asesoría financiera con licencia. No ejecuta operaciones: tú decides y operas en IBKR.')));
  $('refresh').addEventListener('click', refresh);
  setView('cuenta');
  draw();
  const use = name => window.claude?.use(name).catch(() => null) ?? Promise.resolve(null);
  const [mcp, db, user, sample] = await Promise.all([use('mcp'), use('db'), use('user'), use('sample')]);
  state.mcp = mcp;
  state.sample = pinModel(sample);
  const userId = await user?.id();
  if (db && userId) {
    const store = openStore(db, userId);
    try { state.settings = await store.loadSettings(); state.store = store; }
    catch { notice('db', 'No pude leer tus ajustes; no se guardarán cambios en esta visita.'); }
    try { state.diary = await store.loadDiary(); }
    catch { notice('diary', 'No pude leer tu diario.'); }
    store.watchResearch(
      doc => { state.researchDoc = doc; notice('research', null); },
      () => notice('research', 'No pude leer la investigación.'));
    store.watchNews(
      doc => { state.newsDoc = doc; notice('news', null); },
      () => notice('news', 'No pude leer las noticias.'));
  } else {
    notice('db', 'Esta vista no puede guardar ajustes ni diario.');
  }
  state.ready = true;
  await refresh();
}

