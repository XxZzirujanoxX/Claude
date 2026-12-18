// Construcción de DOM (solo con texto, nunca HTML) y formatos.
const SVG = 'http://www.w3.org/2000/svg';

function build(el, props, children) {
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat(Infinity).filter(c => c !== null && c !== undefined && c !== false).map(c => c instanceof Node ? c : String(c)));
  return el;
}

export const h = (tag, props, ...children) => build(document.createElement(tag), props, children);
export const svg = (tag, props, ...children) => build(document.createElementNS(SVG, tag), props, children);

const finite = v => typeof v === 'number' && Number.isFinite(v);

export function number(n, digits = 2) {
  return finite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '—';
}

export const money = (n, currency) => finite(n) ? `${number(n)} ${currency}` : '—';

export function delta(pct) {
  if (!finite(pct)) return { text: '—', className: '' };
  const abs = `${Math.abs(pct).toFixed(2)}%`;
  if (abs === '0.00%') return { text: abs, className: '' };
  return pct > 0 ? { text: `▲ ${abs}`, className: 'up' } : { text: `▼ ${abs}`, className: 'dn' };
}

const stamp = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
export const when = ms => finite(ms) ? stamp.format(ms) : '';
