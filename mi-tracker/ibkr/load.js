// Llamadas de lectura a IBKR. Cada sección falla por separado: queda en null y se registra el código.
import {
  ShapeError, parseSummary, parseBalances, parsePerformance, parseAllocation, parseWatchlist, mergeLists,
  parseQuotes, parseQuote, parseHistory, parsePositions, parseConnections, parseEarnings, scalarRows,
} from './ibkr.js';

export const SERVER = 'Interactive Brokers (IBKR)';

// Pedido el 2026-12-02: todas las tareas de IA con Sonnet y esfuerzo medio.
const AI = Object.freeze({ modelTier: 'default', model: 'claude-sonnet-5-5', effort: 'medium' });

export function pinModel(sample) {
  if (!sample) return null;
  const pinned = (input, options) => sample(input, { ...options, ...AI });
  pinned.json = (input, options) => sample.json(input, { ...options, ...AI });
  pinned.limits = async () => sample.limits?.();
  return pinned;
}
export const RANGES = Object.freeze({
  '1D': ['FIVE_MINS', 'ONE_DAY'], '1M': ['ONE_DAY', 'ONE_MONTH'], '6M': ['ONE_DAY', 'SIX_MONTHS'],
  '1A': ['ONE_DAY', 'ONE_YEAR'], '5A': ['ONE_WEEK', 'FIVE_YEARS'],
});
const SPY = 756733;
const BATCH = 30; // 3 datos por instrumento, máximo 100 por llamada

const mexicoDay = now => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(now);
const listOf = (payload, key) => {
  if (!Array.isArray(payload?.[key])) throw new ShapeError(key);
  return payload[key];
};

// Las lecturas salen de pocas en pocas y se reintentan si el fallo es pasajero (límite de llamadas, tiempo agotado).
// Solo lecturas: las escrituras (borradores) nunca se reintentan solas.
const AT_ONCE = 3;
const TRANSIENT = new Set(['rate_limited', 'timeout', 'upstream_error', 'unavailable']);
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

function reader(mcp, errors, onResult = () => {}) {
  let active = 0;
  const waiting = [];
  const slot = async run => {
    if (active >= AT_ONCE) await new Promise(resolve => waiting.push(resolve));
    active++;
    try { return await run(); } finally { active--; waiting.shift()?.(); }
  };
  const call = async (tool, input) => {
    for (let attempt = 0; ; attempt++) {
      try {
        const result = await slot(() => mcp.callTool(SERVER, tool, input));
        onResult(result);
        return result.payload;
      } catch (e) {
        if (attempt >= 2 || !(e?.retryable === true || TRANSIENT.has(e?.code))) throw e;
        await pause(700 * (attempt + 1));
      }
    }
  };
  const section = async (name, run) => {
    try { return await run(); }
    catch (e) { errors.push({ section: name, code: e?.code ?? 'upstream_error' }); return null; }
  };
  return { call, section };
}

// Junta lo que sí llegó; si todo falló, lanza el primer error.
async function partial(promises, name, errors) {
  const settled = await Promise.allSettled(promises);
  const ok = settled.filter(s => s.status === 'fulfilled').map(s => s.value);
  const bad = settled.find(s => s.status === 'rejected');
  if (bad && !ok.length) throw bad.reason;
  if (bad) errors.push({ section: name, code: bad.reason?.code ?? 'upstream_error' });
  return ok;
}

export async function loadAccount(mcp, settings, now = new Date()) {
  const errors = [];
  let at = null;
  const { call, section } = reader(mcp, errors, result => {
    const stamp = result.cache?.storedAt ?? now.getTime();
    at = at === null ? stamp : Math.min(at, stamp);
  });
  let positionRows = null;

  const held = section('positions', async () => {
    const payload = await call('get_account_positions');
    const parsed = parsePositions(payload);
    positionRows = parsed ? [] : scalarRows(payload.positions);
    return parsed;
  });

  const watch = (async () => {
    const watchlist = await section('watchlist', async () => {
      const lists = listOf(await call('get_watchlists'), 'watchlists');
      return mergeLists(await partial(lists.map(async l => parseWatchlist(await call('get_watchlist', { id: String(l.id) }))), 'watchlist', errors));
    });
    const quotes = await section('quotes', async () => {
      const followed = (watchlist ?? []).map(i => i.id);
      const owned = (await held ?? []).map(p => p.id).filter(id => !followed.some(f => f.split('@')[0] === id));
      const keys = [...followed, ...owned].map(id => id.includes('@') ? id : `${id}@SMART`);
      const batches = [];
      for (let i = 0; i < keys.length; i += BATCH) batches.push(keys.slice(i, i + BATCH));
      const found = await partial(batches.map(async contract_id_exs =>
        parseQuotes(await call('get_price_snapshot', { contract_id_exs, market_data_names: ['last', 'change', 'top_status'] }))), 'quotes', errors);
      return Object.assign({}, ...found);
    });
    return { watchlist, quotes };
  })();

  const [summary, balances, positions, performance, allocation, spy, orderRows, instructionRows, tradeRows, watched] = await Promise.all([
    section('summary', async () => parseSummary(await call('get_account_summary'))),
    section('balances', async () => parseBalances(await call('get_account_balances'), settings.lastFx, mexicoDay(now))),
    held,
    section('performance', async () => parsePerformance(await call('get_pa_performance_all_periods'))),
    section('allocation', async () => parseAllocation(await call('get_pa_allocation', { type: 'ALL' }))),
    section('spy', async () => parseHistory(await call('get_price_history', { contract_id: SPY, security_type: 'STK', step: 'ONE_DAY', period: 'ONE_YEAR', outside_rth: false }))),
    section('orders', async () => scalarRows(listOf(await call('get_account_orders'), 'orders'))),
    section('instructions', async () => scalarRows(listOf(await call('get_order_instructions'), 'instructions'))),
    section('trades', async () => scalarRows(listOf(await call('get_account_trades', { period: 'DAYS_90' }), 'trades'))),
    watch,
  ]);

  const priced = positions && positions.map(p => ({ ...p, changePct: watched.quotes?.[p.id]?.changePct ?? null }));
  return { summary, balances, positions: priced, positionRows, performance, allocation, ...watched, spy, orderRows, instructionRows, tradeRows, at, errors };
}

// Con estos códigos el permiso se perdió: lo anterior no se vuelve a mostrar.
const RETRACT = new Set(['needs_reauth', 'server_not_connected', 'selection_required', 'blocked_by_policy', 'approval_required', 'not_in_manifest', 'consent_required', 'user_changed']);

// Una lectura que falla conserva el dato anterior y anota de cuándo es.
export function keepPrevious(previous, next) {
  const staleAt = {};
  const out = { ...next, staleAt };
  for (const { section, code } of next.errors) {
    const key = { orders: 'orderRows', instructions: 'instructionRows', trades: 'tradeRows' }[section] ?? section;
    if (out[key] !== null || !previous || previous[key] === null || RETRACT.has(code)) continue;
    out[key] = previous[key];
    if (key === 'positions') out.positionRows = previous.positionRows;
    staleAt[section] = previous.staleAt?.[section] ?? previous.at;
  }
  return out;
}

export async function loadFicha(mcp, id, range) {
  const errors = [];
  const { call, section } = reader(mcp, errors);
  const contract = Number(id);
  const [step, period] = RANGES[range];
  const [quote, history, connections, earnings] = await Promise.all([
    section('quote', async () => parseQuote(await call('get_price_snapshot', { contract_id: contract, market_data_names: ['last', 'change', 'misc_statistics'] }))),
    section('history', async () => parseHistory(await call('get_price_history', { contract_id: contract, security_type: 'STK', step, period, outside_rth: false, include_corporate_actions: true }))),
    section('connections', async () => parseConnections(await call('get_company_connections', { contract_id: contract, max: 5 }))),
    section('earnings', async () => {
      const found = listOf(await call('search_earnings_insights', { contract_ids: [contract], type: 'recap', size: 1, lang: 'es-ES' }), 'insights');
      return found.length ? parseEarnings(await call('get_earnings_insight', { id: found[0].id, lang: 'es-ES' })) : null;
    }),
  ]);
  return { id, range, quote, history, connections, earnings, errors };
}

// Solo la respuesta de la selección vigente llega a la pantalla.
export function createFichaSession(load, onChange) {
  const state = { id: null, symbol: null, range: '1A', ficha: null, busy: false, error: false };
  let turn = 0;
  async function fetchCurrent() {
    const mine = ++turn;
    Object.assign(state, { ficha: null, busy: true, error: false });
    onChange();
    let ficha = null;
    try { ficha = await load(state.id, state.range); } catch { /* se marca abajo */ }
    if (mine !== turn) return;
    Object.assign(state, { ficha, busy: false, error: !ficha });
    onChange();
  }
  return {
    state,
    open(id, symbol) { Object.assign(state, { id, symbol }); return fetchCurrent(); },
    setRange(range) {
      if (!state.id || !RANGES[range]) return Promise.resolve();
      state.range = range;
      return fetchCurrent();
    },
    close() { turn++; Object.assign(state, { id: null, symbol: null, ficha: null, busy: false, error: false }); onChange(); },
  };
}
