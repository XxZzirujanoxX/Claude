// Posiciones del usuario (constantes): cámbialas cuando compre más.
const HOLD = [
  { s: "VOO", n: 0.125, c: 681.13 }, { s: "VXUS", n: 0.5042, c: 81.95 }, { s: "SCHD", n: 0.8604, c: 36.0 },
  { s: "GOOGL", n: 0.0701, c: 294.41 }, { s: "MSFT", n: 0.0428, c: 481.8 },
];
const URL = "https://query2.finance.yahoo.com/v8/finance/spark?symbols=VOO,VXUS,SCHD,GOOGL,MSFT,MXN%3DX&range=5d&interval=1d";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground, well, ink, gray, accent, muted }) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, design: "rounded", lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark });
// Misma estética que los demás widgets de Mi Tracker: fondo blanco, letras redondas, amarillo de dinero.
const GROUND = P("#FFFFFF", "#15171C"), INK = P("#3C3C46", "#F1F1F4"), GRAY = P("#6E6E7A", "#9A9DAA"), UP = P("#1E7A4D", "#7BE8B3"), DN = P("#D93636", "#FF8A8A"), GOLD = P("#00877F", "#00C2B8");
const { t, second, root } = system({ ground: GROUND, well: P("#EDEDF0", "#2A2E38"), ink: INK, gray: GRAY, accent: GOLD, muted: GRAY });
const FACE = "#00C2B8", UPF = "#3DD68C", DNF = "#FF4B4B", LINE = P("#E5E5E5", "#343945");
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const pct = v => (v > 0 ? "+" : "") + v.toFixed(2) + "%";
const dir = v => Icon(v > 0.004 ? "trend-up" : v < -0.004 ? "trend-down" : "minus", { label: v > 0 ? "Sube" : v < 0 ? "Baja" : "Igual", font: 17, style: "bold", color: v > 0 ? UP : v < 0 ? DN : GRAY });
const tone = v => (v > 0 ? UP : v < 0 ? DN : GRAY);
const change = (label, v, font = 15, o = {}, tight) => HStack({ spacing: 4, ...o }, second(label, font, { width: tight ? 32 : font > 13 ? 48 : 36, frameAlign: "leading" }), t(pct(v), font, "semibold", { color: tone(v), monospacedDigit: true, width: tight ? 62 : font > 15 ? 76 : font > 13 ? 64 : 54, frameAlign: "leading" }), dir(v));

function model(ctx) {
  const q = ctx.state.q, fx = ctx.state.fx;
  if (!q || !(fx > 0)) return null;
  let val = 0, cost = 0, day = 0;
  const rows = HOLD.map(h => { const x = q[h.s]; if (!x) return null; const v = x.p * h.n, c = h.c * h.n;
    val += v; cost += c; day += x.ch * h.n; return { s: h.s, v: v * fx, dayPct: x.pct, plPct: (x.p / h.c - 1) * 100, pl: (v - c) * fx }; }).filter(Boolean);
  if (!rows.length) return null;
  const prev = val - day;
  return { rows, total: val * fx, dayMx: day * fx, dayPct: prev > 0 ? day / prev * 100 : 0, plMx: (val - cost) * fx, plPct: cost > 0 ? (val / cost - 1) * 100 : 0 };
}
const fmt = ctx => { const f = new Intl.NumberFormat(ctx.locale, { maximumFractionDigits: 0 }); return v => (v < 0 ? "\u2212" : "") + "$" + f.format(Math.abs(v)); };
const refresh = (side, o = {}) => Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Actualizar", font: 17, style: "bold", color: GRAY, width: 32, height: 32, frameAlign: side, ...o }));

widget = {
  layout: 2,
  initialState: { q: null, fx: 0, at: 0 }, refreshMinutes: 15,
  async load(ctx) {
    const r = await fetch(URL);
    if (!r.ok) throw new Error("HTTP " + r.status + " for precios: " + (await r.text()).slice(0, 200));
    const d = await r.json(), q = {};
    for (const h of HOLD) { const x = d[h.s]; if (x && x.fulldayPrice > 0) q[h.s] = { p: x.fulldayPrice, ch: x.fulldayChange || 0, pct: x.fulldayChangePercent || 0 }; }
    const fx = d["MXN=X"]?.fulldayPrice;
    if (!(fx > 0) || !Object.keys(q).length) throw new Error("precios incompletos");
    ctx.state.q = q; ctx.state.fx = fx; ctx.state.at = ctx.now;
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"], medium: ["refresh"] },
  render(ctx) {
    const f = ctx.family, m = model(ctx), mx = fmt(ctx), small = f === "small", medium = f === "medium", xl = f === "extraLarge";
    const col = { ...root, align: "leading", spacing: 8 };
    if (!m) return VStack({ ...col, align: "center", spacing: 12 }, Icon("chart-line", { font: 40, style: "duotone", color: INK, fill: FACE }), t(ctx.loadError ? "Sin precios" : "Cargando precios", 17, "semibold"), refresh("center"));
    const COLORS = ["#00C2B8", "#3DD68C", "#8B7CF6", "#FF7043", "#FFC233"];
    const hero = (size, lab) => VStack({ align: "leading", spacing: 2, ...LEFT }, second(lab, 15), t(mx(m.total), size, "bold", { privacy: true, color: GOLD, contentTransition: "numericText", accentable: true, minScale: 0.7, ...LEFT }));
    const mixBar = w => HStack({ spacing: 2, height: 12, label: "Reparto del portafolio" }, m.rows.map((r, i) => Capsule({ fill: COLORS[i % 5], width: Math.max(6, (w - 8) * r.v / m.total), height: 12, privacy: true })));
    const day = (font, o = {}) => HStack({ spacing: 4, ...o }, second("Hoy", font, { width: font > 13 ? 48 : 36, frameAlign: "leading" }), t(pct(m.dayPct), font, "semibold", { color: tone(m.dayPct), monospacedDigit: true }), dir(m.dayPct));
    const tot = (font, o = {}) => HStack({ spacing: 4, ...o }, second("Total", font, { width: font > 13 ? 48 : 36, frameAlign: "leading" }), t(pct(m.plPct), font, "semibold", { color: tone(m.plPct), monospacedDigit: true }), dir(m.plPct));
    if (small) return VStack({ ...root, align: "leading", spacing: 4 }, second("Mis acciones", 15), t(mx(m.total), 28, "bold", { privacy: true, color: GOLD, accentable: true, minScale: 0.6, ...LEFT }), Spacer({ minLength: 0 }), day(13, LEFT), tot(13, LEFT));
    const w = ctx.width - 40;
    const row = (h, withPl) => r => { const i = m.rows.indexOf(r);
      return HStack({ spacing: 8, height: h, maxWidth: "infinity", align: "center", padding: { trailing: 4 } }, Capsule({ fill: COLORS[i % 5], width: 6, height: 20, privacy: true }), t(r.s, 15, "semibold", { width: 56, frameAlign: "leading" }),
        t(mx(r.v), 15, "regular", { privacy: true, monospacedDigit: true, color: GRAY, ...LEFT }), t(pct(withPl ? r.plPct : r.dayPct), 15, "semibold", { color: tone(withPl ? r.plPct : r.dayPct), monospacedDigit: true, width: 78, frameAlign: "trailing" }), dir(withPl ? r.plPct : r.dayPct)); };
    if (medium) return HStack({ ...root, align: "top", spacing: 12 },
      VStack({ align: "leading", spacing: 4, width: 124 }, second("Total MXN", 15), t(mx(m.total), 20, "bold", { privacy: true, color: GOLD, accentable: true, minScale: 0.6, ...LEFT }), Spacer({ minLength: 0 }), day(13), tot(13)),
      List({ id: "pos", spacing: 0 }, Header({ height: 32 }, t("Hoy", 15, "semibold", LEFT)), m.rows.map(r => HStack({ spacing: 6, height: 40, maxWidth: "infinity" }, t(r.s, 15, "semibold", { width: 54, frameAlign: "leading" }), t(pct(r.dayPct), 15, "semibold", { color: tone(r.dayPct), monospacedDigit: true, ...LEFT }), dir(r.dayPct)))));
    const top = VStack({ align: "leading", spacing: 8, padding: 4, maxWidth: "infinity" }, hero(34, "Total en MXN"), HStack({ spacing: 16, maxWidth: "infinity" }, day(15, LEFT), tot(15, LEFT)), mixBar(w));
    const pl = xl ? VStack({ align: "leading", spacing: 8, padding: { horizontal: 4 }, maxWidth: "infinity" }, second("Ganancia o pérdida desde que compraste", 15),
      ...m.rows.map(r => { const i = m.rows.indexOf(r), v = Math.min(1, Math.abs(r.plPct) / 20);
        return HStack({ spacing: 8, maxWidth: "infinity" }, t(r.s, 13, "semibold", { width: 56, frameAlign: "leading" }),
          ZStack({ align: "leading", maxWidth: "infinity", height: 10, privacy: true }, Capsule({ fill: LINE, maxWidth: "infinity", height: 10 }), Capsule({ fill: r.plPct >= 0 ? UPF : DNF, width: Math.max(10, v * (w - 56 - 78 - 16)), height: 10 })),
          t(pct(r.plPct), 13, "semibold", { color: tone(r.plPct), monospacedDigit: true, width: 78, frameAlign: "trailing" })); })) : null;
    return VStack({ ...root, padding: 0, spacing: 8, align: "leading" }, top, pl,
      ZStack({ align: "topTrailing", ...FULL }, List({ id: "pos", spacing: 2, padding: { leading: 4 } }, Header({ height: 32, align: "center", padding: { trailing: 36 } }, t("Cambio de hoy", 17, "semibold", LEFT)), m.rows.map(row(xl ? 40 : 38, false))), refresh("trailing", { height: 32 })));
  },
  extraWide: ctx => widget.render(ctx),
};
