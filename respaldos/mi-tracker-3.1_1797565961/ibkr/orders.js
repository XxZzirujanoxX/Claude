// Borradores de orden en IBKR. Un borrador no compra nada: se revisa y se envía en IBKR.
// Es lo único de la página que escribe en la cuenta, y solo tras una confirmación.
import { SERVER } from './load.js';

const NO_PERMISSION = new Set(['approval_required', 'not_granted', 'not_in_manifest', 'blocked_by_policy', 'consent_required', 'needs_reauth', 'server_not_connected', 'server_not_found', 'selection_required', 'capability_disabled', 'capability_removed', 'user_changed']);
const IBKR_HOST = /(^|\.)(interactivebrokers\.(com|co\.uk|ie|ca|com\.au|com\.hk)|ibkr\.com|ibllc\.com)$/;

export function orderDraft(line) {
  const quantity = Math.floor((line?.shares ?? 0) * 1e4 + 1e-6) / 1e4; // IBKR admite hasta 4 decimales
  if (!line || line.manual || !(quantity > 0) || !(line.priceUsd > 0)) return null;
  const id = line.instrument?.id ?? line.id;
  if (!id) return null;
  return { contract_id_ex: String(id), side: 'BUY', quantity, order_type: 'LIMIT', limit_price: Math.round(line.priceUsd * 100) / 100, time_in_force: 'DAY' };
}

// El límite es el precio de este momento, no el del día en que se hizo el plan.
export async function freshDraft(mcp, line) {
  const id = line.instrument?.id ?? line.id;
  try {
    const { payload } = await mcp.callTool(SERVER, 'get_price_snapshot', { contract_id: Number(id), market_data_names: ['last'] }, { cache: false });
    return orderDraft({ ...line, priceUsd: payload?.last?.price });
  } catch { return null; }
}

// La forma de un borrador con datos aún no se ha visto: si falta el identificador, no se afirma nada.
export function checkDuplicate(rows, contractId) {
  const id = String(contractId);
  const key = r => typeof r?.contract_id_ex === 'string' || typeof r?.contract_id_ex === 'number' ? String(r.contract_id_ex).split('@')[0] : null;
  if (rows.some(r => key(r) === id && String(r.side ?? 'BUY').toUpperCase() !== 'SELL')) return 'duplicado';
  return rows.some(r => key(r) === null) ? 'no_comprobable' : 'libre';
}

function strings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (value && typeof value === 'object') for (const v of Object.values(value)) strings(v, out);
  return out;
}

// Solo se enlaza una dirección https de IBKR; otra se muestra como texto.
export function findUrl(payload) {
  let other = null;
  for (const s of strings(payload)) {
    for (const raw of s.match(/https:\/\/[^\s"'<>)\]]+/g) ?? []) {
      const url = raw.replace(/[.,;]+$/, '');
      let host;
      try { host = new URL(url).hostname; } catch { continue; }
      if (IBKR_HOST.test(host)) return { url, other: null };
      other ??= url;
    }
  }
  return { url: null, other };
}

const findId = p => {
  const id = p?.id ?? p?.instruction_id ?? p?.instruction?.id;
  return typeof id === 'string' || typeof id === 'number' ? String(id) : null;
};

async function readDrafts(mcp) {
  const { payload } = await mcp.callTool(SERVER, 'get_order_instructions', {}, { cache: false });
  if (!Array.isArray(payload?.instructions)) throw Object.assign(new Error('borradores'), { code: 'shape' });
  return payload.instructions;
}

export async function createDraft(mcp, draft, { force = false } = {}) {
  const done = (status, extra = {}) => ({ status, url: null, other: null, id: null, detail: null, ...extra });
  let rows;
  try { rows = await readDrafts(mcp); }
  catch (e) { return done(NO_PERMISSION.has(e?.code) ? 'sin_permiso' : 'sin_lectura', { detail: e?.code ?? null }); }
  const check = checkDuplicate(rows, draft.contract_id_ex);
  if (check === 'duplicado' || (check === 'no_comprobable' && !force)) return done(check);
  try {
    const { payload } = await mcp.callTool(SERVER, 'create_order_instruction', draft);
    return done('creado', { ...findUrl(payload), id: findId(payload) });
  } catch (e) {
    if (NO_PERMISSION.has(e?.code)) return done('sin_permiso', { detail: e.code });
    if (e?.code === 'tool_error' || e?.code === 'bad_request') return done('rechazado', { detail: String(e.message ?? '').slice(0, 300) });
    // Resultado desconocido: no se repite; se relee para saber si apareció.
    try { if (check === 'libre' && checkDuplicate(await readDrafts(mcp), draft.contract_id_ex) === 'duplicado') return done('creado'); }
    catch { /* queda como incierto */ }
    return done('incierto', { detail: e?.code ?? null });
  }
}

export async function deleteDraft(mcp, id) {
  let failure = null;
  try { await mcp.callTool(SERVER, 'delete_order_instruction', { id: String(id) }); }
  catch (e) { failure = e?.code ?? 'upstream_error'; }
  if (NO_PERMISSION.has(failure)) return { status: 'sin_permiso' };
  try {
    const still = (await readDrafts(mcp)).some(r => String(r?.id) === String(id));
    return { status: still ? 'sigue' : 'borrado' };
  } catch { return { status: 'incierto' }; }
}

