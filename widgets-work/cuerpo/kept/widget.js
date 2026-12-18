// Cuerpo: ejercicio y comida de hoy (semana sugerida fija, igual que en el tracker). Sin datos de red.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  const date = new Date(when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { weekday: d.getUTCDay() }; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const system = ({ ground, well, ink, gray, accent, muted }) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, design: "rounded", lineGap: 3, padding: 4, ...FULL } }; };
const { t, second, accent, gray, root } = system({ ground: { light: "#FFFFFF", dark: "#15171C" }, well: { light: "#EEF1FF", dark: "#1D2340" }, ink: { light: "#3C3C46", dark: "#F1F1F4" }, gray: { light: "#6E6E7A", dark: "#9A9DAA" }, accent: { light: "#2F44A8", dark: "#A9B8FF" }, muted: { light: "#6E6E7A", dark: "#9A9DAA" } });
const FILL = { light: "#4F6BED", dark: "#4F6BED" }, TRACK = { light: "#E5E6F5", dark: "#343945" }, EDGE = { light: "#3A52C4", dark: "#3A52C4" }, ON = { light: "#FFFFFF", dark: "#FFFFFF" }, CARD = { light: "#FFFFFF", dark: "#1E2128" }, RIM = { light: "#D3DAFB", dark: "#343945" };

// Sesiones por día de la semana (0 = domingo). h: hora de inicio, n: nombre, s: nombre corto.
const REST = { d: "Fin de semana", h: "Opcional", n: "Circuito suave y movilidad", s: "Circuito suave", min: 30 };
const SES = [REST,
  { d: "Lunes", h: "19:25", n: "Full body A + 10 min de rehab", s: "Full body A", min: 70 },
  { d: "Martes", h: "13:30", n: "Cardio con cuerda y circuito", s: "Cardio y cuerda", min: 60 },
  { d: "Miércoles", h: "20:55", n: "Full body B + 10 min de rehab", s: "Full body B", min: 70 },
  { d: "Jueves", h: "16:00", n: "Rehab 30 min + yoga 30 min", s: "Rehab y yoga", min: 60 },
  { d: "Viernes", h: "18:00", n: "Salir a correr + finisher de core", s: "Correr y core", min: 60 },
  REST];
// Menú fijo, de lunes (0) a domingo (6).
const DES = ["Avocado toast", "Licuado y tostada", "Huevo con Oaxaca", "Omelette espinaca", "Hotcakes de avena", "Huevo con crema", "Cereal con huevos"];
const CEN = ["Pasta con espinaca", "Espagueti boloñesa", "Arroz con pollo", "Pollo al horno", "Bruschettas", "Tacos de tilapia", "Pasta con brócoli"];
const HOR = ["20:50", "22:20", "22:20", "22:20", "20:30", "", ""];
const COL = ["Licuado de fresa", "Galletas y Nutella", "Granola en bolsa", "Licuado de fresa", "Galletas y Nutella", "Granola en bolsa", "Galletas y Nutella"];
const WEEK = [1, 2, 3, 4, 5, 0];

const tl = (s, font, weight, o = {}) => Text(String(s), { font, weight, lineLimit: 1, ...o });

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, today = dayOf(ctx.now, ctx.timeZone), wd = partsOf(today).weekday, i = (wd + 6) % 7, s = SES[wd];
    const small = f === "small", medium = f === "medium", tomorrow = SES[(wd + 1) % 7];
    const label = "Hoy · " + (wd === 0 ? "Domingo" : wd === 6 ? "Sábado" : s.d);
    const bar = w => ZStack({ align: "leading", width: w, height: 8, frameAlign: "leading" }, Capsule({ fill: TRACK, width: w, height: 8 }), Capsule({ fill: FILL, width: Math.max(8, w * s.min / 70), height: 8 }));
    // Banda índigo con borde inferior más oscuro de 4 pt, como los encabezados de la app; tarjeta blanca con borde teñido.
    const band = (h, ...kids) => ZStack({ align: "top", maxWidth: "infinity", height: h + 4 }, RoundedRectangle({ radius: 14, fill: EDGE, maxWidth: "infinity", height: h + 4 }),
      ZStack({ align: "center", maxWidth: "infinity", height: h }, RoundedRectangle({ radius: 14, fill: FILL, maxWidth: "infinity", height: h }), HStack({ spacing: 6, padding: { horizontal: 12 }, maxWidth: "infinity" }, ...kids)));
    const card = (o, ...kids) => VStack({ align: "leading", spacing: 8, padding: 10, background: CARD, cornerRadius: 16, border: { color: RIM, width: 2 }, shadow: { color: RIM, radius: 0, x: 0, y: 3 }, maxWidth: "infinity", ...o }, ...kids);
    const timeT = (size, o = {}) => t(s.h, size, "bold", { color: ON, minScale: 0.7, accentable: true, ...o });
    const hero = w => VStack({ align: "leading", spacing: 4, maxWidth: "infinity", frameAlign: "leading" },
      band(32, Icon("barbell", { font: 17, weight: "bold", color: ON, label: "Ejercicio" }), timeT(20, { maxWidth: "infinity", frameAlign: "leading" })),
      second(medium ? label.slice(6) : label, 13), t(s.s, 15, "semibold"), second(s.min + " min", 13), bar(w));
    const big = (nameLines) => VStack({ align: "leading", spacing: 8, maxWidth: "infinity", frameAlign: "leading" },
      band(40, t(label, 17, "bold", { color: ON, minScale: 0.7, maxWidth: "infinity", frameAlign: "leading" }), Icon("barbell", { font: 17, weight: "bold", color: ON, label: "Ejercicio" }), timeT(20)),
      t(s.n, 15, "semibold", { lineLimit: nameLines, textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" }), HStack({ spacing: 8, maxWidth: "infinity" }, second(s.min + " min", 15), bar(200)));
    const meal = (name, text, size) => VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, second(name, 13), t(text, size, "semibold"));
    const mrow = (icon, name, text) => HStack({ spacing: 8, align: "center", maxWidth: "infinity" }, Icon(icon, { font: 17, weight: "bold", color: FILL, label: name }), t(text, 13, "semibold", { minScale: 0.75, maxWidth: "infinity", frameAlign: "leading" }));
    const mealsM = card({ spacing: 12, maxHeight: "infinity", cornerRadius: "concentric" }, mrow("coffee", "Desayuno", DES[i]), mrow("fork-knife", "Cena", CEN[i]), mrow("leaf", "Colación", COL[i]));
    const meals = size => card({ spacing: 8 }, meal("Desayuno", DES[i], size), meal(HOR[i] ? "Cena " + HOR[i] : "Cena", CEN[i], size), meal("Colación", COL[i], size));
    const weekRows = VStack({ align: "leading", spacing: 8, maxWidth: "infinity", frameAlign: "leading" }, WEEK.map(d => {
      const x = SES[d], now = d === wd || (d === 0 && (wd === 6 || wd === 0));
      return HStack({ spacing: 8, maxWidth: "infinity" }, t(d ? x.d.slice(0, 3) : "Fin", 15, now ? "bold" : "regular", { width: 36, color: now ? accent : gray, frameAlign: "leading" }),
        t(x.s, 15, now ? "semibold" : "regular", { maxWidth: "infinity", frameAlign: "leading" }), second(d ? x.h : "opc.", 15, { fixedSize: true }));
    }));
    const week = card({ spacing: 8, cornerRadius: "concentric" }, t("Semana", 15, "bold"), weekRows);
    const next = HStack({ spacing: 8, maxWidth: "infinity" }, second("Mañana", 15), t(tomorrow.s + (tomorrow.h === "Opcional" ? "" : " · " + tomorrow.h), 15, "semibold", { maxWidth: "infinity", frameAlign: "leading" }));
    if (small) return VStack({ ...root, align: "leading", spacing: 4 }, hero(122));
    if (medium) return HStack({ ...root, align: "top", spacing: 12 }, VStack({ align: "leading", spacing: 4, width: 120 }, hero(120)), mealsM);
    if (f === "large") return VStack({ ...root, align: "leading", spacing: 12 }, big(2), card({ spacing: 12 }, meal("Desayuno", DES[i], 17), meal(HOR[i] ? "Cena " + HOR[i] : "Cena", CEN[i], 17), meal("Colación", COL[i], 17)), Spacer({ minLength: 0 }), next);
    if (f === "extraLarge") return VStack({ ...root, align: "leading", spacing: 10 }, big(2), meals(15), week, Spacer({ minLength: 0 }), next);
    return HStack({ ...root, align: "top", spacing: 24 }, VStack({ align: "leading", spacing: 12, maxWidth: "infinity", maxHeight: "infinity" }, big(2), meals(15), Spacer({ minLength: 0 })), VStack({ align: "leading", spacing: 12, maxWidth: "infinity", maxHeight: "infinity" }, week, Spacer({ minLength: 0 }), next));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = SES[partsOf(dayOf(ctx.now, ctx.timeZone)).weekday]; return VStack({ spacing: 0 }, Icon("barbell", { font: 17, label: "Ejercicio" }), tl(s.h === "Opcional" ? "Opc." : s.h, 15, "semibold", { minScale: 0.6 })); },
    rectangular: ctx => { const wd = partsOf(dayOf(ctx.now, ctx.timeZone)).weekday, s = SES[wd], i = (wd + 6) % 7;
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, tl(s.h + " · " + s.s, 15, "semibold", { minScale: 0.7 }), tl("Cena: " + CEN[i], 15, "regular", { color: "secondary", minScale: 0.7 }), tl(s.min + " min", 15, "regular", { color: "secondary" })); },
    inline: ctx => { const s = SES[partsOf(dayOf(ctx.now, ctx.timeZone)).weekday]; return Text(s.h + " " + s.s, { lineLimit: 1 }); },
  },
};
