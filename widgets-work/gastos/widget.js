// Gastos del mes por categoría (solo lectura), del presupuesto de Mi Tracker (pestañas Config y Movimientos de la hoja).
const SHEET = "1R76U-WeCXl2Hhqkn2fNjtWm8RvCkZStwidAEwrD23fQ";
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
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
// Estética nueva de Mi Tracker: fondo blanco, amarillo de dinero, barras anchas y redondas, letras redondas.
const GROUND = { light: "#FFFFFF", dark: "#15171C" }, SURF = { light: "#F6E4B0", dark: "#3A3624" }, CARD = { light: "#FFFFFF", dark: "#1E2128" }, LINE = { light: "#F1D68A", dark: "#4A4020" }, INKB = { light: "#3A2A00", dark: "#3A2A00" }, INK = { light: "#3C3C46", dark: "#F1F1F4" }, GRAY = { light: "#6E6E7A", dark: "#9A9DAA" };
const ACCENT = { light: "#FFC233", dark: "#FFC233" }, EDGE = { light: "#D99E00", dark: "#D99E00" }, OVER = { light: "#D93636", dark: "#FF8A8A" }, OVERF = { light: "#FF4B4B", dark: "#FF4B4B" };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o }), second = (s, font = 15, o = {}) => t(s, font, "semibold", { color: GRAY, ...o });
const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACCENT, color: INK, design: "rounded", lineGap: 3, padding: 4, ...FULL };
// Encabezado como en la app: cara amarilla sobre un borde más oscuro de 4 pt.
const band = (h, ...kids) => ZStack({ align: "top", maxWidth: "infinity", height: h + 4 }, RoundedRectangle({ radius: 14, fill: EDGE, maxWidth: "infinity", height: h + 4 }), ZStack({ maxWidth: "infinity", height: h }, RoundedRectangle({ radius: 14, fill: ACCENT, maxWidth: "infinity", height: h }), HStack({ spacing: 8, padding: { horizontal: 12 }, maxWidth: "infinity", height: h }, ...kids)));
const card = (...kids) => VStack({ spacing: 4, padding: 8, background: CARD, cornerRadius: 16, border: { color: LINE, width: 2 }, shadow: { color: LINE, radius: 0, x: 0, y: 3 }, maxWidth: "infinity" }, ...kids);
const cardC = (...kids) => VStack({ spacing: 4, padding: 8, background: CARD, cornerRadius: "concentric", border: { color: LINE, width: 2 }, shadow: { color: LINE, radius: 0, x: 0, y: 3 }, maxWidth: "infinity" }, ...kids);
const LEFT = { maxWidth: "infinity", frameAlign: "leading" }, P = { privacy: true };

const cell = v => { v = v == null ? "" : String(v); return v[0] === "'" ? v.slice(1) : v; };
const parse = v => { try { return cell(v) ? JSON.parse(cell(v)) : null; } catch { return null; } };
const rowsOf = r => { const d = r.data; if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error("get_values gave another shape"); if (d.values !== undefined && !Array.isArray(d.values)) throw new Error("get_values gave another shape"); return d.values || []; };
const get = async range => rowsOf(await connector.call("get_values", { spreadsheetId: SHEET, range }));
const money = n => "$" + Math.round(n).toLocaleString("es-MX");
const k = n => (n >= 10000 ? "$" + (n / 1000).toFixed(1).replace(/\.0$/, "") + "K" : money(n));
const ymOf = ctx => iso(dayOf(ctx.now, ctx.timeZone)).slice(0, 7);
const TINY = { super: "Súper", gasolina: "Gas", comidas: "Comer", ocio: "Ocio", personal: "Pers.", lavanderia: "Lav.", auto: "Auto" };
const SHORT = { super: "Súper", gasolina: "Gasolina", comidas: "Comida", ocio: "Ocio", personal: "Personal", lavanderia: "Lavandería", auto: "Auto" };

// Cuentas del mes para la pantalla bloqueada.
const lockStats = ctx => { const s = ctx.state, ym = ymOf(ctx), fresh = s.ym === ym, total = fresh ? s.total : 0, plan = s.cats.length ? s.plan : 0;
  return { total, plan, pct: Math.round(total / Math.max(1, plan) * 100), month: MESES[+ym.slice(5, 7) - 1] }; };

widget = {
  layout: 2,
  initialState: { ym: "", cats: [], spent: {}, daily: {}, plan: 0, total: 0, at: 0 },
  refreshMinutes: 30,
  leftOut: { small: ["refresh"] },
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
  // Pantalla bloqueada: gastado del mes contra el presupuesto, sin color (iOS lo quita).
  lockScreen: {
    circular: ctx => { const x = lockStats(ctx);
      // Como el de Duolingo: el número dentro de una figura (una moneda: dos aros).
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
    const H = ctx.height, W = ctx.width - 40, f = ctx.family, s = ctx.state, small = f === "small", xl = f === "extraLarge", wide = f === "extraWide", fresh = s.ym === ymOf(ctx);
    const spent = fresh ? s.spent : {}, total = fresh ? s.total : 0, daily = fresh ? s.daily || {} : {}, vars = s.cats.filter(c => c.g === "var");
    const ym = ymOf(ctx), month = MESES[+ym.slice(5, 7) - 1], Month = month[0].toUpperCase() + month.slice(1);
    const dIn = new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate(), dNow = +iso(dayOf(ctx.now, ctx.timeZone)).slice(8, 10);
    const left = Math.max(0, s.plan - total), over = total > s.plan;
    const again = o => Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Actualizar", font: 17, weight: "bold", color: GRAY, width: 32, height: 32, ...o }));
    if (!s.cats.length) return VStack({ ...root, align: "leading" }, Icon("coins", { style: "duotone", font: 34, color: INK, fill: ACCENT }), Spacer(), second("Gastos", 15), t(s.at ? "Sin datos" : "Abriendo", small ? 20 : 34, "bold"));
    // Barra del mes: lo gastado contra el presupuesto; la marca es el día de hoy (el ritmo).
    const pace = (w, h = 12) => ZStack({ align: "leading", width: w, height: h + 6, label: "Gastado del presupuesto del mes" },
      Capsule({ fill: SURF, width: w, height: h }),
      Capsule({ fill: over ? OVERF : ACCENT, width: Math.max(h, Math.min(1, total / Math.max(1, s.plan)) * w), height: h, hidden: !total, ...P }),
      Rectangle({ fill: INK, width: 3, height: h + 6, cornerRadius: 1.5, offset: { x: Math.round((dNow - 0.5) / dIn * w) - 1 } }));
    // Fila de categoría: la pista mide el presupuesto, el relleno lo gastado (rojo si se pasa).
    const catRow = (h, nameW, w, names = SHORT, amtW = 62) => c => { const v = spent[c.id] || 0, o = v > c.plan, bw = w - nameW - amtW - 16, tw = bw, fw = Math.min(1, v / Math.max(c.plan, 1)) * tw, bh = Math.min(10, h - 6);
      return HStack({ spacing: 8, height: h, maxWidth: "infinity", frameAlign: "leading" }, t(names[c.id] || c.name, 13, "semibold", { width: nameW, frameAlign: "leading" }),
        ZStack({ align: "leading", width: bw, height: bh, ...P }, Capsule({ fill: SURF, width: tw, height: bh }), Capsule({ fill: o ? OVERF : ACCENT, width: Math.max(bh, fw), height: bh, hidden: !v })),
        t(money(v), 13, "semibold", { ...P, monospacedDigit: true, color: o ? OVER : INK, width: amtW, frameAlign: "trailing" })); };
    const byUse = [...vars].sort((a, b) => (spent[b.id] || 0) - (spent[a.id] || 0));
    const nm = c => SHORT[c.id] || c.name;
    if (small) return VStack({ ...root, padding: { leading: 4, trailing: 4, bottom: 4 } }, List({ id: "cats", spacing: 0 },
      Header({ height: 36 }, band(32, t(k(total), 15, "bold", { ...P, color: INKB, minScale: 0.7, ...LEFT }))),
      byUse.map(c => { const v = spent[c.id] || 0, o = v > c.plan, bw = W - 8 - 60;
        return VStack({ align: "leading", spacing: 4, height: Math.floor((H - 72) / 2), ...LEFT }, t(nm(c), 13, "semibold", LEFT),
          HStack({ spacing: 6, ...LEFT }, ZStack({ align: "leading", width: bw, height: 8, ...P }, Capsule({ fill: SURF, width: bw, height: 8 }), Capsule({ fill: o ? OVERF : ACCENT, width: Math.max(8, Math.min(1, v / Math.max(1, c.plan)) * bw), height: 8, hidden: !v })),
            t(k(v), 13, "semibold", { ...P, color: o ? OVER : INK, width: 54, frameAlign: "trailing" }))); })));
    if (f === "medium") return ZStack({ ...root, align: "topTrailing" },
      List({ id: "cats", spacing: 0 }, Header({ height: 36, padding: { trailing: 32 } }, band(32, t(k(total) + " de " + k(s.plan), 15, "bold", { ...P, color: INKB, minScale: 0.7, ...LEFT }))), byUse.map(catRow(Math.floor((H - 76) / 3), 92, W))),
      again({ frameAlign: "trailing", height: 36 }));
    // Grande: total y ritmo arriba, todas las categorías como barras y 3 cifras. Extra grande: además el gasto de cada día.
    const fixed = s.cats.filter(c => c.g === "fijos" || c.g === "subs"), fixedLeft = fixed.reduce((a, c) => a + Math.max(0, c.plan - (spent[c.id] || 0)), 0);
    const daysLeft = Math.max(1, dIn - dNow + 1), varLeft = vars.reduce((a, c) => a + Math.max(0, c.plan - (spent[c.id] || 0)), 0);
    const stat = (label, v, o = {}) => VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, second(label, 13), t(v, 15, "bold", { ...P, ...o }));
    const n = vars.length, rowsAvail = H - 40 - 172 - (xl ? 216 : 0), rowH = Math.min(26, Math.floor((rowsAvail - (n - 1) * 4) / Math.max(1, n)));
    const days = Array.from({ length: dIn }, (_, i) => ({ x: String(i + 1), y: i + 1 <= dNow ? daily[i + 1] || 0 : 0 }));
    const stats = HStack({ spacing: 10, maxWidth: "infinity" }, stat(over ? "te pasaste" : "disponible", money(over ? total - s.plan : left), over ? { color: OVER } : {}), stat("por día", money(varLeft / daysLeft)), stat("por pagar", fixedLeft ? money(fixedLeft) : "Nada"));
    const pct = second("día " + dNow + "/" + dIn + " · " + Math.round(total / Math.max(1, s.plan) * 100) + "% gastado", 13, { ...P, ...LEFT });
    // iPad (extraWide): dos columnas. A la izquierda el total, el ritmo, las 3 cifras y el gasto de cada día; a la derecha todas las categorías.
    if (wide) { const rh = Math.min(30, Math.floor((H - 40 - 32 - (n - 1) * 4) / Math.max(1, n)));
      return HStack({ ...root, padding: 0, align: "top", spacing: 32 },
        VStack({ align: "leading", spacing: 10, width: 335, maxHeight: "infinity" },
          band(44, Icon("coins", { font: 22, weight: "bold", color: INKB }), t(money(total), 24, "bold", { ...P, color: INKB, contentTransition: "numericText", minScale: 0.7 }), t("de " + money(s.plan), 15, "semibold", { ...P, color: INKB, opacity: 0.75, ...LEFT })),
          VStack({ spacing: 4, maxWidth: "infinity" }, pace(335, 12), pct), stats,
          VStack({ align: "leading", spacing: 4, maxWidth: "infinity" }, second("gasto por día", 13),
            Chart({ type: "bar", data: days, color: ACCENT, barRadius: 4, barWidth: 0.7, xAxis: false, yAxis: false, height: Math.max(80, H - 40 - 40 - 38 - 36 - 40 - 21), maxWidth: "infinity", privacy: true, label: "Gasto variable de cada día del mes" }))),
        VStack({ align: "leading", spacing: 4, width: 335, maxHeight: "infinity" },
          HStack({ maxWidth: "infinity", height: 32 }, t("Por categoría", 17, "bold", { ...LEFT, color: { light: "#8A6200", dark: "#FFC233" } }), again({ frameAlign: "trailing" })),
          cardC(byUse.map(catRow(rh, 92, 319))))); }
    return ZStack({ ...root, align: "topTrailing" }, VStack({ align: "leading", spacing: 10, ...FULL },
      band(44, Icon("coins", { font: 22, weight: "bold", color: INKB }), VStack({ align: "leading", spacing: 0, ...LEFT }, t(Month, 11, "semibold", { color: INKB, opacity: 0.75 }), HStack({ align: "baseline", spacing: 6, ...LEFT }, t(money(total), 24, "bold", { ...P, color: INKB, contentTransition: "numericText", minScale: 0.7 }), t("de " + money(s.plan), 15, "semibold", { ...P, color: INKB, opacity: 0.75 }))), Spacer({ minLength: 0, width: 32 })),
      VStack({ spacing: 4, maxWidth: "infinity" }, pace(W, 12), pct),
      card(vars.map(catRow(rowH, 92, W - 16))),
      stats,
      xl ? VStack({ align: "leading", spacing: 4, height: 206, maxWidth: "infinity" }, second("gasto por día", 13),
        Chart({ type: "bar", data: days, color: ACCENT, barRadius: 4, barWidth: 0.7, xAxis: false, yAxis: false, height: 182, maxWidth: "infinity", privacy: true, label: "Gasto variable de cada día del mes" })) : null),
      again({ color: INKB, padding: { top: 6, trailing: 6 } }));
  },
  // iPad, tamaño extra grande: la misma vista en dos columnas.
  extraWide: ctx => widget.render(ctx),
};
