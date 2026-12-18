// Envío de todas las órdenes de un plan juntas: una sola confirmación, una llamada a la vez.
// "Enviar" es crear los borradores en IBKR; comprar se confirma allá.
import { money } from './dom.js';
import { orderDraft } from './orders.js';

const finite = v => typeof v === 'number' && Number.isFinite(v);
const STOP = new Set(['sin_permiso', 'sin_lectura']);

export function pendingLines(decision) {
  return !decision || decision.bought ? [] : decision.lines.filter(l => !l.draft && orderDraft(l));
}

export function feeEstimate(settings, tradeRows) {
  if (finite(settings.commissionUsd)) return { usd: settings.commissionUsd, source: 'ajuste' };
  const paid = (tradeRows ?? []).map(row => Object.fromEntries(row.map(f => [f.label, f.value])))
    .filter(t => t.sec_type === 'STK' && t.commission > 0).map(t => t.commission);
  return paid.length ? { usd: Math.max(...paid), source: 'compras' } : { usd: 0, source: null };
}

export function batchModel(items, account, settings) {
  const fx = account?.balances?.fx;
  const lines = items.map(({ symbol, draft }) => {
    const total = draft.quantity * draft.limit_price;
    return { symbol, total, detail: `${draft.quantity} × ${money(draft.limit_price, 'USD')} = ${money(total, 'USD')}` };
  });
  const sum = lines.reduce((t, l) => t + l.total, 0);
  const fee = feeEstimate(settings, account?.tradeRows);
  const fees = fee.usd * lines.length;
  const need = sum + fees;
  const cash = account?.summary?.cashUsd;
  const usd = account?.balances ? account.balances.currencies?.find(c => c.currency === 'USD')?.cash ?? 0 : null;
  const warnings = [];
  if (finite(cash) && need > cash + 0.005) warnings.push(`Con comisiones hacen falta ${money(need, 'USD')} y tienes ${money(cash, 'USD')} disponibles: IBKR puede rechazar alguna orden.`);
  if (usd === null) warnings.push('No pude leer cuántos dólares tienes: revísalo en IBKR.');
  else if (need > usd + 0.005) warnings.push(`Tienes ${money(usd, 'USD')} en dólares. Convierte pesos a dólares en IBKR antes de enviar; la app no convierte divisas.`);
  if (items.some(i => !Number.isInteger(i.draft.quantity))) warnings.push('Hay compras fraccionadas: tu cuenta necesita el permiso "Global (Trade in Fractions)" y que cada instrumento lo admita.');
  if (!fee.source) warnings.push('No sé cuánto cobra IBKR de comisión por orden: deja un margen.');
  const feeLabel = fee.source === 'compras' ? `Comisiones (estimadas con tus últimas compras, ${money(fee.usd, 'USD')} c/u)` : 'Comisiones estimadas';
  return {
    lines,
    rows: [
      ['Compras', `${money(sum, 'USD')}${fx ? ` ≈ ${money(sum * fx.mxnPerUsd, 'MXN')}` : ''}`],
      [feeLabel, fee.source ? money(fees, 'USD') : 'Sin dato'],
      ['Total necesario', money(need, 'USD')],
    ],
    warnings,
  };
}

// prepare(line) → borrador con el precio de ahora; create(draft, {force}) → resultado; save(decisión, símbolo, resultado) → guardado.
export function createBatchSession({ prepare, create, save, onChange }) {
  const state = { phase: null, decisionId: null, items: [], message: null };
  const set = patch => { Object.assign(state, patch); onChange(); };
  const busy = () => state.phase === 'leyendo' || state.phase === 'enviando';
  const waiting = i => !i.result || i.result.status === 'no_comprobable';
  return {
    state,
    busy,
    async start(decision) {
      const lines = pendingLines(decision);
      if (busy() || !lines.length) return;
      set({ phase: 'leyendo', decisionId: decision.id, items: [], message: null });
      const drafts = await Promise.all(lines.map(l => Promise.resolve(prepare(l)).catch(() => null)));
      const items = lines.map((line, i) => ({ symbol: line.symbol, line, draft: drafts[i], result: null })).filter(i => i.draft);
      const missing = lines.filter((l, i) => !drafts[i]).map(l => l.symbol);
      set({
        items, phase: items.length ? 'confirmar' : null,
        message: !items.length ? 'No pude leer el precio actual, así que no preparé nada.'
          : missing.length ? `Sin precio actual: ${missing.join(', ')}. Quedan pendientes.` : null,
      });
    },
    cancel() { if (!busy()) set({ phase: null, decisionId: null, items: [], message: null }); },
    async send() {
      if (state.phase !== 'confirmar') return false;
      const queue = state.items.filter(waiting);
      set({ phase: 'enviando' });
      for (const item of queue) {
        let result;
        try { result = await create(item.draft, { force: item.result?.status === 'no_comprobable' }); }
        catch { result = { status: 'incierto' }; }
        item.result = result;
        if (result.status === 'creado') item.saved = await save(state.decisionId, item.symbol, result);
        onChange();
        if (STOP.has(result.status)) break;
      }
      const stopped = state.items.some(i => STOP.has(i.result?.status));
      set({ phase: !stopped && state.items.some(i => i.result?.status === 'no_comprobable') ? 'confirmar' : 'listo' });
      return true;
    },
  };
}
