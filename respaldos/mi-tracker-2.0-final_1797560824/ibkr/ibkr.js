// Convierte respuestas de IBKR en datos propios. No adivina campos que no se han visto.
export class ShapeError extends Error {
  constructor(what) { super(`Formato de IBKR no reconocido: ${what}`); this.name = 'ShapeError'; this.code = 'shape'; }
}

const finite = v => typeof v === 'number' && Number.isFinite(v);
const orNull = v => finite(v) ? v : null;
const need = (ok, what) => { if (!ok) throw new ShapeError(what); };

export function parseSummary(p) {
  need(p && p.currency === 'USD' && finite(p.net_liquidation) && finite(p.total_cash_value), 'resumen');
  return { netUsd: p.net_liquidation, cashUsd: p.total_cash_value };
}

export function parseBalances(p, lastFx, todayKey) {
  need(Array.isArray(p?.balances), 'saldos');
  const rows = p.balances.filter(b => b && b.currency && b.currency !== 'BASE');
  const currencies = rows
    .map(b => ({ currency: b.currency, cash: orNull(b.cash_balance), value: orNull(b.net_liquidation_value) }))
    .filter(c => c.cash || c.value);
  const mxn = rows.find(b => b.currency === 'MXN');
  const fx = mxn && mxn.exchange_rate > 0 ? { mxnPerUsd: 1 / mxn.exchange_rate, date: todayKey, stale: false }
    : lastFx ? { mxnPerUsd: lastFx.mxnPerUsd, date: lastFx.date, stale: true } : null;
  return { currencies, fx };
}

export function parsePerformance(p) {
  const periods = Object.values(p?.accounts ?? {})[0]?.periods;
  need(periods, 'rendimiento');
  const out = {};
  for (const [name, x] of Object.entries(periods)) {
    const { dates, cps, nav } = x ?? {};
    if (![dates, cps, nav].every(Array.isArray) || dates.length !== cps.length || dates.length !== nav.length) continue;
    out[name] = { dates, returns: cps, nav };
  }
  need(Object.keys(out).length, 'rendimiento');
  return out;
}

export function parseAllocation(p) {
  need(p?.allocations, 'asignación');
  const items = key => (p.allocations[key]?.long_positions?.items ?? [])
    .filter(i => i?.name && finite(i.weight)).map(i => ({ name: String(i.name), weight: i.weight * 100 })); // IBKR entrega fracciones
  return { assetClass: items('ASSET_CLASS'), sector: items('SECTOR'), region: items('REGION'), country: items('COUNTRY') };
}

export function parseWatchlist(p) {
  need(Array.isArray(p?.instruments), 'watchlist');
  return p.instruments
    .filter(i => !String(i.contract_id_ex).includes('@IDEALPRO'))
    .map(i => ({ id: String(i.contract_id_ex), symbol: String(i.contract_description) }));
}

export function mergeLists(lists) {
  const seen = new Set();
  return lists.flat().filter(i => !seen.has(i.id) && seen.add(i.id));
}

const quote = q => ({ price: orNull(q?.last?.price), changePct: orNull(q?.change?.change_pct), status: q?.['top-status']?.status ?? null });

export function parseQuotes(p) {
  need(p && typeof p === 'object', 'precios');
  return Object.fromEntries(Object.entries(p).map(([key, q]) => [key.split('@')[0], quote(q)]));
}

export function parseQuote(p) {
  need(p && typeof p === 'object', 'precio');
  const { price, changePct } = quote(p);
  const m = p['misc-statistics'];
  return { price, changePct, high52: orNull(m?.high_52w), low52: orNull(m?.low_52w) };
}

export function parseConnections(p) {
  need(Array.isArray(p?.groups), 'conexiones');
  const links = p.groups.flatMap(g => g?.links ?? []);
  const names = type => links.filter(l => l?.link_type === type && l.name).map(l => String(l.name));
  const out = { competitors: names('company_competitor'), products: names('company_product'), countries: names('company_country') };
  return Object.values(out).some(list => list.length) ? out : null;
}

export function parseEarnings(p) {
  const e = p?.earnings;
  need(e, 'resultados');
  return {
    title: typeof p.title === 'string' ? p.title : '',
    period: [e.fiscal_period, e.fiscal_year].filter(Boolean).join(' '),
    date: p.reporting_date ?? e.reporting_date ?? null,
    actualEps: orNull(e.actual_eps), estimatedEps: orNull(e.estimated_eps),
    actualRevenue: orNull(e.actual_revenue), estimatedRevenue: orNull(e.estimated_revenue),
    risks: (Array.isArray(p.risk_assessment_update) ? p.risk_assessment_update : []).filter(r => typeof r === 'string'),
  };
}

export function parseHistory(p) {
  need(Array.isArray(p?.time) && Array.isArray(p?.close) && p.time.length === p.close.length, 'historial');
  const points = p.time.map((time, i) => ({ time, close: p.close[i] })).filter(x => finite(x.close));
  const dividends = (p.corp_actions ?? []).filter(a => a?.type === 'CashDividends')
    .map(a => ({ date: a.date ?? null, payDate: a.payment_date ?? null, value: Number.isFinite(Number(a.value ?? NaN)) ? Number(a.value) : null, currency: a.currency ?? null }));
  return { points, dividends };
}

// Forma observada el 2026-12-02. Si una posición no encaja (u otra moneda), null: se muestra tal cual.
const knownPosition = x => finite(x?.contract_id) && typeof x.contract_description === 'string' && x.currency === 'USD'
  && [x.position, x.market_value, x.unrealized_pnl].every(finite);

export function parsePositions(p) {
  need(Array.isArray(p?.positions), 'posiciones');
  if (!p.positions.every(knownPosition)) return null;
  return p.positions.filter(x => x.position !== 0).map(x => ({
    id: String(x.contract_id), symbol: x.contract_description, quantity: x.position,
    price: orNull(x.market_price), avgPrice: orNull(x.average_price),
    valueUsd: x.market_value, costUsd: x.market_value - x.unrealized_pnl, pnlUsd: x.unrealized_pnl, dayUsd: orNull(x.daily_pnl),
    assetClass: x.asset_class ?? null, changePct: null, // el cambio de hoy llega con los precios
  }));
}

export const positionsText = positions => positions.map(p => `${p.symbol} ${p.quantity} unidades, valor ${p.valueUsd.toFixed(2)} USD, costo ${p.costUsd.toFixed(2)} USD`).join('; ');

export function scalarRows(list) {
  return (Array.isArray(list) ? list : []).map(item => Object.entries(item ?? {})
    .filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v))
    .map(([label, value]) => ({ label, value })));
}
