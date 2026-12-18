// Próximas entregas de Mi Tracker (pestaña Tareas de la hoja), con "Hecha" para marcarlas como entregadas.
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const iso = day => new Date(day * DAY).toISOString().slice(0, 10);
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
// Colores de Tareas en la app: naranja vivo, fondo blanco / #15171C, tinta #3C3C46.
const GROUND = { light: "#FFFFFF", dark: "#15171C" }, WELL = { light: "#FFF0EA", dark: "#3A231C" }, INK = { light: "#3C3C46", dark: "#F1F1F4" }, GRAY = { light: "#6E6E7A", dark: "#9A9DAA" };
const ACC = { light: "#B23C17", dark: "#FFA083" }, FACE = "#FF7043", EDGE = "#D9542A", RED = { light: "#D93636", dark: "#FF8A8A" };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o }), second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });
const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACC, color: INK, design: "rounded", lineGap: 3, padding: 4, ...FULL };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" }, P = { privacy: true }, KEEP = 30;

const cell = v => { v = v == null ? "" : String(v); return v[0] === "'" ? v.slice(1) : v; };
const parse = v => { try { return cell(v) ? JSON.parse(cell(v)) : null; } catch { return null; } };
const put = v => (v === null || v === undefined || v === "" ? "" : "'" + v);
const rowsOf = r => { const d = r.data; if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error("get_values gave another shape"); if (d.values !== undefined && !Array.isArray(d.values)) throw new Error("get_values gave another shape"); return d.values || []; };
const get = async range => rowsOf(await connector.call("get_values", { spreadsheetId: SHEET, range }));
const link = u => (/^https:\/\/anahuac\.brightspace\.com\/[^\s\\]*$/.test(u) ? u : "");

// La siguiente entrega para la pantalla bloqueada (misma regla de "Vencida" que el widget).
const lockNext = ctx => { const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), now = new Date(ctx.now);
  const late = x => { const d = dayOf(x.fecha, ctx.timeZone); return d < today || (d === today && x.hora < now.toTimeString().slice(0, 5)); };
  const when = x => { const d = dayOf(x.fecha, ctx.timeZone), n = d - today; if (late(x)) return "Vencida";
    const day = n === 0 ? "Hoy" : n === 1 ? "Mañana" : n < 7 ? sayDay(d, "es-MX", { weekday: "long" }) : sayDay(d, "es-MX", { day: "numeric", month: "short" });
    return (day[0].toUpperCase() + day.slice(1)) + (x.hora !== "23:59" ? " " + x.hora : ""); };
  return { list: s.tasks, when, at: s.at }; };

widget = {
  layout: 2,
  initialState: { tasks: [], at: 0, armed: null },
  refreshMinutes: 30,
  leftOut: { small: ["refresh"] },
  async load(ctx) {
    // Columnas D:F (fecha, hora, estado) para hallar las pendientes; luego solo ese tramo de filas.
    const keys = await get("Tareas!D:F"), today = iso(dayOf(ctx.now, ctx.timeZone)), at = [];
    keys.forEach((r, i) => { const f = cell(r[0]); if (i > 0 && /^\d{4}-\d{2}-\d{2}$/.test(f) && cell(r[2]) !== "entregada" && f >= iso(dayOf(ctx.now, ctx.timeZone) - 14)) at.push(i + 1); });
    const cfg = await get("Config!A2:B"), mrow = cfg.find(r => cell(r[0]) === "materias"), mats = {};
    ((mrow && parse(mrow[1])) || {}).lista?.forEach?.(m => { if (m && m.id) mats[m.id] = String(m.corto || m.nombre || m.id); });
    const tasks = [];
    if (at.length) (await get("Tareas!A" + Math.min(...at) + ":N" + Math.max(...at))).forEach(r => {
      const id = cell(r[0]), fecha = cell(r[3]); if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) || cell(r[5]) === "entregada" || fecha < iso(dayOf(ctx.now, ctx.timeZone) - 14)) return;
      tasks.push({ id, name: cell(r[1]) || "(sin título)", mat: mats[cell(r[2])] || "", fecha, hora: /^\d{1,2}:\d{2}$/.test(cell(r[4])) ? cell(r[4]) : "23:59", exam: /^examen$/i.test(cell(r[6])), url: link(cell(r[7])) }); });
    tasks.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    ctx.state.tasks = tasks.slice(0, KEEP); ctx.state.at = ctx.now;
    void today;
  },
  timeline(ctx) { const d = new Date(ctx.now); return [ctx.state.armed?.until, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() + 1000].filter(x => x > ctx.now).sort((a, b) => a - b).map(at => ({ at, state: { armed: null } })); },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
    // Marca la entrega como entregada en su fila (estado y hora de entrega); lo demás de la fila queda igual.
    async done(ctx, a) {
      const s = ctx.state; if (!s.tasks.some(x => x.id === a.id)) return;
      const ids = await get("Tareas!A:A"), i = ids.findIndex(r => cell(r[0]) === a.id);
      if (i < 0) { s.tasks = s.tasks.filter(x => x.id !== a.id); return; }
      const n = i + 1, row = (await get("Tareas!A" + n + ":N" + n))[0] || [], keep = [6, 7, 8, 9, 10].map(c => put(cell(row[c])));
      try { await connector.call("update_values", { spreadsheetId: SHEET, range: "Tareas!F" + n + ":L" + n, values: [["'entregada", ...keep, put(new Date(ctx.now).toISOString())]] }); }
      catch (e) { if (!e.confirm) throw e; s.armed = { id: a.id, until: ctx.now + 20000 }; return; }
      s.tasks = s.tasks.filter(x => x.id !== a.id); s.armed = null;
    },
  },
  // Pantalla bloqueada: cuántas quedan y la que sigue, sin color (iOS lo quita).
  lockScreen: {
    circular: ctx => { const x = lockNext(ctx);
      // Como el de Duolingo: el número dentro de una figura (un calendario).
      return ZStack({ width: 58, height: 58, label: "Entregas pendientes" }, RoundedRectangle({ radius: 7, stroke: "secondary", lineWidth: 2, width: 36, height: 34, offset: { y: 3 } }),
        Rectangle({ fill: "secondary", width: 36, height: 7, offset: { y: -10 }, cornerRadius: 3 }),
        Capsule({ fill: "secondary", width: 3, height: 7, offset: { x: -9, y: -16 } }), Capsule({ fill: "secondary", width: 3, height: 7, offset: { x: 9, y: -16 } }),
        Text(String(x.list.length), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6, width: 26, textAlign: "center", offset: { y: 6 } })); },
    rectangular: ctx => { const x = lockNext(ctx), nx = x.list[0];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(nx ? x.when(nx) + (nx.exam ? " · Examen" : "") : "Entregas", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(nx ? nx.name : x.at ? "Al día" : "Abriendo…", { font: 15, lineLimit: 1, minScale: 0.6, privacy: true }),
        Text(nx ? (nx.mat ? nx.mat + " · " : "") + x.list.length + " pend." : "Sin pendientes", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary", privacy: !!nx })); },
    inline: ctx => { const x = lockNext(ctx), nx = x.list[0]; return Text(nx ? x.when(nx) + ": " + nx.name : "Entregas al día", { lineLimit: 1, privacy: !!nx }); },
  },
  render(ctx) {
    const f = ctx.family, s = ctx.state, list = s.tasks, small = f === "small", medium = f === "medium", xl = f === "extraLarge", today = dayOf(ctx.now, ctx.timeZone);
    const now = new Date(ctx.now), hhmm = now.toTimeString().slice(0, 5);
    const late = x => { const d = dayOf(x.fecha, ctx.timeZone); return d < today || (d === today && x.hora < hhmm); };
    const when = x => { const d = dayOf(x.fecha, ctx.timeZone), n = d - today; if (late(x)) return "Vencida";
      const day = n === 0 ? "Hoy" : n === 1 ? "Mañana" : n < 7 ? sayDay(d, "es-MX", { weekday: "short" }) : sayDay(d, "es-MX", { day: "numeric", month: "short" });
      return (day[0].toUpperCase() + day.slice(1)) + (x.hora !== "23:59" ? " " + x.hora : ""); };
    const again = o => Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Actualizar", font: 17, weight: "bold", color: GRAY, width: 32, height: 32, ...o }));
    if (!list.length) return VStack({ ...root, align: "leading", spacing: 2 }, HStack({ align: "top", maxWidth: "infinity" }, Icon("check-circle", { style: "duotone", font: 40, color: ACC, fill: FACE }), Spacer(), small ? null : again({ frameAlign: "topTrailing" })), Spacer(), second("Entregas", 15), t(s.at ? "Al día" : "Abriendo", small ? 20 : 34, "bold", { accentable: true }));
    const nx = list[0], arm = x => s.armed?.id === x.id && s.armed.until > ctx.now;
    // Botón de relieve, como en la app: cara naranja sobre borde oscuro.
    const hecha = (x, w, h) => Button({ action: "done", args: { id: x.id } }, ZStack({ align: "top", width: w, height: h + 3 }, RoundedRectangle({ radius: 12, fill: EDGE, width: w, height: h + 3 }), ZStack({ width: w, height: h }, RoundedRectangle({ radius: 12, fill: FACE, width: w, height: h }), t(arm(x) ? "Otra vez" : "Hecha", 13, "bold", { color: "#4A1600" }))));
    const metaT = x => (x.mat ? x.mat + " · " : "") + when(x);
    const col = x => (late(x) ? RED : GRAY);
    const hero = size => VStack({ align: "leading", spacing: 2, ...LEFT }, second("Siguiente", 15), t(when(nx), size, "bold", { color: late(nx) ? RED : ACC, accentable: true, minScale: 0.6, ...P }), t(nx.name, 15, "semibold", { lineLimit: 1, ...P, ...LEFT }));
    const n = list.length + (list.length >= KEEP ? "+" : "");
    const row = h => x => HStack({ spacing: 12, height: h, maxWidth: "infinity", align: "center", padding: { trailing: 4 } }, VStack({ align: "leading", spacing: 6, ...LEFT }, t(x.name, 13, "semibold", P), t(metaT(x), 13, "regular", { color: col(x), ...P })),
      f === "medium" ? hecha(x, 76, 32) : Toggle({ isOn: false, style: "check", action: "done", args: { id: x.id }, font: 17, width: 88, height: 44, frameAlign: "trailing" }, t(arm(x) ? "Otra vez" : "Hecha", 13, "semibold")));
    const srow = x => VStack({ align: "leading", spacing: 4, height: 90, ...LEFT }, t(x.name, 13, "semibold", { lineLimit: 2, ...P, ...LEFT }), t(when(x), 13, "semibold", { color: col(x), ...P, ...LEFT }), Spacer({ minLength: 0 }), hecha(x, 122, 32));
    if (small) return VStack({ ...root, padding: { leading: 4, trailing: 4, bottom: 4 } }, List({ id: "tareas", spacing: 0 }, Header({ height: 28 }, t("Entregas", 15, "semibold", LEFT)), list.map(srow)));
    const rh = medium ? 47 : xl ? 54 : 52;
    const pages = ZStack({ align: "topTrailing", ...FULL }, List({ id: "tareas", spacing: 2, padding: { leading: 4 } }, Header({ height: 32, padding: { trailing: 36 } }, t(n + (+n === 1 ? " entrega" : " entregas"), medium ? 15 : 17, "semibold", { contentTransition: "numericText", ...LEFT })), list.map(row(rh))), again({ width: 36, padding: { trailing: 4 }, frameAlign: "trailing" }));
    if (medium) return VStack({ ...root, padding: 0 }, pages);
    // Semana: cuántas entregas caen cada día (hoy resaltado).
    const week = Array.from({ length: 7 }, (_, i) => today + i), cnt = d => list.filter(x => dayOf(x.fecha, ctx.timeZone) === d || (d === today && late(x))).length, mx = Math.max(1, ...week.map(cnt));
    const strip = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, second("Próximos 7 días", 15), HStack({ spacing: 8, maxWidth: "infinity", align: "bottom" }, week.map(d => VStack({ spacing: 4, maxWidth: "infinity" },
      ZStack({ align: "bottom", maxWidth: "infinity", height: 52, ...P }, Capsule({ fill: WELL, maxWidth: "infinity", height: 52 }), Capsule({ fill: d === today ? FACE : EDGE, maxWidth: "infinity", height: Math.max(8, cnt(d) / mx * 52), hidden: !cnt(d) })),
      t(sayDay(d, "es-MX", { weekday: "narrow" }), 13, d === today ? "bold" : "regular", { color: d === today ? ACC : GRAY })))));
    return VStack({ ...root, padding: 0, spacing: 8, align: "leading" }, VStack({ padding: 4, ...LEFT }, hero(34)), xl ? VStack({ padding: { horizontal: 4 }, maxWidth: "infinity" }, strip) : null, pages);
  },
  extraWide: ctx => widget.render(ctx),
};
