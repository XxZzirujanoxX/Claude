# Estado del rediseño (Artifact 301eb02a-ba87-4f25-8c04-e251f02bb6d9)
Fuente real = el Artifact (este repo NO lo actualiza). Se publica con `publish_files` desde esta carpeta. Respaldo original: `../respaldos/mi-tracker-2.0_v1797547440/`.
Versión publicada: 1797560824-ac52.

## Dirección actual (2.ª ronda)
Evolución del original: Nunito, colores vivos por área, tarjetas con relieve, banners por área, botones que se hunden. Liquid Glass SOLO en lo flotante: barra inferior, selector de módulos (#subnav), barra superior compacta (#barra), aviso con Deshacer y hoja inferior. Sin mascota ni ilustraciones nuevas.
- `css/sistema.css` = CSS original + `identidad.css` original + bloque "Navegación nueva y Liquid Glass" al final (tokens --gl-*).
- `js/identidad.js`: NOMBRE (Tavia, único lugar), logo, íconos de navegación.
- Navegación: Hoy / Organización (Tareas, Libros) / Bienestar (Hábitos, Sueño, Cuerpo) / Finanzas (Dinero, IBKR). Rutas internas sin cambio. Barra lateral sólida desde 1024 px.
- Cambios de JS en index.html: módulo de navegación, MT.ir con View Transitions, barra del tope en ámbar. Cuerpo e IBKR: idénticos al original.
- Datos, Sheet, claves y lógica: sin tocar.

## Límites
- Widgets: sin tocar. Persistencia real en la Sheet no verificable en el emulador.

## 3.0 (versión 1797564229-260b)
- Movimiento: tokens `--mv-*`, botones con rebote, nav y subnav persistentes (transiciones reales), barras que parten del valor anterior, hábito que se llena, tarea que sale.
- Dinero: historial con filtros (fecha, categorías, tipo, orden), total del filtro aparte del presupuesto, "Gasto por mes" (≥2 meses con datos).
- Captura rápida (+) y Revisión semanal (📅 en Hoy). Sin cambios en hoja, claves, IBKR ni widgets.
- Pendiente: historial de actividad física (requiere guardar sesiones: función nueva, sin autorización).
