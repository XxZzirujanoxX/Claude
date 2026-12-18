// Diario de decisiones: qué se eligió, por qué y qué borradores salieron de ahí.
const MAX = 60;
const MAX_BYTES = 200000; // un documento admite 256 KiB
const short = s => String(s).slice(0, 500);
const bytes = entries => new TextEncoder().encode(JSON.stringify({ entries })).length;

export function newDecision(plan, amountMxn, now) {
  return {
    id: plan.key, date: now.toISOString(), amountMxn, planId: plan.id, summary: short(plan.summary), description: short(plan.description ?? ''), bought: false,
    lines: plan.lines.map(l => ({
      symbol: l.symbol, name: l.instrument?.name ?? null, mxn: l.mxn, shares: l.shares ?? null, priceUsd: l.priceUsd ?? null, manual: Boolean(l.manual),
      id: l.instrument?.id ?? null, why: short(l.why), risk: short(l.risk), exit: short(l.exit),
    })),
  };
}

// Si no cabe, salen las decisiones más antiguas.
export function addDecision(entries, d) {
  if (entries.some(e => e.id === d.id)) return entries;
  const next = [d, ...entries].slice(0, MAX);
  while (next.length > 1 && bytes(next) > MAX_BYTES) next.pop();
  return next;
}

export function targetsFrom(plan) {
  const targetEtf = Math.round(plan.mix.etf * 100) / 100;
  return { targetEtf, targetStock: Math.round((1 - targetEtf) * 100) / 100, stockLimit: plan.stockLimit };
}

// El objetivo se guarda primero: si algo falla, el botón sigue disponible para reintentar.
export async function applyChoice(plan, amountMxn, now, { saveSettings, saveDiary }) {
  const kinds = Object.fromEntries(plan.lines.filter(l => l.instrument).map(l => [l.instrument.id, l.instrument.kind]));
  const decision = newDecision(plan, amountMxn, now);
  if (!await saveSettings(current => ({ ...targetsFrom(plan), kinds: { ...current.kinds, ...kinds } }))) return 'No pude actualizar tu objetivo. Toca de nuevo.';
  if (!await saveDiary(entries => addDecision(entries, decision))) return 'No pude guardarlo en tu diario. Toca de nuevo.';
  return null;
}

export const setBought = (entries, id, bought) => entries.map(e => e.id === id ? { ...e, bought } : e);

// Si el borrador se borra, esa línea vuelve a quedar por enviar.
export const clearDraft = (entries, draftId) => entries.map(e => ({ ...e, lines: e.lines.map(l => l.draft?.id === String(draftId) ? { ...l, draft: null } : l) }));

export const noteDraft =(entries, decisionId, symbol, draft) => entries.map(e => e.id !== decisionId ? e
  : { ...e, lines: e.lines.map(l => l.symbol === symbol ? { ...l, draft } : l) });
