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
const FACE = P("#00C2B8", "#00C2B8"), EDGE = P("#00958D", "#00958D"), ON = P("#00302D", "#00302D"), CARD = P("#FFFFFF", "#1E2128"), RIM = P("#B5EAE6", "#24504D");
// Banda de color con borde inferior más oscuro de 4 pt, como los encabezados de la app.
const band = (h, ...kids) => ZStack({ align: "top", maxWidth: "infinity", height: h + 4 }, RoundedRectangle({ radius: 14, fill: EDGE, maxWidth: "infinity", height: h + 4 }),
  ZStack({ align: "center", maxWidth: "infinity", height: h }, RoundedRectangle({ radius: 14, fill: FACE, maxWidth: "infinity", height: h }), HStack({ spacing: 6, padding: { horizontal: 12 }, maxWidth: "infinity" }, ...kids)));
const card = (o, ...kids) => VStack({ align: "leading", spacing: 4, padding: 8, background: CARD, cornerRadius: 16, border: { color: RIM, width: 2 }, shadow: { color: RIM, radius: 0, x: 0, y: 3 }, maxWidth: "infinity", ...o }, ...kids);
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
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = ctx.family, m = model(ctx), col = { ...root, align: "leading", spacing: 0 }, mx = fmt(ctx);
    if (!m) return VStack({ ...col, align: "center", spacing: 12 }, Icon("chart-line", { font: 40, style: "duotone", color: INK, fill: GOLD }), t(ctx.loadError ? "Sin precios" : "Cargando precios", 17, "semibold"), refresh("center"));
    const top = (size, w, lab = "Total MXN") => VStack({ align: "leading", spacing: 2, ...LEFT }, second(lab, 15), t(mx(m.total), size, "bold", { privacy: true, contentTransition: "numericText", accentable: true, minScale: 0.7, maxWidth: w || "infinity", frameAlign: "leading" }));
    const sub = (font = 15) => VStack({ align: "leading", spacing: 4, ...LEFT }, change("Hoy", m.dayPct, font), change("Total", m.plPct, font));
    const money = v => mx(v);
    const rowsOf = (r, h) => HStack({ spacing: 8, height: h, maxWidth: "infinity" }, t(r.s, 15, "semibold", { width: 64, frameAlign: "leading" }), t(money(r.v), 15, "regular", { privacy: true, monospacedDigit: true, color: GRAY, ...LEFT }),
      t(pct(r.dayPct), 15, "semibold", { color: tone(r.dayPct), monospacedDigit: true, width: 72, frameAlign: "trailing" }), dir(r.dayPct));
    const small = rr => HStack({ spacing: 6, height: 17, maxWidth: "infinity" }, t(rr.s, 13, "semibold", { width: 50, frameAlign: "leading" }), t(pct(rr.dayPct), 13, "semibold", { color: tone(rr.dayPct), monospacedDigit: true, ...LEFT, frameAlign: "trailing" }), dir(rr.dayPct));
    const mix = w => HStack({ spacing: 2, height: 12 }, m.rows.map((r, i) => Capsule({ fill: ["#FFC233", "#3DD68C", "#8B7CF6", "#FF7043", "#1CB0F6"][i % 5], width: Math.max(6, (w - 8) * r.v / m.total), height: 12 })));
    if (f === "small") return VStack({ ...col, spacing: 4 }, band(32, t(mx(m.total), 20, "bold", { color: ON, privacy: true, minScale: 0.6, accentable: true, ...LEFT })), second("Total MXN", 13), Spacer({ minLength: 4 }), change("Hoy", m.dayPct, 13), change("Total", m.plPct, 13));
    if (f === "medium") return HStack({ ...col, spacing: 12 }, VStack({ align: "leading", spacing: 4, width: 128 }, band(32, t(mx(m.total), 20, "bold", { color: ON, privacy: true, minScale: 0.6, accentable: true, ...LEFT })), second("Total MXN", 13), change("Hoy", m.dayPct, 15, {}, true), Spacer({ minLength: 0 }), refresh("bottomLeading")),
      card({ spacing: 6, maxHeight: "infinity", cornerRadius: "concentric", ...LEFT }, mix(146), VStack({ spacing: 0, ...LEFT }, m.rows.map(small))));
    const big = f === "extraLarge", wide = f === "extraWide", pitch = big ? 29 : 28;
    const head = HStack({ spacing: 8, height: 36, maxWidth: "infinity" }, band(32, Icon("chart-line", { font: 17, style: "bold", color: ON }), t("Mis acciones", 17, "bold", { color: ON, ...LEFT })), refresh("trailing", { height: 36 }));
    const sg = v => (v < 0 ? "\u2212" : "+") + mx(Math.abs(v));
    const stats = HStack({ spacing: 16, ...LEFT }, VStack({ align: "leading", spacing: 8, ...LEFT }, second("Hoy", 15), t(sg(m.dayMx), 15, "semibold", { color: tone(m.dayMx), monospacedDigit: true, privacy: true })),
      VStack({ align: "leading", spacing: 8, ...LEFT }, second("Ganancia total", 15), t(sg(m.plMx), 15, "semibold", { color: tone(m.plMx), monospacedDigit: true, privacy: true })));
    const pl = HStack({ spacing: 8, height: 24, maxWidth: "infinity" }, second("Ganancia por posición", 13, LEFT));
    const plRows = m.rows.map(r => HStack({ spacing: 8, height: 28, maxWidth: "infinity" }, t(r.s, 15, "semibold", { width: 64, frameAlign: "leading" }), t(sg(r.pl), 15, "regular", { color: GRAY, monospacedDigit: true, privacy: true, ...LEFT }), t(pct(r.plPct), 15, "semibold", { color: tone(r.plPct), monospacedDigit: true, width: 72, frameAlign: "trailing" }), dir(r.plPct)));
    const body = m.rows.map(r => rowsOf(r, wide ? 50 : pitch));
    if (wide) return VStack({ ...col, spacing: 0 }, head, HStack({ spacing: 32, ...LEFT, maxHeight: "infinity" }, VStack({ align: "leading", spacing: 12, ...LEFT }, card({ spacing: 8 }, top(48, 300, "Portafolio en MXN"), stats), HStack({ spacing: 16, ...LEFT }, change("Hoy", m.dayPct, 17), change("Total", m.plPct, 17)), mix(335), Spacer({ minLength: 0 })), VStack({ align: "leading", spacing: 0, ...LEFT }, second("Posición · valor · hoy", 13, { height: 32, frameAlign: "leading" }), body, Spacer({ minLength: 0 }))));
    return VStack(col, head, Spacer({ minLength: 4 }), card({ spacing: 6, cornerRadius: 16 }, top(34, 270, "Portafolio en MXN"), stats), Spacer({ minLength: 8 }), mix(302), Spacer({ minLength: 6 }), body, big ? VStack({ align: "leading", spacing: 0, ...LEFT }, Spacer({ minLength: 8 }), pl, plRows) : null, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const m = model(ctx); return m ? Gauge({ value: Math.min(Math.abs(m.dayPct), 5), max: 5, valueLabel: (m.dayPct > 0 ? "+" : m.dayPct < 0 ? "\u2212" : "") + Math.abs(m.dayPct).toFixed(1), label: "Hoy", style: "circularCapacity" }) : Icon("chart-line", { font: 20 }); },
    rectangular: ctx => { const m = model(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, t("Portafolio", 15, "semibold"), t(m ? fmt(ctx)(m.total) + " MXN" : "Sin datos", 15, "regular", { privacy: true }), t(m ? "Hoy " + pct(m.dayPct) : "Cargando", 15, "regular", { privacy: true })); },
    inline: ctx => { const m = model(ctx); return Text(m ? "Acciones hoy " + pct(m.dayPct) : "Acciones"); },
  },
};
