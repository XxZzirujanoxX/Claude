// Tablero Cuenta: modelo puro y su dibujo.
import { h, svg, money, number, delta, when } from './dom.js';
import { linePath, compareSeries, donutStops } from './chart.js';

export const PERIODS = ['1D', '7D', 'MTD', '1M', 'YTD', '1Y'];
export const COLORS = ['var(--s0)', 'var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)', 'var(--s6)', 'var(--s7)'];

const LABELS = {
  summary: 'el valor de la cuenta', balances: 'los saldos', positions: 'tus posiciones', performance: 'el rendimiento',
  allocation: 'el reparto', watchlist: 'tus watchlists', quotes: 'los precios', spy: 'el S&P 500',
  orders: 'las órdenes', instructions: 'los borradores', trades: 'las operaciones',
};

const BANNERS = [
  [['needs_reauth'], 'Reconecta Interactive Brokers en Ajustes → Conectores de claude.ai.'],
  [['server_not_connected', 'server_not_found'], 'Agrega el conector Interactive Brokers en Ajustes → Conectores de claude.ai.'],
  [['selection_required'], 'Tienes más de un conector de IBKR: elige cuál usar cuando Claude lo pregunte y recarga.'],
  [['approval_required', 'not_in_manifest', 'consent_required', 'blocked_by_policy'], 'Esta página no tiene permiso para leer IBKR. Toca Actualizar y permite el conector.'],
];

const CODE_TEXT = {
  tool_error: 'IBKR devolvió un error de su lado; prueba de nuevo en unos minutos',
  rate_limited: 'demasiadas consultas seguidas', timeout: 'IBKR tardó demasiado', needs_reauth: 'hay que reconectar IBKR en Claude',
};
export function sectionNotes(account, now) {
  const seen = new Set();
  return (account?.errors ?? []).filter(e => !seen.has(e.section) && seen.add(e.section)).map(({ section, code }) => {
    const label = LABELS[section] ?? section;
    const old = account.staleAt?.[section];
    return { section, text: old ? `No pude actualizar ${label}: dato anterior de ${when(old)}.` : `No pude leer ${label} (intento de ${when(account.at ?? now.getTime())}${code ? `; ${CODE_TEXT[code] ?? `motivo: ${code}`}` : ''}).` };
  });
}

export function banner(account) {
  const codes = new Set((account?.errors ?? []).map(e => e.code));
  return BANNERS.find(([list]) => list.some(c => codes.has(c)))?.[1] ?? null;
}

function curve(account) {
  return Object.fromEntries(PERIODS.map(p => {
    const series = account?.performance?.[p];
    return [p, series && series.returns.length >= 2 ? compareSeries(series, account.spy?.points) : null];
  }));
}

export function cuentaModel(account, settings, now) {
  const last = settings.lastFx ? { ...settings.lastFx, stale: true } : null;
  const fx = account?.balances?.fx ?? last;
  const usd = account?.summary?.netUsd ?? null;
  const toMxn = v => fx && typeof v === 'number' ? v * fx.mxnPerUsd : null;
  const a = account?.allocation;
  return {
    total: { usd, mxn: toMxn(usd) },
    fxStale: fx?.stale ? fx.date : null,
    currencies: (account?.balances?.currencies ?? []).map(c => ({ currency: c.currency, cashText: money(c.cash, c.currency), valueText: money(c.value, c.currency) })),
    curve: curve(account),
    allocation: a ? { donut: donutStops(a.assetClass) } : null,
    sectionNotes: sectionNotes(account, now),
    banner: banner(account),
    atText: account?.at ? `Datos de ${when(account.at)}` : 'Sin datos de IBKR',
  };
}

const box = (title, ...children) => h('section', { class: 'box' }, h('h2', null, title), children);
const empty = text => h('p', { class: 'muted' }, text);

function valueBox(model) {
  const { mxn, usd } = model.total;
  return box('Valor de la cuenta',
    h('p', { class: 'big' }, mxn !== null ? money(mxn, 'MXN') : money(usd, 'USD')),
    mxn !== null && h('p', null, `≈ ${money(usd, 'USD')}`),
    model.fxStale && empty(`Tipo de cambio viejo, del ${model.fxStale}.`),
    model.currencies.map(c => h('div', { class: 'row' }, h('span', null, `Efectivo en ${c.currency}`), h('span', null, c.cashText))));
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fechaLarga = d => /^\d{8}$/.test(String(d)) ? `${Number(String(d).slice(6, 8))} ${MESES[Number(String(d).slice(4, 6)) - 1]} ${String(d).slice(0, 4)}` : String(d);
const pctText = v => typeof v === 'number' ? delta(v * 100).text : '—';

// Al pasar el puntero (o deslizar el dedo) muestra la fecha y los valores de ese día, como en una app de inversión.
function hoverChart(series, domain) {
  const n = series.dates.length;
  const [min, max] = domain;
  const yFrac = v => (((max > min ? 140 - (v - min) / (max - min) * 140 : 70)) + 2) / 144;
  const line = h('div', { class: 'hv-line' }), tip = h('div', { class: 'hv-tip', role: 'status' });
  const dotMine = h('div', { class: 'hv-dot mine' }), dotSpy = h('div', { class: 'hv-dot spy' });
  const wrap = h('div', { class: 'chart-wrap', tabindex: '0', 'aria-label': 'Gráfica de rendimiento. Con las flechas del teclado ves cada día.' });
  let current = -1;
  function show(i) {
    i = Math.max(0, Math.min(n - 1, i));
    current = i;
    const left = ((i * 390 / (n - 1)) + 2) / 394;
    wrap.classList.add('on');
    line.style.left = `${left * 100}%`;
    for (const [dot, v] of [[dotMine, series.mine[i]], [dotSpy, series.spy[i]]]) {
      dot.style.display = typeof v === 'number' ? 'block' : 'none';
      if (typeof v === 'number') { dot.style.left = `${left * 100}%`; dot.style.top = `${yFrac(v) * 100}%`; }
    }
    const nav = series.nav?.[i];
    tip.replaceChildren(h('b', { class: 'd' }, fechaLarga(series.dates[i])),
      h('div', { class: 'r' }, h('span', null, h('i', { style: 'background:var(--c)' }), 'Tú'), h('b', null, pctText(series.mine[i]))),
      h('div', { class: 'r' }, h('span', null, h('i', { style: 'background:var(--muted)' }), 'S&P 500'), h('b', null, pctText(series.spy[i]))),
      typeof nav === 'number' && h('div', { class: 'r' }, h('span', null, 'Valor'), h('b', null, money(nav, 'USD'))));
    // La ficha se queda dentro de la gráfica: a la derecha del cursor, o a la izquierda si no cabe.
    tip.style.left = '0px'; tip.style.right = 'auto';
    const w = wrap.clientWidth, tw = tip.offsetWidth, x = left * w;
    tip.style.left = `${x + 14 + tw > w ? Math.max(0, x - 14 - tw) : x + 14}px`;
  }
  const hide = () => { current = -1; wrap.classList.remove('on'); };
  const at = e => { const r = wrap.getBoundingClientRect(); return Math.round((((e.clientX - r.left) / r.width) * 394 - 2) / 390 * (n - 1)); };
  wrap.addEventListener('pointermove', e => show(at(e)));
  wrap.addEventListener('pointerdown', e => show(at(e)));
  wrap.addEventListener('pointerleave', hide);
  wrap.addEventListener('pointercancel', hide);
  wrap.addEventListener('blur', hide);
  wrap.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(current < 0 ? n - 1 : current + (e.key === 'ArrowRight' ? 1 : -1)); }
    else if (e.key === 'Escape') hide();
  });
  wrap.append(line, dotSpy, dotMine, tip);
  return wrap;
}

function curveBox(model, on) {
  const series = model.curve[on.period];
  const tabs = h('div', { class: 'seg' }, PERIODS.map(p => h('button', { type: 'button', 'aria-pressed': String(p === on.period), onClick: () => on.onPeriod(p) }, p)));
  if (!series) return box('Rendimiento contra el S&P 500', tabs, empty('Aún no hay historial suficiente.'));
  const known = [...series.mine, ...series.spy].filter(v => typeof v === 'number');
  const domain = [Math.min(0, ...known), Math.max(0, ...known)];
  const path = values => linePath(values, 390, 140, domain);
  const last = values => { const d = delta(typeof values.at(-1) === 'number' ? values.at(-1) * 100 : null); return h('b', { class: d.className }, d.text); };
  const chart = hoverChart(series, domain);
  chart.prepend(svg('svg', { viewBox: '-2 -2 394 144', preserveAspectRatio: 'none', class: 'chart', role: 'img', 'aria-label': 'Rendimiento de tu cuenta comparado con el S&P 500' },
    svg('path', { d: path(series.spy), class: 'spy' }), svg('path', { d: path(series.mine), class: 'mine' })));
  return box('Rendimiento contra el S&P 500', tabs, chart,
    h('p', null, 'Tú ', last(series.mine), ' · S&P 500 (punteada) ', last(series.spy)));
}

function allocationBox(model) {
  const a = model.allocation;
  if (!a) return box('En qué está tu dinero', empty('Sin datos del reparto.'));
  const stops = a.donut.map((s, i) => `${COLORS[i % COLORS.length]} ${s.from}% ${s.to}%`).join(',');
  const section = box('En qué está tu dinero',
    a.donut.length ? [h('div', { class: 'donut', style: `background:conic-gradient(${stops})`, role: 'img', 'aria-label': 'Reparto por clase de activo' }),
      a.donut.map((s, i) => h('div', { class: 'row' }, h('span', null, h('i', { class: 'dot', style: `background:${COLORS[i % COLORS.length]}` }), s.name), h('span', null, `${number(s.to - s.from, 1)}%`)))]
      : empty('IBKR no reporta reparto todavía.'));
  section.classList.add('full');
  return section;
}

export function renderCuenta(el, model, on) {
  el.replaceChildren(valueBox(model), curveBox(model, on), allocationBox(model));
}
