export const DEFAULTS = Object.freeze({
  nuMxn: 0, nuDate: null, targetEtf: 0.8, targetStock: 0.2, stockLimit: 0.1, drift: 0.05, drop: 0.15,
  commissionUsd: null, fractions: true,
  complementCap: 0.2, kinds: {}, goals: '', lastFx: null,
});

const mexicoDay = now => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(now);

export function stampNu(patch, current, now) {
  return patch.nuMxn === current.nuMxn ? patch : { ...patch, nuDate: mexicoDay(now) };
}

const num = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

export function validateSettings(input, previous) {
  const next = { ...previous, ...input };
  const errors = [];
  const check = (ok, message) => { if (!ok) errors.push(message); };
  check(num(next.nuMxn, 0, 1e12), 'El saldo de Nu debe ser un número de 0 en adelante.');
  check(num(next.targetEtf, 0, 1) && num(next.targetStock, 0, 1) && Math.abs(next.targetEtf + next.targetStock - 1) < 1e-6,
    'La mezcla de ETFs y acciones debe sumar 100%.');
  check(num(next.stockLimit, 0, 1), 'El límite por acción debe estar entre 0% y 100%.');
  check(num(next.complementCap, 0, 0.499999), 'El tope de complementos debe ser menor que 50%.');
  check(num(next.drift, 0, 1), 'La desviación permitida debe estar entre 0% y 100%.');
  check(num(next.drop, 0, 1), 'La caída de alerta debe estar entre 0% y 100%.');
  check(next.commissionUsd === null || num(next.commissionUsd, 0, 1000), 'La comisión debe ser un número de 0 en adelante.');
  check(typeof next.fractions === 'boolean', 'Fracciones debe ser sí o no.');
  return errors.length ? { ok: false, value: previous, errors } : { ok: true, value: next, errors };
}
