import { safeUrl, isOlder } from './news.js';

export const COMPLEMENTS = {
  etf_apalancado: 'Pérdida máxima: todo lo invertido. El reinicio diario desgasta su valor si se mantiene mucho tiempo.',
  etf_inverso: 'Pérdida máxima: todo lo invertido. Gana cuando el mercado baja y se desgasta si se mantiene mucho tiempo.',
  cripto: 'Pérdida máxima: todo lo invertido. Puede caer muy fuerte en poco tiempo.',
  opcion_comprada: 'Pérdida máxima: todo lo pagado. Es común que expire sin valor.',
};

const text = v => typeof v === 'string' && v.trim() !== '';

function instrument(i) {
  if (!i || ![i.id, i.symbol, i.why, i.risk, i.exit].every(text)) return null;
  if (!['etf', 'stock', 'complement'].includes(i.kind)) return null;
  if (i.kind === 'complement' && !Object.hasOwn(COMPLEMENTS, i.subtype)) return null;
  const data = (Array.isArray(i.data) ? i.data : [])
    .filter(d => d && text(d.label) && text(String(d.value ?? '')) && safeUrl(d.url))
    .map(d => ({ label: d.label, value: String(d.value), date: text(d.date) ? d.date : null, url: d.url }));
  if (!data.length) return null;
  return {
    id: i.id, symbol: i.symbol, name: text(i.name) ? i.name : i.symbol, kind: i.kind,
    subtype: i.kind === 'complement' ? i.subtype : null, exchange: text(i.exchange) ? i.exchange : null,
    summary: text(i.summary) ? i.summary : '', why: i.why, data, risk: i.risk, exit: i.exit,
  };
}

export function parseResearch(doc, now) {
  if (!doc) return { instruments: [], reviews: [], stale: true, updatedAt: null };
  const seen = new Set();
  const instruments = (Array.isArray(doc.instruments) ? doc.instruments : [])
    .map(instrument)
    .filter(i => i && !seen.has(i.symbol) && seen.add(i.symbol));
  const reviews = (Array.isArray(doc.reviews) ? doc.reviews : [])
    .filter(r => r && [r.decisionId, r.symbol, r.reason].every(text) && ['sigue', 'revisar', 'rota'].includes(r.status))
    .map(r => ({ decisionId: r.decisionId, symbol: r.symbol, status: r.status, reason: r.reason, url: safeUrl(r.url), date: text(r.date) ? r.date : null }));
  return { instruments, reviews, stale: isOlder(doc.updatedAt, now), updatedAt: text(doc.updatedAt) ? doc.updatedAt : null };
}
