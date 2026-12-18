// Mi día: sueño de anoche y hábitos de hoy, de la hoja de Mi Tracker (pestañas Config y Dias). "Hecho" marca un hábito en la fila del día.
const SHEET = "1R76U-WeCXl2Hhqkn2fNjtWm8RvCkZStwidAEwrD23fQ", GOAL = 7 * 60;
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const iso = day => new Date(day * DAY).toISOString().slice(0, 10);
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
// Estética nueva de Mi Tracker: fondo blanco, colores planos y vivos por sección, letras redondas y botones en relieve (un borde más oscuro abajo).
const BG = { light: "#FFFFFF", dark: "#15171C" }, SURF = { light: "#FFFFFF", dark: "#1E2128" }, INK = { light: "#3C3C46", dark: "#F1F1F4" }, MUTED = { light: "#6E6E7A", dark: "#9A9DAA" };
const HAB = { light: "#3DD68C", dark: "#3DD68C" }, HAB_D = { light: "#2BAE6E", dark: "#2BAE6E" }, HAB_T = { light: "#0F4D2E", dark: "#0F4D2E" }, HAB_S = { light: "#E8FFF3", dark: "#173327" }, HAB_ST = { light: "#1E7A4D", dark: "#7BE8B3" };
const LINE = { light: "#E5E5E5", dark: "#343945" };
const BLK = { light: "#F1EEFF", dark: "#272343" }, BLK_EDGE = { light: "#D6CEFF", dark: "#1A1730" }, BLK_FG = { light: "#4F3FC0", dark: "#C9C1FF" }, BLK_MUTED = { light: "#5B4BC4", dark: "#A79DF0" }, KSUE = { light: "#8B7CF6", dark: "#8B7CF6" };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o }), mono = (s, font = 13, o = {}) => t(s, font, "semibold", { color: MUTED, ...o });
const root = { containerBackground: { linear: [BG, BG] }, tint: HAB, color: INK, design: "rounded", lineGap: 3, padding: 4, maxWidth: "infinity", maxHeight: "infinity", align: "leading", spacing: 0 };
// Botón en relieve: la cara de color sobre un borde más oscuro de 4 pt.
const raised = (label, w, h, face, edge, ink) => ZStack({ align: "top", width: w, height: h }, RoundedRectangle({ radius: 12, fill: edge, width: w, height: h }),
  t(label, 15, "bold", { color: ink, background: face, cornerRadius: 12, width: w, height: h - 4, textAlign: "center" }));
const FACE = { light: "#1CB0F6", dark: "#1CB0F6" }, EDGE = { light: "#1388C4", dark: "#1388C4" }, ON = { light: "#05324A", dark: "#05324A" }, CARD = { light: "#FFFFFF", dark: "#1E2128" }, RIM = { light: "#BFE6FB", dark: "#2B4A5E" };
// Banda de color con borde inferior más oscuro de 4 pt, como los encabezados de la app.
const band = (h, ...kids) => ZStack({ align: "top", maxWidth: "infinity", height: h + 4 }, RoundedRectangle({ radius: 14, fill: EDGE, maxWidth: "infinity", height: h + 4 }),
  ZStack({ align: "center", maxWidth: "infinity", height: h }, RoundedRectangle({ radius: 14, fill: FACE, maxWidth: "infinity", height: h }), HStack({ spacing: 6, padding: { horizontal: 12 }, maxWidth: "infinity" }, ...kids)));
const LEFT = { maxWidth: "infinity", frameAlign: "leading" }, P = { privacy: true };

const cell = v => { v = v == null ? "" : String(v); return v[0] === "'" ? v.slice(1) : v; };
const rowsOf = r => { const d = r.data; if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error("get_values gave another shape"); if (d.values !== undefined && !Array.isArray(d.values)) throw new Error("get_values gave another shape"); return d.values || []; };
const get = async range => rowsOf(await connector.call("get_values", { spreadsheetId: SHEET, range }));
const mins = s => { const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(s || ""); return m ? +m[1] * 60 + +m[2] : null; };
// Corrección a mano (durmioManual/wakeManual) antes que lo de Salud; de 1 a 16 h, si no, no cuenta.
const night = r => { const man = cell(r[4]) && cell(r[5]), bed = man ? cell(r[4]) : cell(r[2]), wake = man ? cell(r[5]) : cell(r[3]), a = mins(bed), b = mins(wake);
  if (a === null || b === null || a === b) return null; let d = b - a; if (d < 0) d += 1440; return d >= 60 && d <= 960 ? { bed, wake, dur: d } : null; };
const hm = d => Math.floor(d / 60) + " h " + String(d % 60).padStart(2, "0");

const parse = v => { try { return cell(v) ? JSON.parse(cell(v)) : null; } catch { return null; } };
const put = v => (v === null || v === undefined || v === "" ? "" : "'" + v);
const daysOn = (h, day) => { let d = h.days || []; const s = iso(day); (h.dayHist || []).filter(x => x && x.from <= s && Array.isArray(x.days)).sort((a, b) => (a.from < b.from ? -1 : 1)).forEach(x => { d = x.days; }); return d; };
const dueOn = (plan, h, day, extra) => { const s = iso(day), w = (partsOf(day).weekday + 6) % 7 + 1;
  if (plan.startDate && s < plan.startDate) return false; if (h.from && s < h.from) return false; if (h.archived && s >= h.archived) return false;
  return daysOn(h, day).includes(w) || (extra || []).includes(h.id); };
const isDone = v => v === true || v === "hecho" || v === "parcial";


// Cuentas de hoy para la pantalla bloqueada.
const lockStats = ctx => { const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), plan = s.plan || { startDate: null, habits: [] };
  const d = s.days[iso(today)] || {}, m = d.h || {}, due = plan.habits.filter(h => dueOn(plan, h, today, d.x));
  return { n: due.filter(h => isDone(m[h.id])).length, N: due.length, last: s.nights[iso(today)] || null, waiting: !s.plan }; };

widget = {
  layout: 2,
  initialState: { nights: {}, plan: null, days: {}, at: 0, armed: null },
  refreshMinutes: 30,
  leftOut: { small: ["refresh"], medium: ["refresh"] },
  async load(ctx) {
    const cfg = await get("Config!A2:B"), row = cfg.find(r => cell(r[0]) === "plan"), plan = row && parse(row[1]);
    if (!plan || !Array.isArray(plan.habits)) throw new Error("no plan in Config");
    const keys = await get("Dias!A:A"), today = dayOf(ctx.now, ctx.timeZone), want = new Set(daysFrom(today - 13, 14).map(iso)), at = [];
    keys.forEach((r, i) => { if (want.has(cell(r[0]))) at.push(i + 1); });
    const days = {}, nights = {};
    if (at.length) (await get("Dias!A" + Math.min(...at) + ":H" + Math.max(...at))).forEach(r => { const k = cell(r[0]); if (!want.has(k)) return;
      days[k] = { h: parse(r[1]) || {}, x: (parse(r[7]) || {}).extra || [] }; const x = night(r); if (x) nights[k] = x; });
    ctx.state.plan = { startDate: plan.startDate || null, habits: plan.habits.filter(h => h && h.id).map(h => ({ id: h.id, name: String(h.name || h.id), days: h.days || [], dayHist: h.dayHist || [], from: h.from || null, archived: h.archived || null })) };
    Object.assign(ctx.state, { days, nights, at: ctx.now });
  },
  timeline(ctx) { const d = new Date(ctx.now); return [ctx.state.armed?.until, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() + 1000].filter(x => x > ctx.now).sort((a, b) => a - b).map(at => ({ at, state: { armed: null } })); },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
    // Marca o desmarca un hábito de hoy en la fila del día (la escribe en la siguiente fila vacía si no existe).
    async toggle(ctx, a) {
      const s = ctx.state, key = iso(dayOf(ctx.now, ctx.timeZone)), stamp = new Date(ctx.now).toISOString();
      const keys = await get("Dias!A:A"), i = keys.findIndex(r => cell(r[0]) === key), n = i + 1;
      const row = i >= 0 ? (await get("Dias!A" + n + ":I" + n))[0] || [] : null;
      const h = Object.assign({}, (row && parse(row[1])) || {});
      if (isDone(h[a.id])) delete h[a.id]; else h[a.id] = true;
      try {
        if (row) { const r = [put(JSON.stringify(h))].concat([2, 3, 4, 5, 6, 7].map(c => put(cell(row[c])))).concat([put(stamp)]);
          await connector.call("update_values", { spreadsheetId: SHEET, range: "Dias!B" + n + ":I" + n, values: [r] }); }
        else { const m = keys.length + 1; await connector.call("update_values", { spreadsheetId: SHEET, range: "Dias!A" + m + ":I" + m, values: [[put(key), put(JSON.stringify(h)), "", "", "", "", "", "", put(stamp)]] }); }
      } catch (e) { if (!e.confirm) throw e; s.armed = { id: a.id, until: ctx.now + 20000 }; return; }
      s.armed = null; s.days = Object.assign({}, s.days, { [key]: { h, x: (s.days[key] || {}).x || [] } });
    },
  },
  // Pantalla bloqueada: hábitos de hoy y horas de anoche, sin color (iOS lo quita).
  lockScreen: {
    circular: ctx => { const x = lockStats(ctx);
      // Como el de Duolingo: el número dentro de una figura (una flama, como la racha).
      const flame = [["M", 0.5, 0.03], ["C", 0.78, 0.24, 0.94, 0.44, 0.9, 0.66], ["C", 0.86, 0.88, 0.7, 0.98, 0.5, 0.98], ["C", 0.3, 0.98, 0.14, 0.88, 0.1, 0.66],
        ["C", 0.07, 0.48, 0.18, 0.32, 0.3, 0.2], ["C", 0.32, 0.32, 0.37, 0.38, 0.43, 0.4], ["C", 0.41, 0.26, 0.44, 0.13, 0.5, 0.03], ["Z"]];
      return ZStack({ width: 58, height: 58, label: "Hábitos de hoy" }, Path({ d: flame, stroke: "secondary", lineWidth: 2, width: 40, height: 46 }),
        Text(x.N ? x.n + "/" + x.N : "—", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6, width: 28, textAlign: "center", offset: { y: 7 } })); },
    rectangular: ctx => { const x = lockStats(ctx);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("Mi día", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(x.N ? x.n + " de " + x.N + " hábitos" : x.waiting ? "Abriendo…" : "Sin hábitos hoy", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(x.last ? "Dormiste " + hm(x.last.dur) : "Sueño: sin dato", { font: 15, lineLimit: 1, minScale: 0.6, privacy: true, color: "secondary" })); },
    inline: ctx => { const x = lockStats(ctx); return Text(x.N ? x.n + "/" + x.N + " hábitos" + (x.last ? " · " + hm(x.last.dur) : "") : "Mi día", { lineLimit: 1 }); },
  },
  render(ctx) {
    const s = ctx.state, f = ctx.family, H = ctx.height, W = ctx.width - 40, today = dayOf(ctx.now, ctx.timeZone), xl = f === "extraLarge", wide = f === "extraWide";
    const plan = s.plan || { startDate: null, habits: [] }, waiting = !s.plan;
    const xOf = day => (s.days[iso(day)] || {}).x, marks = day => (s.days[iso(day)] || {}).h || {};
    const due = plan.habits.filter(h => dueOn(plan, h, today, xOf(today))), m = marks(today), n = due.filter(h => isDone(m[h.id])).length, N = due.length, left = N - n;
    const of = day => s.nights[iso(day)] || null, last = of(today);
    const again = o => Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Actualizar", font: 17, weight: "bold", color: MUTED, width: 32, height: 32, ...o }));
    // Botón del hábito en relieve: menta para marcar, gris claro para quitar.
    const btn = (x, w = 84, h = 36) => { const on = isDone(m[x.id]), wait = s.armed?.id === x.id && s.armed.until > ctx.now;
      return Button({ action: "toggle", args: { id: x.id } }, on || wait ? raised(wait ? "Otra vez" : "Quitar", w, h, HAB_S, LINE, HAB_ST) : raised("Hecho", w, h, HAB, HAB_D, HAB_T)); };
    // 7 cuadritos: verde hecho, tinta suave tocaba y no se hizo, vacío no tocaba; hoy con contorno.
    const hist = x => HStack({ spacing: 3, label: "Últimos 7 días" }, daysFrom(today - 6, 7).map(d => { const want = dueOn(plan, x, d, xOf(d)), ok = want && isDone(marks(d)[x.id]);
      return RoundedRectangle({ radius: 3, fill: ok ? HAB : want ? LINE : "clear", width: 9, height: 9 }); }));
    // Con altura de sobra, el hábito muestra debajo sus últimos 7 días.
    const row = (x, h) => HStack({ spacing: 8, height: h, maxWidth: "infinity" }, h >= 56 ? VStack({ align: "leading", spacing: 6, ...LEFT }, t(x.name, 15, "semibold", LEFT), hist(x)) : t(x.name, 15, "semibold", LEFT), btn(x, 84, 32));
    const fit = (room, lo) => Math.min(84, Math.max(lo, Math.floor(room / Math.min(Math.max(due.length, 1), 6))));
    const none = VStack({ align: "leading", spacing: 4, ...FULL, frameAlign: "topLeading" }, t(waiting ? (s.at ? "Sin datos" : "Abriendo…") : "Hoy no hay hábitos", 17, "semibold"), mono(waiting ? "Mi día" : "Disfruta tu día", 15));
    if (f === "small" && !due.length) return VStack({ ...root, padding: { leading: 4, trailing: 4, bottom: 4 } }, t("Mi día", 15, "semibold", { color: MUTED }), t(last ? hm(last.dur) : "—", 28, "bold", { ...P, color: BLK_FG, accentable: true }), Spacer(), none);
    if (f === "small") return VStack({ ...root, padding: { leading: 4, trailing: 4, bottom: 4 } }, List({ id: "habits", spacing: 0 },
      Header({ height: 36 }, band(32, t(n + " de " + N, 17, "bold", { color: ON, minScale: 0.7, accentable: true, ...LEFT }))),
      due.map(x => VStack({ align: "leading", spacing: 4, height: H - 72, ...LEFT }, t(x.name, 15, "semibold", { lineLimit: 2, ...LEFT }), Spacer({ minLength: 0 }), btn(x, W - 8, 36)))));
    // Bloque de sueño: negro como el bloque protagonista del tracker, con sombra lila.
    const block = (o, ...kids) => VStack({ align: "leading", spacing: 4, padding: { top: 12, leading: 12, trailing: 12, bottom: 16 }, background: BLK, cornerRadius: "concentric", border: { color: BLK_EDGE, width: 2 }, shadow: { color: BLK_EDGE, radius: 0, x: 0, y: 3 }, ...o }, ...kids);
    // Barra de la noche: capsula que se llena hasta la meta de 7 h.
    const level = (w, h) => ZStack({ align: "leading", width: w, height: h, clip: "capsule", label: "Horas contra la meta de 7 h" }, Capsule({ fill: BLK_EDGE, width: w, height: h }),
      Rectangle({ fill: KSUE, width: last ? Math.max(h, Math.min(1, last.dur / GOAL) * w) : 0, height: h, privacy: true }));
    if (f === "medium") return HStack({ ...root, align: "top", spacing: 14 },
      block({ width: 112, maxHeight: "infinity" }, mono("anoche", 15, { color: BLK_MUTED }), t(last ? hm(last.dur) : "—", 28, "bold", { ...P, color: BLK_FG, accentable: true, minScale: 0.7 }),
        Spacer({ minLength: 0 }), level(88, 12), mono(last ? last.bed + "→" + last.wake : "meta 7 h", 13, { ...P, color: BLK_MUTED, minScale: 0.8 })),
      VStack({ maxWidth: "infinity", maxHeight: "infinity" }, due.length ? List({ id: "habits", spacing: 0 }, Header({ height: 36 }, band(32, t(left ? left + " faltan" : "Listo", 13, "bold", { color: ON, minScale: 0.6, ...LEFT }))),
        due.map(x => HStack({ spacing: 8, height: Math.floor((H - 76) / 2), maxWidth: "infinity" }, t(x.name, 15, "semibold", { lineLimit: 2, ...LEFT }), btn(x)))) : none));
    // Grande: bloque de sueño (horas, barras de noches con la meta de 7 h) y debajo los hábitos con su historial.
    // Extra grande y iPad (extraWide): 14 noches. En iPad van dos columnas: el sueño a la izquierda y los hábitos a la derecha.
    const big = xl || wide, k = big ? 14 : 7, nights = daysFrom(today - k + 1, k).map(of), got = nights.filter(Boolean), met = got.filter(x => x.dur >= GOAL).length;
    const avg = got.length >= 3 ? Math.round(got.reduce((a, x) => a + x.dur, 0) / got.length) : null, topM = 10 * 60;
    const bw2 = wide ? 311 : xl ? W - 24 : 140, bh = wide ? 112 : xl ? 64 : 40, bw = Math.floor(bw2 / k) - (big ? 7 : 8);
    const bars = ZStack({ align: "bottom", width: bw2, height: bh + 20, label: "Horas de sueño por noche" },
      Rectangle({ fill: BLK_MUTED, width: bw2, height: 1.5, offset: { y: -(20 + bh * GOAL / topM) } }),
      HStack({ spacing: 0, align: "bottom", width: bw2 }, nights.map((x, i) => { const day = today - k + 1 + i;
        return VStack({ spacing: 4, maxWidth: "infinity" }, ZStack({ align: "bottom", width: bw, height: bh }, Rectangle({ fill: "clear", width: bw, height: bh }),
          RoundedRectangle({ radius: 4, fill: x ? (x.dur >= GOAL ? KSUE : { light: "#8B7CF680", dark: "#8B7CF680" }) : { light: "#4F3FC024", dark: "#C9C1FF24" }, width: bw, height: x ? Math.max(6, Math.min(1, x.dur / topM) * bh) : 6, privacy: true })),
          mono(sayDay(day, "es-MX", { weekday: "narrow" }).toUpperCase(), 13, { color: day === today ? BLK_FG : BLK_MUTED })); })));
    const stat = (label, v, o = {}) => VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, mono(label, 13, { color: BLK_MUTED }), t(v, 15, "bold", { ...P, color: BLK_FG, ...o }));
    const hours = VStack({ align: "leading", spacing: 2 }, mono(big ? "dormiste anoche" : "anoche", 15, { color: BLK_MUTED }), t(last ? hm(last.dur) : "—", big ? 34 : 28, "bold", { ...P, color: BLK_FG, contentTransition: "numericText", accentable: true, minScale: 0.7 }));
    if (wide) {
      const rowH = Math.min(84, Math.max(40, Math.floor((H - 40 - 36 - 4) / Math.min(Math.max(due.length, 1), 6))));
      return HStack({ ...root, align: "top", spacing: 32 },
        block({ spacing: 8, width: 335, maxHeight: "infinity" }, hours, bars, Spacer({ minLength: 0 }),
          HStack({ spacing: 8, maxWidth: "infinity" }, stat("promedio", avg ? hm(avg) : "—"), stat("con meta", met + " de " + k), stat("anoche", last ? last.bed + "→" + last.wake : "—", { minScale: 0.7 }))),
        ZStack({ align: "topTrailing", width: 335, maxHeight: "infinity" },
          due.length ? List({ id: "habits", spacing: 0 }, Header({ height: 36, padding: { trailing: 36 } }, band(32, t(n + " de " + N + " hábitos", 15, "bold", { color: ON, minScale: 0.7, ...LEFT }))),
            due.map(x => row(x, rowH))) : none,
          again({ frameAlign: "topTrailing", height: 36 })));
    }
    const top = xl ? block({ spacing: 8, maxWidth: "infinity" }, hours, bars, HStack({ spacing: 12, maxWidth: "infinity" }, stat("promedio", avg ? hm(avg) : "—"), stat("con meta", met + " de " + k), stat("anoche", last ? last.bed + "→" + last.wake : "—", { minScale: 0.7 })))
      : block({ maxWidth: "infinity", height: 72 }, HStack({ align: "bottom", spacing: 12, maxWidth: "infinity" }, VStack({ align: "leading", maxWidth: "infinity" }, hours),
        VStack({ align: "trailing", spacing: 2 }, mono("promedio", 15, { color: BLK_MUTED }), t(avg ? hm(avg) : "—", 20, "bold", { ...P, color: BLK_FG }))));
    const topH = xl ? 24 + 17 + 8 + 41 + 8 + bh + 20 + 8 + 36 : 72, rowH = fit(H - 40 - topH - 3 - 8 - 36 - 4, xl ? 38 : 32);
    return VStack({ ...root, spacing: 8 }, top,
      ZStack({ align: "topTrailing", maxWidth: "infinity", maxHeight: "infinity" },
        due.length ? List({ id: "habits", spacing: 0 }, Header({ height: 36, padding: { trailing: 36 } }, band(32, t(n + " de " + N + " hábitos", 15, "bold", { color: ON, minScale: 0.7, ...LEFT }))),
          due.map(x => row(x, rowH))) : none,
        again({ frameAlign: "topTrailing", height: 36 })));
  },
  // iPad, tamaño extra grande: la misma vista en dos columnas.
  extraWide: ctx => widget.render(ctx),
};
