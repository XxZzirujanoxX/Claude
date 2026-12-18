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
// Estética nueva de Mi Tracker: fondo blanco, naranja vivo de tareas, botones en relieve (borde más oscuro abajo), letras redondas.
const GROUND = { light: "#FFFFFF", dark: "#15171C" }, INK = { light: "#3C3C46", dark: "#F1F1F4" }, GRAY = { light: "#6E6E7A", dark: "#9A9DAA" };
const ACCENT = { light: "#B23C17", dark: "#FFA083" }, FACE = { light: "#FF7043", dark: "#FF7043" }, EDGE = { light: "#D9542A", dark: "#D9542A" }, ON = { light: "#4A1600", dark: "#4A1600" };
const WELL = { light: "#FFF0EA", dark: "#3A231C" }, LINE = { light: "#E5E5E5", dark: "#343945" };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o }), second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });
const mono = (s, font = 13, o = {}) => t(s, font, "semibold", { color: GRAY, ...o });
const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: FACE, color: INK, design: "rounded", lineGap: 3, padding: 4, ...FULL };
const raised = (label, w, h, face, edge, ink) => ZStack({ align: "top", width: w, height: h }, RoundedRectangle({ radius: 12, fill: edge, width: w, height: h }),
  t(label, 13, "bold", { color: ink, background: face, cornerRadius: 12, width: w, height: h - 4, textAlign: "center" }));
const CARD = { light: "#FFFFFF", dark: "#1E2128" }, RIM = { light: "#FFC9B5", dark: "#5A3426" };
// Encabezado como en la app: cara naranja sobre un borde más oscuro de 4 pt.
const band = (h, ...kids) => ZStack({ align: "top", maxWidth: "infinity", height: h + 4 }, RoundedRectangle({ radius: 14, fill: EDGE, maxWidth: "infinity", height: h + 4 }), ZStack({ maxWidth: "infinity", height: h }, RoundedRectangle({ radius: 14, fill: FACE, maxWidth: "infinity", height: h }), HStack({ spacing: 8, padding: { horizontal: 12 }, maxWidth: "infinity", height: h }, ...kids)));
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
    const f = ctx.family, s = ctx.state, list = s.tasks, small = f === "small", medium = f === "medium", xl = f === "extraLarge", wide = f === "extraWide", big = xl || wide, today = dayOf(ctx.now, ctx.timeZone);
    const now = new Date(ctx.now), late = x => new Date(x.fecha + "T" + x.hora + ":00") < now && dayOf(x.fecha, ctx.timeZone) <= today && (dayOf(x.fecha, ctx.timeZone) < today || x.hora < now.toTimeString().slice(0, 5));
    const again = o => Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Actualizar", font: 17, color: GRAY, width: 32, height: 32, ...o }));
    if (!list.length) { const [big2, note] = !s.at ? ["Abriendo", "Entregas"] : ["Al día", "Entregas"];
      return VStack({ ...root, align: "leading", spacing: 2 }, HStack({ align: "top", maxWidth: "infinity" }, Icon("check-circle", { style: "duotone", font: 34, color: INK, fill: FACE }), Spacer(), small ? null : again({ frameAlign: "topTrailing" })), Spacer(), second(note, 15), t(big2, small ? 20 : 34, "bold", { accentable: true })); }
    const when = (x, withTime) => { const d = dayOf(x.fecha, ctx.timeZone), n = d - today;
      if (late(x)) return "Vencida";
      const day = n === 0 ? "Hoy" : n === 1 ? "Mañana" : n < 7 ? sayDay(d, "es-MX", { weekday: "short" }) : sayDay(d, "es-MX", { day: "numeric", month: "short" });
      return withTime && x.hora !== "23:59" ? day + " " + x.hora : day; };
    const week = list.filter(x => { const n = dayOf(x.fecha, ctx.timeZone) - today; return n <= (7 - (partsOf(today).weekday || 7)); }).length;
    const key = (x, kh = 36) => { const on = s.armed?.id === x.id && s.armed.until > ctx.now;
      return Button({ action: "done", args: { id: x.id } }, on ? raised("Otra vez", 76, kh, WELL, LINE, ACCENT) : raised("Hecha", 76, kh, FACE, EDGE, ON)); };
    const size = 13, meta = (x, t2) => (x.exam ? "Examen · " : "") + (x.mat ? x.mat + " · " : "") + when(x, t2);
    const tone = x => (late(x) || x.exam ? ACCENT : GRAY);
    const words = (x, h, t2) => (x.url ? kid => Link(x.url, kid) : kid => kid)(VStack({ align: "leading", spacing: 4, height: h, ...LEFT },
      t(x.name, size, "semibold", { ...P, lineLimit: 2, ...LEFT }), second(meta(x, t2), size, { ...P, color: tone(x), minScale: 0.7, ...LEFT })));
    const k = small || medium ? (small ? 1 : 2) : wide || xl ? Math.min(list.length, 5) : Math.min(list.length, 4), top = xl ? 88 + 128 : small || medium || wide ? 0 : 80;
    const h0 = Math.floor((ctx.height - 40 - 36 - top) / k) - (small || medium ? 0 : 1), h = wide ? Math.min(64, h0) : h0;
    const row = x => small ? VStack({ align: "leading", spacing: 2, height: h, ...LEFT }, t(x.name, 12, "semibold", { ...P, lineLimit: 2, ...LEFT }), second(when(x, false), 12, { ...P, color: tone(x), ...LEFT }), Spacer({ minLength: 0 }), key(x, 32))
      : HStack({ spacing: 12 }, words(x, h, !medium), key(x));
    const pages = List({ id: "tareas", spacing: 0, padding: { leading: 4 } }, Header({ height: 36, padding: { trailing: small ? 0 : 36 } }, band(32, small ? null : Icon("list-checks", { font: 17, weight: "bold", color: ON }), t(list.length + (small ? " pend." : list.length === 1 ? " pendiente" : " pendientes"), small ? 15 : 17, "bold", { contentTransition: "numericText", color: ON, minScale: 0.7, ...LEFT }))), list.map(row));
    const all = ZStack({ align: "topTrailing", ...FULL }, pages, small ? null : again({ frameAlign: "trailing", height: 36 }));
    if (small || medium) return VStack({ ...root, padding: 0 }, all);
    // Grande: franja de 14 días con un bloque por entrega (oscuro = examen), y debajo la lista con "Hecha".
    const days = Array.from({ length: 14 }, (_, i) => today + i), bh = big ? 14 : 6, colH = big ? 50 : 14;
    const strip = VStack({ align: "leading", spacing: 6, maxWidth: "infinity", height: big ? 112 : 76, padding: 8, background: CARD, cornerRadius: 16, border: { color: RIM, width: 2 }, shadow: { color: RIM, radius: 0, x: 0, y: 3 }, label: "Entregas de los próximos 14 días" },
      t("Próximos 14 días", 15, "semibold"),
      HStack({ spacing: 2, align: "bottom", maxWidth: "infinity", height: colH }, days.map(d => { const its = list.filter(x => dayOf(x.fecha, ctx.timeZone) === d || (d === today && late(x)));
        return VStack({ spacing: 2, maxWidth: "infinity", height: colH, frameAlign: "bottom" }, Spacer({ minLength: 0 }), its.slice(0, big ? 4 : 2).map(x => RoundedRectangle({ radius: 4, fill: x.exam ? EDGE : late(x) ? FACE : { color: FACE, opacity: 0.5 }, height: bh, maxWidth: "infinity", privacy: true })),
          its.length ? null : Capsule({ fill: LINE, height: 4, maxWidth: "infinity" })); })),
      HStack({ spacing: 2, maxWidth: "infinity" }, days.map(d => mono(sayDay(d, "es-MX", { weekday: "narrow" }).toUpperCase(), 13, { maxWidth: "infinity", textAlign: "center", color: d === today ? INK : GRAY }))));
    if (!big) return VStack({ ...root, padding: 0, spacing: 12 }, strip, all);
    const lateN = list.filter(late).length;
    const box = (label, v, warn) => VStack({ align: "leading", spacing: 2, padding: 12, maxWidth: "infinity", height: 76, background: WELL, cornerRadius: "concentric" },
      mono(label, 15, { color: ACCENT }), t(v, 28, "bold", warn && v ? { color: ACCENT } : {}));
    if (xl) return VStack({ ...root, padding: 0, spacing: 12 }, HStack({ spacing: 8, padding: { horizontal: 4, top: 4 } }, box("Vencidas", lateN, true), box("Esta semana", week)), strip, all);
    // iPad (extraWide): dos columnas. A la izquierda los conteos, la franja de 14 días y la que sigue; a la derecha la lista con "Hecha".
    const nx = list[0], cardH = ctx.height - 40 - 76 - 112 - 24;
    const next = VStack({ align: "leading", spacing: 4, padding: 12, maxWidth: "infinity", height: cardH, background: WELL, cornerRadius: "concentric" },
      mono("Sigue", 15, { color: ACCENT }), t(nx.name, 17, "bold", { ...P, lineLimit: 2, ...LEFT }), second(meta(nx, true), 15, { ...P, color: tone(nx), ...LEFT }), Spacer({ minLength: 0 }));
    return HStack({ ...root, padding: 0, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 12, width: 335, maxHeight: "infinity" }, HStack({ spacing: 8 }, box("Vencidas", lateN, true), box("Esta semana", week)), strip, next),
      VStack({ width: 335, maxHeight: "infinity" }, all));
  },
  // iPad, tamaño extra grande: la misma vista en dos columnas.
  extraWide: ctx => widget.render(ctx),
};
