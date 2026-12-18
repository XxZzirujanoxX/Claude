// Cuerpo de hoy: ejercicio y comida del día. Semana sugerida fija. Sin red.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground, well, ink, gray, accent, muted }) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, design: "rounded", lineGap: 3, padding: 4, ...FULL } }; };
const { t, second, ground, well, ink, accent, gray, muted, root } = system({
  ground: { light: "#FFFFFF", dark: "#15171C" }, well: { light: "#EEF1FF", dark: "#1D2340" },
  ink: { light: "#3C3C46", dark: "#F1F1F4" }, gray: { light: "#6E6E7A", dark: "#9A9DAA" },
  accent: { light: "#2F44A8", dark: "#A9B8FF" }, muted: { light: "#6E6E7A", dark: "#9A9DAA" } });
const FILL = "#4F6BED", EDGE = "#3A52C4", TRACK = { light: "#D3DAFB", dark: "#343945" };
const DEEP = "#FFFFFF", LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  const date = new Date(when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const weekdayOf = day => new Date(day * DAY).getUTCDay();
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// Sesiones por día (0 = domingo). h: inicio, n: nombre, s: corto, min: duración.
const REST = { d: "Fin de semana", h: "Opcional", n: "Circuito suave y movilidad", s: "Circuito suave", min: 30 };
const SES = [REST,
  { d: "Lunes", h: "19:25", n: "Full body A + 10 min de rehab", s: "Full body A", min: 70 },
  { d: "Martes", h: "13:30", n: "Cardio con cuerda y circuito", s: "Cardio y cuerda", min: 60 },
  { d: "Miércoles", h: "20:55", n: "Full body B + 10 min de rehab", s: "Full body B", min: 70 },
  { d: "Jueves", h: "16:00", n: "Rehab 30 min + yoga 30 min", s: "Rehab y yoga", min: 60 },
  { d: "Viernes", h: "18:00", n: "Salir a correr + finisher de core", s: "Correr y core", min: 60 },
  REST];
// Menú fijo, lunes (0) a domingo (6).
const DES = ["Avocado toast", "Licuado y tostada", "Huevo con Oaxaca", "Omelette espinaca", "Hotcakes de avena", "Huevo con crema", "Cereal con huevos"];
const CEN = ["Pasta con espinaca", "Espagueti boloñesa", "Arroz con pollo", "Pollo al horno", "Bruschettas", "Tacos de tilapia", "Pasta con brócoli"];
const HOR = ["20:50", "22:20", "22:20", "22:20", "20:30", "", ""];
const COL = ["Licuado de fresa", "Galletas y Nutella", "Granola en bolsa", "Licuado de fresa", "Galletas y Nutella", "Granola en bolsa", "Galletas y Nutella"];
const TABS = [["Lun", 1], ["Mar", 2], ["Mié", 3], ["Jue", 4], ["Vie", 5], ["Fin", 0]];
const NAME = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const tl = (s, font, weight, o = {}) => Text(String(s), { font, weight, lineLimit: 1, ...o });

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, today = dayOf(ctx.now, ctx.timeZone), wd = weekdayOf(today), i = (wd + 6) % 7, s = SES[wd];
    const small = f === "small", medium = f === "medium", xl = f === "extraLarge";
    const tw = (wd + 1) % 7, ti = (tw + 6) % 7, nx = SES[tw];
    const label = "Hoy · " + NAME[wd];
    const time = (size, o = {}) => t(s.h, size, "bold", { color: accent, accentable: true, minScale: 0.6, ...o });
    const dinner = k => (HOR[k] ? "Cena " + HOR[k] : "Cena");
    // Sello de la sesión: mancuerna con la duración al lado.
    const sello = Icon("barbell", { font: 40, style: "duotone", color: accent, fill: { light: "#C9D2FB", dark: "#3A52C4" }, label: "Ejercicio", frameAlign: "topTrailing" });
    const hero = HStack({ align: "top", maxWidth: "infinity" }, VStack({ align: "leading", spacing: 2, ...LEFT }, second(label, 15), time(48), t(s.s + " · " + s.min + " min", 15, "semibold", { color: gray })), sello);
    // Semana: seis fichas; la de hoy en durazno; el relleno vertical marca los minutos.
    const tabs = h => HStack({ spacing: 8, maxWidth: "infinity" }, TABS.map(([name, d]) => {
      const on = d === wd || (d === 0 && wd === 6), x = SES[d], fillH = Math.round(x.min / 70 * (h - 36));
      return ZStack({ align: "top", maxWidth: "infinity", height: h, background: on ? FILL : well, cornerRadius: 12 },
        VStack({ spacing: 6, padding: { top: 8 }, maxWidth: "infinity" }, t(name, 13, on ? "bold" : "regular", { color: on ? DEEP : gray }),
          ZStack({ align: "bottom", width: 8, height: h - 36 }, Capsule({ fill: on ? DEEP : TRACK, width: 8, height: Math.max(8, fillH) }))));
    }));
    const meal = (name, text, size, w) => HStack({ spacing: 12, maxWidth: "infinity", align: "center" }, second(name, 15, { width: w, frameAlign: "leading" }), t(text, size, "semibold", LEFT));
    const meals = (k, size, w, gap) => VStack({ align: "leading", spacing: gap, maxWidth: "infinity" }, meal("Desayuno", DES[k], size, w), meal(dinner(k), CEN[k], size, w), meal("Colación", COL[k], size, w));
    const bar = w => ZStack({ align: "leading", width: w, height: 10, label: s.min + " minutos" }, Capsule({ fill: TRACK, width: w, height: 10 }), Capsule({ fill: FILL, width: Math.max(10, w * s.min / 70), height: 10 }));
    if (small) return VStack({ ...root, align: "leading", spacing: 4 }, second("Hoy", 15), time(34), t(s.s, 17, "semibold", { lineLimit: 2, minScale: 0.8, ...LEFT }), Spacer({ minLength: 0 }), bar(122), second(s.min + " min", 15));
    if (medium) return HStack({ ...root, align: "center", spacing: 16 },
      VStack({ align: "leading", spacing: 4, width: 128 }, second("Hoy", 15), time(34), t(s.s, 15, "semibold", { minScale: 0.8 }), bar(124)),
      VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "leading" }, [["Desayuno", DES[i]], [dinner(i), CEN[i]], ["Colación", COL[i]]].map(([n, x]) => VStack({ align: "leading", spacing: 0, ...LEFT }, second(n, 13), t(x, 15, "semibold", LEFT)))));
    const nextBox = VStack({ align: "leading", spacing: 6, padding: 10, background: well, cornerRadius: "concentric", maxWidth: "infinity" },
      HStack({ spacing: 8, maxWidth: "infinity" }, second("Mañana · " + NAME[tw], 15, LEFT), t(nx.h === "Opcional" ? "Opcional" : nx.h, 15, "bold", { color: accent, fixedSize: true })),
      t(nx.s, 17, "semibold", LEFT), xl ? second(DES[ti] + " · " + CEN[ti], 15, LEFT) : null);
    const week = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, second("Esta semana", 15), TABS.map(([name, d]) => { const on = d === wd || (d === 0 && wd === 6), x = SES[d];
      return HStack({ spacing: 12, maxWidth: "infinity" }, t(name, 15, on ? "bold" : "regular", { width: 36, frameAlign: "leading", color: on ? accent : gray }), t(x.s, 15, on ? "bold" : "regular", { color: on ? accent : ink, ...LEFT }), second(d ? x.h : "Opcional", 15, { fixedSize: true })); }));
    if (xl) return VStack({ ...root, align: "leading", spacing: 16 }, hero, meals(i, 17, 100, 10), nextBox, week, Spacer({ minLength: 0 }));
    return VStack({ ...root, align: "leading", spacing: 10 }, hero, tabs(48), meals(i, 17, 100, 6), Spacer({ minLength: 0 }), nextBox);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = SES[weekdayOf(dayOf(ctx.now, ctx.timeZone))]; return VStack({ spacing: 0 }, Icon("barbell", { font: 17, label: "Ejercicio" }), tl(s.h === "Opcional" ? "Opc." : s.h, 15, "semibold", { minScale: 0.6 })); },
    rectangular: ctx => { const wd = weekdayOf(dayOf(ctx.now, ctx.timeZone)), s = SES[wd], i = (wd + 6) % 7;
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, tl(s.h + " · " + s.s, 15, "semibold", { minScale: 0.7 }), tl("Cena: " + CEN[i], 15, "regular", { color: "secondary", minScale: 0.7 }), tl(s.min + " min", 15, "regular", { color: "secondary" })); },
    inline: ctx => { const s = SES[weekdayOf(dayOf(ctx.now, ctx.timeZone))]; return Text(s.h + " " + s.s, { lineLimit: 1 }); },
  },
};
