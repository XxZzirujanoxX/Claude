// Gastos del mes por categoría (solo lectura), del presupuesto de Mi Tracker (pestañas Config y Movimientos).
const SHEET = "1R76U-WeCXl2Hhqkn2fNjtWm8RvCkZStwidAEwrD23fQ";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground, well, ink, gray, accent, muted }) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, design: "rounded", lineGap: 3, padding: 4, ...FULL } }; };
const { t, second, well, ink, accent, gray, muted, root } = system({
  ground: { light: "#FFFFFF", dark: "#15171C" }, well: { light: "#FFF7E0", dark: "#252932" },
  ink: { light: "#3C3C46", dark: "#F1F1F4" }, gray: { light: "#6E6E7A", dark: "#9A9DAA" },
  accent: { light: "#8A6200", dark: "#FFC233" }, muted: { light: "#6E6E7A", dark: "#9A9DAA" } });
const FILL = "#FFC233";
const OVER = { light: "#D93636", dark: "#FF8A8A" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" }, P = { privacy: true };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const iso = day => new Date(day * DAY).toISOString().slice(0, 10);
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const SHORT = { super: "Súper", gasolina: "Gasolina", comidas: "Comidas", ocio: "Ocio", personal: "Personal", lavanderia: "Lavandería", auto: "Auto", imprevistos: "Imprevistos" };
const cell = v => { v = v == null ? "" : String(v); return v[0] === "'" ? v.slice(1) : v; };
const parse = v => { try { return cell(v) ? JSON.parse(cell(v)) : null; } catch { return null; } };
const rowsOf = r => { const d = r.data; if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error("get_values gave another shape"); if (d.values !== undefined && !Array.isArray(d.values)) throw new Error("get_values gave another shape"); return d.values || []; };
const get = async range => rowsOf(await connector.call("get_values", { spreadsheetId: SHEET, range }));
const money = n => "$" + Math.round(n).toLocaleString("es-MX");
const k = n => (n >= 10000 ? "$" + (n / 1000).toFixed(1).replace(/\.0$/, "") + "K" : money(n));
const ymOf = ctx => iso(dayOf(ctx.now, ctx.timeZone)).slice(0, 7);
const lockStats = ctx => { const s = ctx.state, ym = ymOf(ctx), fresh = s.ym === ym, total = fresh ? s.total : 0, plan = s.cats.length ? s.plan : 0;
  return { total, plan, pct: Math.round(total / Math.max(1, plan) * 100), month: MESES[+ym.slice(5, 7) - 1] }; };

widget = {
  layout: 2,
  initialState: { ym: "", cats: [], spent: {}, daily: {}, plan: 0, total: 0, at: 0 },
  refreshMinutes: 30,
  leftOut: { small: ["refresh"], medium: ["refresh"] },
  async load(ctx) {
    const cfg = await get("Config!A2:B"), prow = cfg.find(r => cell(r[0]) === "presupuesto"), pres = prow && parse(prow[1]);
    if (!pres || !Array.isArray(pres.cats)) throw new Error("no presupuesto in Config");
    const ym = ymOf(ctx), dates = await get("Movimientos!B:B"), at = [];
    dates.forEach((r, i) => { if (cell(r[0]).slice(0, 7) === ym) at.push(i + 1); });
    const kind = {}, grp = {}; pres.cats.forEach(c => { kind[c.id] = c.tipo === "ahorro" || (c.tipo !== "gasto" && c.resto) ? "ahorro" : "gasto"; grp[c.id] = c.g || "var"; });
    const spent = {}, daily = {}; let total = 0;
    if (at.length) (await get("Movimientos!A" + Math.min(...at) + ":E" + Math.max(...at))).forEach(r => {
      const d = cell(r[1]); if (d.slice(0, 7) !== ym || !cell(r[0])) return; const tp = cell(r[2]) || "gasto", cat = cell(r[3]), amt = Number(cell(r[4]).replace(/[$,\s]/g, "")) || 0;
      if (tp !== "gasto" || kind[cat] === "ahorro") return; spent[cat] = (spent[cat] || 0) + amt; total += amt; if (grp[cat] === "var") { const n = +d.slice(8, 10); daily[n] = (daily[n] || 0) + amt; } });
    const cats = pres.cats.filter(c => c && c.id && kind[c.id] === "gasto").map(c => ({ id: c.id, name: String(c.name || c.id), plan: Number(c.amt) || 0, g: c.g || "var" }));
    Object.assign(ctx.state, { ym, cats, spent, daily, total, plan: cats.reduce((a, c) => a + c.plan, 0), at: ctx.now });
  },
  timeline(ctx) { const d = new Date(ctx.now); return [{ at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() + 1000, state: {} }]; },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  lockScreen: {
    circular: ctx => { const x = lockStats(ctx);
      return ZStack({ width: 58, height: 58, label: "Gastado del mes" }, Circle({ stroke: "secondary", lineWidth: 2, width: 44, height: 44 }), Circle({ stroke: "secondary", lineWidth: 1, width: 36, height: 36 }),
        Text(x.plan ? x.pct + "%" : "—", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6, width: 28, textAlign: "center", privacy: true })); },
    rectangular: ctx => { const x = lockStats(ctx);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("Gastos de " + x.month, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(x.plan ? money(x.total) + " de " + k(x.plan) : "Sin datos", { font: 15, lineLimit: 1, minScale: 0.6, privacy: true }),
        Progress({ value: x.plan ? Math.min(x.total, x.plan) : 0, total: x.plan || 1, privacy: true })); },
    inline: ctx => { const x = lockStats(ctx); return Text(x.plan ? "Gastos " + money(x.total) + " · " + x.pct + "%" : "Gastos del mes", { lineLimit: 1, privacy: true }); },
  },
  render(ctx) {
    const f = ctx.family, s = ctx.state, small = f === "small", medium = f === "medium", xl = f === "extraLarge", fresh = s.ym === ymOf(ctx);
    const spent = fresh ? s.spent : {}, total = fresh ? s.total : 0, daily = fresh ? s.daily || {} : {}, vars = s.cats.filter(c => c.g === "var");
    const ym = ymOf(ctx), month = MESES[+ym.slice(5, 7) - 1];
    const dIn = new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate(), dNow = +iso(dayOf(ctx.now, ctx.timeZone)).slice(8, 10);
    const left = Math.max(0, s.plan - total), over = total > s.plan;
    const again = o => Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Actualizar", font: 17, weight: "bold", color: gray, width: 32, height: 32, ...o }));
    if (!s.cats.length) return VStack({ ...root, align: "leading" }, Icon("coins", { style: "duotone", font: 40, color: ink, fill: accent }), Spacer(), second("Gastos", 15), t(s.at ? "Sin datos" : "Abriendo", small ? 20 : 34, "bold"));
    // Termómetro del mes: lo gastado llena la barra; la marca blanca es el día de hoy (el ritmo ideal).
    const pace = w => ZStack({ align: "leading", width: w, height: 20, label: "Gastado del presupuesto del mes" },
      Capsule({ fill: well, width: w, height: 14 }),
      Capsule({ fill: over ? OVER : FILL, width: Math.max(14, Math.min(1, total / Math.max(1, s.plan)) * w), height: 14, hidden: !total, ...P }),
      Rectangle({ fill: ink, width: 3, height: 20, cornerRadius: 1.5, offset: { x: Math.round((dNow - 0.5) / dIn * w) - 1 } }));
    const hero = size => VStack({ align: "leading", spacing: 2, ...LEFT }, second("Gastado en " + month, 15), t(money(total), size, "bold", { color: accent, accentable: true, contentTransition: "numericText", minScale: 0.6, ...P }),
      second(over ? "Te pasaste " + money(total - s.plan) : "Quedan " + money(left) + " de " + k(s.plan), 15, P));
    const byUse = [...vars].sort((a, b) => (spent[b.id] || 0) - (spent[a.id] || 0));
    const nm = c => SHORT[c.id] || c.name;
    const catRow = (h, w) => c => { const v = spent[c.id] || 0, o = v > c.plan, bw = w - 96 - 72 - 16, bh = 8;
      return HStack({ spacing: 8, height: h, maxWidth: "infinity", frameAlign: "leading" }, t(nm(c), 15, "semibold", { width: 96, frameAlign: "leading" }),
        ZStack({ align: "leading", width: bw, height: bh, ...P }, Capsule({ fill: well, width: bw, height: bh }), Capsule({ fill: o ? OVER : FILL, width: Math.max(bh, Math.min(1, v / Math.max(c.plan, 1)) * bw), height: bh, hidden: !v })),
        t(money(v), 15, "semibold", { ...P, monospacedDigit: true, color: o ? OVER : ink, width: 72, frameAlign: "trailing" })); };
    const mrow = (size, gap) => c => { const v = spent[c.id] || 0;
      return HStack({ spacing: 8, height: 40, maxWidth: "infinity", frameAlign: "leading" }, t(nm(c), size, "semibold", LEFT), t(money(v), size, "semibold", { ...P, monospacedDigit: true, color: v > c.plan ? OVER : gray, fixedSize: true })); };
    if (small) return VStack({ ...root, padding: { leading: 4, trailing: 4, bottom: 4 } }, List({ id: "cats", spacing: 0 },
      Header({ height: 36 }, VStack({ align: "leading", spacing: 0, ...LEFT }, second("Gastos", 15), t(money(total), 17, "bold", { color: accent, minScale: 0.6, ...P }))), byUse.map(mrow(15))));
    if (medium) return HStack({ ...root, align: "center", spacing: 12 },
      VStack({ align: "leading", spacing: 8, width: 104 }, second(month[0].toUpperCase() + month.slice(1), 15), t(money(total), 20, "bold", { color: accent, accentable: true, minScale: 0.6, ...P }), pace(104), second(over ? "+" + k(total - s.plan) : "-" + k(left), 15, P)),
      List({ id: "cats", spacing: 0 }, Header({ height: 32 }, t("Gastos", 15, "semibold", LEFT)), byUse.map(mrow(13))));
    // Gasto por día de la mitad más reciente del mes (hasta hoy).
    const days = Array.from({ length: Math.min(dNow, 14) }, (_, i) => dNow - Math.min(dNow, 14) + 1 + i);
    const dayChart = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, second("Gasto variable por día", 15), Chart({ type: "bar", data: days.map(n => ({ x: String(n), y: daily[n] || 0 })), color: FILL, barRadius: "capsule", xAxis: false, yAxis: false, height: 88, maxWidth: "infinity", highlight: -1, ...P }));
    const pages = List({ id: "cats", spacing: 0, padding: { leading: 4 } }, Header({ height: 32, padding: { trailing: 36 } }, t("Variables · " + byUse.length, 17, "semibold", LEFT)), byUse.map(catRow(xl ? 32 : 28, ctx.width - 40)));
    const all = ZStack({ align: "topTrailing", ...FULL }, pages, again({ width: 36, padding: { trailing: 4 }, frameAlign: "trailing" }));
    return VStack({ ...root, padding: 0, spacing: 8, align: "leading" }, VStack({ align: "leading", spacing: 8, padding: 4 }, hero(34), pace(ctx.width - 40)), xl ? VStack({ padding: { horizontal: 4 } }, dayChart) : null, all);
  },
  extraWide: ctx => widget.render(ctx),
};
