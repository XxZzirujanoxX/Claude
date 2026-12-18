// Tablero Estrategia: pedir planes, elegir uno y mandar sus órdenes juntas con una confirmación.
import { h, money, number, when } from './dom.js';
import { sectionNotes } from './view-cuenta.js';
import { COMPLEMENTS } from './research.js';
import { orderDraft } from './orders.js';
import { pendingLines, batchModel } from './batch.js';

export const PLAN_NAMES = { recomendado: '★ Recomendado', tranquilo: 'Más tranquilo', arriesgado: 'Más arriesgado' };
const finite = v => typeof v === 'number' && Number.isFinite(v);

export function estrategiaModel(account, settings, research, diary, now) {
  const usd = account?.summary?.cashUsd;
  const fx = account?.balances?.fx ?? (settings.lastFx ? { ...settings.lastFx, stale: true } : null);
  const cash = finite(usd) && fx?.mxnPerUsd > 0 ? { usd, mxn: Math.max(0, Math.floor(usd * fx.mxnPerUsd * 100) / 100) } : null;
  const n = research.instruments.length;
  return {
    cash, fx,
    cashNote: !cash ? 'No pude leer tu efectivo en IBKR. Toca Actualizar.'
      : cash.mxn > 0 ? `Equivale a ${money(cash.usd, 'USD')}. El fondo de Nu nunca entra.`
        : 'No hay efectivo disponible. Cuando deposites en IBKR aparecerá aquí.',
    researchText: n ? `Investigación semanal: ${n} ${n === 1 ? 'instrumento' : 'instrumentos'}, del ${research.updatedAt?.slice(0, 10) ?? 'sin fecha'}${research.stale ? ' (tiene más de 8 días)' : ''}.`
      : 'Todavía no hay investigación semanal: Claude buscará en IBKR.',
    limitNote: account && !account.positions ? 'No pude interpretar tus posiciones: los límites solo se comprueban sobre el dinero nuevo.' : null,
    // Solo mientras le falte algo por enviar.
    chosen: pendingLines(diary?.[0]).length ? diary[0] : null,
    notes: sectionNotes(account, now).filter(x => ['summary', 'balances', 'positions', 'instructions'].includes(x.section)),
  };
}

export function planAmount(raw, cashMxn) {
  const bad = error => ({ value: null, error });
  if (!(cashMxn > 0)) return bad('No hay efectivo disponible en IBKR.');
  if (String(raw).trim() === '') return { value: cashMxn, error: null };
  const value = Number(raw);
  if (!(value > 0)) return bad('Escribe un monto mayor que cero.');
  if (value > cashMxn) return bad(`El monto no puede superar tu efectivo (${money(cashMxn, 'MXN')}).`);
  return { value, error: null };
}

// El monto solo cambia (y descarta planes) si cambia el efectivo o lo escrito; al pedir planes se fuerza.
export function createAmountSync(session) {
  let seen = null;
  return (cash, raw, force = false) => {
    const key = `${cash?.usd ?? ''}|${raw}`;
    if (key === seen && !force) return;
    seen = key;
    const { value } = planAmount(raw, cash?.mxn);
    session.setAmount(value === null ? '' : String(value));
  };
}

const DRAFT_TEXT = {
  creado: 'Creada en IBKR.',
  duplicado: 'Ya había un borrador de compra en IBKR; no creé otro.',
  no_comprobable: 'No puedo comprobar si ya existe un borrador igual. Revisa en IBKR antes de crearlo de todos modos.',
  sin_lectura: 'No pude leer tus borradores, así que no creé nada.',
  rechazado: 'IBKR rechazó el borrador; no se creó.',
  incierto: 'No sé si se creó. Revisa tus borradores en IBKR antes de intentarlo otra vez.',
  sin_permiso: 'Falta permiso para escribir borradores en IBKR; no se creó nada.',
};

const CLAUDE_TEXT = {
  invalid_json: 'Claude respondió en un formato que no pude leer. Inténtalo de nuevo.',
  not_granted: 'No diste permiso para usar Claude en esta página.',
  rate_limited: 'Hay demasiadas preguntas seguidas o llegaste a tu límite. Espera un momento.',
};
export const claudeError = e => CLAUDE_TEXT[e?.code] ?? 'No pude consultar a Claude. Inténtalo de nuevo.';

export const box = (title, full, ...children) => h('section', { class: full ? 'box full' : 'box' }, h('h2', null, title), children);
export const empty = text => h('p', { class: 'muted' }, text);
const field = (label, value) => h('p', null, h('b', null, `${label}: `), value);
export const link = (url, label) => h('a', { href: url, target: '_blank', rel: 'noopener' }, label);

function quantity(l) {
  return l.manual || !l.shares ? money(l.mxn, 'MXN') : `${l.shares} × ${money(l.priceUsd, 'USD')} ≈ ${money(l.mxn, 'MXN')}`;
}

function planLine(l) {
  const i = l.instrument;
  return h('article', { class: 'alert' },
    h('h3', null, `${l.symbol} · ${i.name}`),
    h('p', null, h('b', null, quantity(l))),
    field('Por qué', l.why),
    h('ul', { class: 'data' }, i.data.map(d => h('li', null, `${d.label}: ${d.value} (${d.date ?? 'sin fecha'}) `, d.url && link(d.url, 'Fuente')))),
    field('Riesgo', l.risk),
    field('Cambiaría de opinión si', l.exit),
    i.fromExplore && h('p', { class: 'warn' }, 'Encontrado hoy en IBKR, sin investigación web.'),
    i.kind === 'complement' && h('p', { class: 'warn' }, `Complemento. ${COMPLEMENTS[i.subtype]} No he comprobado que tu cuenta tenga permiso.`),
    l.manual && empty('No admite borrador: si lo quieres, se hace a mano en IBKR.'));
}

function planCard(p, ui) {
  const chosen = ui.isChosen(p.key);
  const choosing = ui.choosing?.key === p.key ? ui.choosing : null;
  const pct = x => `${Math.round(x * 100)}%`;
  const parts = [`ETFs ${pct(p.shares.etf)}`, `acciones ${pct(p.shares.stock)}`, p.shares.complement > 0 && `complementos ${pct(p.shares.complement)}`].filter(Boolean);
  return box(PLAN_NAMES[p.id], true,
    h('p', null, p.summary),
    field('Qué ganas y qué sacrificas', p.tradeoff),
    field('Con este dinero', `${parts.join(' · ')}${p.feesMxn > 0 ? ` · comisiones ${money(p.feesMxn, 'MXN')}` : ''} · sin asignar ${money(p.unassignedMxn, 'MXN')}`),
    field('Objetivo que recomienda', `${pct(p.mix.etf)} ETFs y ${pct(p.mix.stock)} acciones, máximo ${pct(p.stockLimit)} por acción. ${p.mixWhy}`),
    p.warnings.map(w => h('p', { class: 'warn' }, w)),
    p.lines.map(planLine),
    h('button', { type: 'button', disabled: chosen || choosing?.busy, onClick: () => ui.onChoose(p) }, chosen ? 'Plan elegido' : 'Elegir este plan'),
    choosing?.message && h('p', { role: 'status' }, choosing.message));
}

const wrapUrl = r => r.url ? link(r.url, 'Revisarla en IBKR') : r.other ? `Enlace recibido (no es de un dominio que reconozca): ${r.other}` : null;

function resultRow(item) {
  const r = item.result;
  return h('article', { class: 'alert' },
    h('div', { class: 'row' }, h('b', null, item.symbol), r && wrapUrl(r)),
    h('p', { class: r?.status === 'creado' ? 'muted' : 'warn' }, r ? DRAFT_TEXT[r.status] : 'No se intentó; queda pendiente.'),
    r?.status === 'rechazado' && r.detail && empty(r.detail),
    item.saved === false && h('p', { class: 'warn' }, 'No pude guardar su registro.'));
}

function sentBox(ui) {
  const { items, message } = ui.batch.state;
  const done = items.filter(i => i.result?.status === 'creado').length;
  return box('Envío a IBKR', true,
    h('p', { class: 'big' }, `${done} de ${items.length}`),
    h('p', null, done ? 'Quedaron en IBKR como borradores. Nada se compra hasta que los envíes allá.' : 'No se creó ningún borrador.'),
    message && h('p', { class: 'warn' }, message),
    items.map(resultRow),
    h('div', { class: 'actions' }, h('button', { type: 'button', class: 'ghost', onClick: () => ui.batch.cancel() }, 'Cerrar')));
}

function confirmArea(ui) {
  const { phase, items, message } = ui.batch.state;
  const m = batchModel(items, ui.account, ui.settings);
  const again = items.filter(i => i.result?.status === 'no_comprobable').length;
  const sending = phase === 'enviando';
  const left = items.filter(i => !i.result || i.result.status === 'no_comprobable').length;
  return h('div', { class: 'confirm' },
    h('h3', null, `Confirma ${items.length === 1 ? 'la orden' : `las ${items.length} órdenes`}`),
    empty('Compras a precio límite, vigentes solo hoy.'),
    items.map((item, i) => [h('div', { class: 'row' }, h('b', null, item.symbol), h('span', null, m.lines[i].detail)),
      item.result && h('p', { class: item.result.status === 'creado' ? 'muted' : 'warn' }, DRAFT_TEXT[item.result.status])]),
    m.rows.map(([k, v]) => h('div', { class: 'row total' }, h('span', null, k), h('b', null, v))),
    m.warnings.map(w => h('p', { class: 'warn' }, w)),
    message && h('p', { class: 'warn' }, message),
    h('p', null, 'Se crean todos los borradores en IBKR de una vez. No compran nada hasta que los envíes allá.'),
    h('div', { class: 'actions' },
      h('button', { type: 'button', disabled: sending, onClick: () => ui.onSendAll() }, sending ? `Enviando… faltan ${left}` : again ? 'Ya revisé: crear las que faltan' : 'Mandar todas a IBKR'),
      h('button', { type: 'button', class: 'ghost', disabled: sending, onClick: () => ui.batch.cancel() }, 'Cancelar')));
}

function chosenBox(m, ui) {
  const d = m.chosen;
  if (ui.batch.state.phase === 'listo') return sentBox(ui);
  if (!d) return null;
  const { phase, decisionId, message } = ui.batch.state;
  const mine = decisionId === d.id;
  const lines = pendingLines(d);
  const manual = d.lines.filter(l => !orderDraft(l));
  return box(`Por enviar · ${PLAN_NAMES[d.planId] ?? d.planId}`, true,
    empty(`Plan del ${String(d.date).slice(0, 10)} · ${money(d.amountMxn, 'MXN')}.`),
    mine && (phase === 'confirmar' || phase === 'enviando') ? confirmArea(ui) : [
      lines.map(l => h('div', { class: 'row alert-row' }, h('b', null, l.symbol), h('span', null, quantity(l)))),
      message && h('p', { class: 'warn', role: 'status' }, message),
      h('button', { type: 'button', disabled: phase === 'leyendo' || !ui.canSend, onClick: () => ui.onPrepareAll(d) },
        phase === 'leyendo' ? 'Leyendo precios…' : lines.length === 1 ? 'Mandar la orden a IBKR' : `Mandar las ${lines.length} órdenes a IBKR`),
    ],
    manual.length > 0 && empty(`A mano en IBKR (sin borrador): ${manual.map(l => l.symbol).join(', ')}. `));
}

// El formulario se crea una sola vez para no perder lo escrito al redibujar.
function build(el, ui) {
  const description = h('textarea', { id: 'description', rows: 3, maxlength: 500, placeholder: 'Opcional. Ej.: algo de energía nuclear, menos tecnología…', onInput: e => ui.session.setDescription(e.target.value) });
  const amount = h('input', { id: 'amount', type: 'number', min: '0', step: '0.01', inputmode: 'decimal', placeholder: 'Todo el efectivo', onInput: e => ui.onAmount(e.target.value) });
  const cap = h('input', { id: 'cap', type: 'number', min: '0', max: '49', step: '1', inputmode: 'numeric' });
  const fee = h('input', { id: 'fee', type: 'number', min: '0', step: '0.01', inputmode: 'decimal', placeholder: 'Sin dato' });
  const fractions = h('input', { id: 'fractions', type: 'checkbox' });
  el.replaceChildren(
    box('Estrategia con tu efectivo en IBKR', true,
      h('p', { class: 'big', id: 'cash' }), h('p', { class: 'muted', id: 'cash-note' }),
      h('label', { for: 'description' }, '¿Qué buscas hoy?'), description,
      h('label', { for: 'amount' }, 'Monto a usar, en pesos (vacío = todo)'), h('div', { class: 'inline' }, amount),
      h('p', { class: 'muted', id: 'research-text' }),
      h('button', { type: 'button', id: 'propose', onClick: () => ui.onPropose() }, 'Hazme una estrategia'),
      empty('Usa tu plan de Claude y puede tardar un par de minutos. Son propuestas, no garantías.'),
      h('p', { role: 'status', id: 'plan-status' }),
      h('details', null, h('summary', null, 'Fracciones, complementos y comisión'),
        h('form', { class: 'inline', onSubmit: e => { e.preventDefault(); ui.onSaveLimits(cap.value, fee.value, fractions.checked); } },
          h('label', { class: 'chk', for: 'fractions' }, fractions, 'Comprar fracciones de acción'),
          h('label', null, 'Complementos, máximo %', cap), h('label', null, 'Comisión por orden, USD', fee), h('button', { type: 'submit' }, 'Guardar')),
        h('p', { role: 'status', id: 'limits-status' }))),
    h('div', { class: 'view full', id: 'strategy-body' }));
}

export function renderEstrategia(el, m, ui) {
  if (!el.querySelector('#strategy-body')) build(el, ui);
  const find = id => el.querySelector(`#${id}`);
  const s = ui.session.state;
  find('cash').textContent = m.cash ? money(m.cash.mxn, 'MXN') : 'Sin dato';
  find('cash-note').textContent = m.cashNote;
  find('research-text').textContent = m.researchText;
  const amount = planAmount(ui.amountRaw, m.cash?.mxn);
  find('propose').disabled = s.busy || !ui.canAsk || ui.loading || amount.value === null;
  find('plan-status').textContent = s.busy ? 'Claude está revisando tu cuenta, consultando IBKR y armando tres planes…'
    : !ui.canAsk ? 'Claude o IBKR no están disponibles en esta vista.'
      : s.failure ? claudeError(s.failure) : s.error ?? (m.cash?.mxn > 0 ? amount.error ?? '' : '');
  for (const [id, value] of [['cap', String(Math.round(ui.settings.complementCap * 100))], ['fee', ui.settings.commissionUsd === null ? '' : String(ui.settings.commissionUsd)]]) {
    const input = find(id);
    if (document.activeElement !== input) input.value = value;
  }
  if (document.activeElement !== find('fractions')) find('fractions').checked = ui.settings.fractions;
  find('limits-status').textContent = ui.limitsMessage ?? '';
  find('strategy-body').replaceChildren(...[
    ...m.notes.map(n => h('p', { class: 'warn full' }, n.text)),
    s.plans && ui.unreachable?.length > 0 && h('p', { class: 'warn full' }, `No alcanza para una unidad de: ${ui.unreachable.map(u => `${u.symbol} (≈ ${number(u.mxn)} MXN)`).join(', ')}.`),
    s.plans && m.limitNote && h('p', { class: 'warn full' }, m.limitNote),
    s.plans && empty(`Planes para ${money(s.amountMxn, 'MXN')}, con precios de ${when(ui.plannedAt) || 'este momento'}.`),
    chosenBox(m, ui),
    ...(s.plans ?? []).map(p => planCard(p, ui)),
  ].filter(Boolean));
}
