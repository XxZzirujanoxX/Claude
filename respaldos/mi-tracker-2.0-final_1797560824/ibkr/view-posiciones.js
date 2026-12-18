// Tablero Posiciones y ficha de un instrumento: modelos puros y su dibujo.
import { h, svg, money, number, delta } from './dom.js';
import { linePath, donutStops } from './chart.js';
import { RANGES } from './load.js';
import { sectionNotes, COLORS } from './view-cuenta.js';

const OWN = ['positions', 'quotes'];

const signed = v => v === null ? '—' : `${v < 0 ? '−' : '+'}${money(Math.abs(v), 'USD')}`;
const sum = (list, key) => list.reduce((t, p) => t + (p[key] ?? 0), 0);
const percent = (gain, cost) => delta(cost > 0 ? gain / cost * 100 : null);

function portfolio(positions, account) {
  const fx = account?.balances?.fx?.mxnPerUsd;
  const inMxn = usd => fx ? money(usd * fx, 'MXN') : money(usd, 'USD');
  const value = sum(positions, 'valueUsd'), cost = sum(positions, 'costUsd'), pnl = value - cost;
  const sorted = [...positions].sort((a, b) => b.valueUsd - a.valueUsd);
  const top = Math.max(...sorted.map(p => Math.abs(p.pnlUsd ?? 0)));
  const trades = account?.tradeRows?.map(row => Object.fromEntries(row.map(f => [f.label, f.value]))).filter(t => t.sec_type === 'STK');
  const day = positions.every(p => typeof p.dayUsd === 'number') ? sum(positions, 'dayUsd') : null;
  return {
    summary: {
      valueText: inMxn(value), usdText: money(value, 'USD'), count: positions.length,
      pnlText: signed(pnl), pnl: percent(pnl, cost),
      dayText: signed(day), dayClass: day === null ? '' : day < 0 ? 'dn' : 'up',
      feesText: trades ? money(sum(trades, 'commission'), 'USD') : null,
    },
    cards: sorted.map(p => ({
      id: p.id, symbol: p.symbol, valueText: inMxn(p.valueUsd),
      weight: value > 0 ? Math.round(p.valueUsd / value * 100) : 0,
      pnlText: signed(p.pnlUsd ?? null), pnl: percent(p.pnlUsd, p.costUsd),
      today: delta(p.changePct ?? null),
      holdText: `${p.quantity} × ${money(p.price, 'USD')} · costo prom. ${number(p.avgPrice)}`,
      bar: top > 0 ? Math.round(Math.abs(p.pnlUsd) / top * 100) : 0,
    })),
    donut: donutStops(sorted.map(p => ({ name: p.symbol, weight: p.valueUsd }))),
  };
}

export function posicionesModel(account, diary) {
  const positions = account?.positions;
  const rawRows = account?.positionRows ?? [];
  const mode = positions?.length ? 'mapa' : positions ? 'vacio' : rawRows.length ? 'sin_formato' : 'sin_datos';
  return {
    mode, rawRows, diary,
    ...(mode === 'mapa' ? portfolio(positions, account) : { summary: null, cards: [], donut: [] }),
    notes: sectionNotes(account, new Date()).filter(n => OWN.includes(n.section)),
  };
}

const isoDay = d => /^\d{8}$/.test(d ?? '') ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}` : d ?? '—';

// Barras de real contra esperado, a escala del mayor de los dos.
function compare(label, real, expected, scale) {
  const top = Math.max(Math.abs(real ?? 0), Math.abs(expected ?? 0));
  const bar = v => ({ text: v === null ? '—' : number(v / scale), width: v === null || !top ? 0 : Math.round(Math.abs(v) / top * 100) });
  return { label, real: bar(real), expected: bar(expected) };
}

export function fichaModel(ficha, diary, symbol) {
  const failed = section => ficha.errors.some(e => e.section === section);
  const { quote, history, earnings: e } = ficha;
  const points = history?.points ?? [];
  const closes = points.map(p => p.close);
  const decision = [...(diary ?? [])].sort((a, b) => String(b.date).localeCompare(String(a.date))).find(d => d.lines?.some(l => l.symbol === symbol));
  const line = decision?.lines.find(l => l.symbol === symbol);
  return {
    symbol,
    priceText: number(quote?.price ?? null),
    delta: delta(quote?.changePct ?? null),
    rangeText: quote && quote.high52 !== null && quote.low52 !== null ? `52 semanas: ${number(quote.low52)} – ${number(quote.high52)}` : null,
    chart: points.length >= 2 ? { path: linePath(closes, 390, 140), from: points[0].time.slice(0, 10), to: points.at(-1).time.slice(0, 10), min: number(Math.min(...closes)), max: number(Math.max(...closes)) } : null,
    chartNote: failed('history') ? 'No pude leer el historial.' : 'Aún no hay historial suficiente.',
    dividends: (history?.dividends ?? []).map(d => `${money(d.value, d.currency ?? '')} · fecha ${isoDay(d.date)} · pago ${isoDay(d.payDate)}`),
    earnings: e && {
      title: e.title, period: [e.period, e.date?.slice(0, 10)].filter(Boolean).join(' · '), risks: e.risks,
      rows: [compare('Ingresos (miles de millones USD)', e.actualRevenue, e.estimatedRevenue, 1e9), compare('Ganancia por acción (USD)', e.actualEps, e.estimatedEps, 1)],
    },
    earningsNote: failed('earnings') ? 'No pude leer los resultados.' : 'IBKR no tiene resultados para este instrumento.',
    quoteNote: failed('quote') ? 'No pude leer el precio.' : null,
    reason: line ? { date: String(decision.date).slice(0, 10), mxn: money(line.mxn, 'MXN'), why: line.why, risk: line.risk, exit: line.exit } : null,
  };
}

const box = (title, full, ...children) => h('section', { class: full ? 'box full' : 'box' }, h('h2', null, title), children);
const empty = text => h('p', { class: 'muted' }, text);
const raw = rows => rows.map(row => h('dl', { class: 'raw' }, row.map(f => h('div', { class: 'row' }, h('dt', null, f.label), h('dd', null, String(f.value))))));

const stat = (label, value, note, tone) => h('div', { class: 'stat' }, h('span', { class: 'label' }, label), h('b', { class: tone || null }, value), note && h('span', { class: tone || 'muted' }, note));
const dot = i => h('i', { class: 'dot', style: `background:${COLORS[i % COLORS.length]}` });

function dashboard(model, session) {
  const s = model.summary;
  const hero = box('Tu portafolio', true,
    h('p', { class: 'big glow' }, s.valueText),
    empty(`≈ ${s.usdText} invertidos en ${s.count} ${s.count === 1 ? 'posición' : 'posiciones'}, sin contar efectivo.`),
    h('div', { class: 'stats' },
      stat('Desde que compraste', s.pnlText, s.pnl.text, s.pnl.className),
      stat('Hoy', s.dayText, null, s.dayClass),
      s.feesText && stat('Comisiones, 90 días', s.feesText, 'compras y ventas')),
    empty('Ganancia o pérdida aún no realizada según IBKR; el costo promedio incluye comisiones.'));
  hero.classList.add('hero');
  const holds = box('Una por una', true, h('div', { class: 'holds' }, model.cards.map((c, i) =>
    h('button', { type: 'button', class: `hold ${c.pnl.className}`, 'aria-pressed': String(session.state.id === c.id), onClick: () => session.open(c.id, c.symbol) },
      h('span', { class: 'row' }, h('b', { class: 'ticker' }, dot(i), c.symbol), h('span', { class: `pill ${c.pnl.className}` }, c.pnl.text)),
      h('span', { class: 'amount' }, c.valueText),
      h('span', { class: 'row' }, h('span', { class: c.pnl.className }, c.pnlText), h('span', { class: c.today.className }, `hoy ${c.today.text}`)),
      h('span', { class: 'track' }, h('span', { class: 'fill', style: `width:${c.weight}%;background:${COLORS[i % COLORS.length]}` })),
      h('span', { class: 'muted' }, `${c.weight}% del portafolio`),
      h('span', { class: 'muted' }, c.holdText)))), empty('Toca una para abrir su ficha.'));
  const stops = model.donut.map((d, i) => `${COLORS[i % COLORS.length]} ${d.from}% ${d.to}%`).join(',');
  const split = box('Cómo se reparte', false,
    h('div', { class: 'donut', style: `background:conic-gradient(${stops})`, role: 'img', 'aria-label': 'Reparto entre tus posiciones' }),
    model.donut.map((d, i) => h('div', { class: 'row' }, h('span', null, dot(i), d.name), h('span', null, `${number(d.to - d.from, 1)}%`))));
  const gains = box('Ganancia o pérdida', false, model.cards.map(c => h('div', { class: 'meter' },
    h('div', { class: 'row' }, h('span', null, c.symbol), h('span', { class: c.pnl.className }, c.pnlText)),
    h('div', { class: `pl ${c.pnl.className}` }, h('span', { style: `width:${c.bar / 2}%` })))), empty('A la izquierda pierde, a la derecha gana.'));
  return [hero, holds, split, gains];
}

function list(model, session) {
  if (model.mode === 'mapa') return dashboard(model, session);
  const mine = {
    vacio: empty('Aún no tienes posiciones. Cuando compres, aquí verás cada una con su ganancia o pérdida.'),
    sin_formato: [h('p', { class: 'warn' }, 'IBKR devolvió tus posiciones en un formato que aún no interpreto.'), raw(model.rawRows)],
    sin_datos: empty('No pude leer tus posiciones.'),
  }[model.mode];
  return [box('Tus posiciones', true, mine)];
}

function fichaBoxes(model, session) {
  const { id, symbol, range, ficha, busy, error } = session.state;
  if (!id) return [];
  const tabs = h('div', { class: 'seg' }, Object.keys(RANGES).map(r => h('button', { type: 'button', 'aria-pressed': String(r === range), onClick: () => session.setRange(r) }, r)));
  const close = h('button', { type: 'button', class: 'ghost', onClick: () => session.close() }, 'Cerrar');
  const head = (...children) => box(`Ficha · ${symbol}`, true, h('div', { class: 'row' }, tabs, close), children);
  if (busy || !ficha) return [head(empty(error ? 'No pude abrir la ficha. Toca otro rango para reintentar.' : 'Leyendo IBKR…'))];
  const m = fichaModel(ficha, model.diary, symbol);
  const price = head(
    h('p', null, h('span', { class: 'big' }, m.priceText), ' USD ', h('span', { class: m.delta.className }, m.delta.text)),
    m.quoteNote && empty(m.quoteNote),
    m.rangeText && empty(m.rangeText),
    m.chart ? [svg('svg', { viewBox: '-2 -2 394 144', preserveAspectRatio: 'none', class: 'chart', role: 'img', 'aria-label': `Cierres de ${symbol}` }, svg('path', { d: m.chart.path, class: 'mine' })),
      empty(`${m.chart.from} → ${m.chart.to} · entre ${m.chart.min} y ${m.chart.max}`)] : empty(m.chartNote),
    m.dividends.length > 0 && [h('h3', null, 'Dividendos del periodo'), m.dividends.map(d => h('p', null, d))]);
  const earnings = box('Último trimestre', true, m.earnings
    ? [h('p', null, m.earnings.title), empty(m.earnings.period),
      m.earnings.rows.map(r => [h('h3', null, r.label), [['Real', r.real, ''], ['Esperado', r.expected, ' alt']].map(([name, v, alt]) =>
        h('div', { class: 'meter' }, h('div', { class: 'row' }, h('span', null, name), h('span', null, v.text)), h('div', { class: 'track' }, h('div', { class: `fill${alt}`, style: `width:${v.width}%` }))))]),
      m.earnings.risks.length > 0 && h('details', null, h('summary', null, 'Riesgos señalados'), m.earnings.risks.map(r => h('p', null, r)))]
    : empty(m.earningsNote));
  const why = box('Por qué la tienes', true, m.reason
    ? [empty(`Decisión del ${m.reason.date} · ${m.reason.mxn}`), h('p', null, m.reason.why), h('p', null, `Riesgo: ${m.reason.risk}`), h('p', null, `Salida: ${m.reason.exit}`)]
    : empty('No hay una razón guardada para este instrumento.'));
  return [price, earnings, why];
}

export function renderPosiciones(el, model, session) {
  el.replaceChildren(
    ...model.notes.map(n => h('p', { class: 'warn full' }, n.text)),
    ...fichaBoxes(model, session), ...list(model, session));
}
