const STALE_MS = 8 * 24 * 3600e3; // se actualizan cada lunes

export const safeUrl = url => typeof url === 'string' && url.startsWith('https://') ? url : null;

export const isOlder = (iso, now) => isOld(iso, now);
const isOld = (iso, now) => { const t = Date.parse(iso); return !Number.isFinite(t) || now - t > STALE_MS; };
const text = v => typeof v === 'string' && v.trim() !== '';

export function parseNews(doc, now) {
  if (!doc) return { items: [], stale: true };
  const items = (Array.isArray(doc.items) ? doc.items : [])
    .filter(i => i && text(i.title) && text(i.meaning))
    .map(i => ({
      title: i.title, fact: text(i.fact) ? i.fact : '', meaning: i.meaning,
      symbols: Array.isArray(i.symbols) ? i.symbols.filter(text) : [],
      url: safeUrl(i.url), publishedAt: text(i.publishedAt) ? i.publishedAt : null,
      old: isOld(i.publishedAt, now),
    }));
  return { items, stale: isOld(doc.updatedAt, now) };
}
