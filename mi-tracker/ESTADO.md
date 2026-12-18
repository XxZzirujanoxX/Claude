# Estado del rediseño (Artifact 301eb02a-ba87-4f25-8c04-e251f02bb6d9)
Fuente real = el Artifact (este repo NO lo actualiza). Se publica con `publish_files` desde esta carpeta; respaldo original en `../respaldos/mi-tracker-2.0_v1797547440/`.
Versión publicada: 1797560328-27d7 (base 1797547440-162f).

## Hecho
- `css/sistema.css`: tokens (color OKLCH con light-dark(), escala 13/15/17/20/28/40/56, espacio x4, radios, sombras, curvas 120/220/320 ms), componentes y vistas. Colores por área generados con AA calculado (≥4.6:1).
- `css/ibkr.css`: reglas originales de IBKR (se sobreescriben en sistema.css; debe cargar antes).
- `js/identidad.js`: nombre (`NOMBRE`, único lugar), logo, íconos, mascota (4 estados).
- Navegación 4 destinos: Hoy / Organización (Tareas, Libros) / Bienestar (Hábitos, Sueño, Cuerpo) / Finanzas (Dinero, IBKR). Rutas internas sin cambio (`MT.ir('sueno')`...). Barra flotante en celular, lateral desde 1024 px, View Transitions, encabezado que se encoge.
- Hoy rehecho (saludo, anillo del día, mascota, bento). Sueño siempre oscuro. Portadas de libros, barra de tope verde/ámbar/rojo.
- Datos, Sheet, claves de guardado y lógica: sin tocar.

## Pendiente / límites
- Widgets (5): sin tocar, siguiente fase.
- No verificado: persistencia real en la Sheet (el emulador no tiene el conector; el error "No se pudo guardar" y la reversión sí funcionan).
- No hechos (no pedidos en el brief final): atajos de teclado, deslizar filas, jalar para refrescar, modo enfoque del temporizador, pestaña "Sistema".
- Prueba: /tmp scratch `look.js` (Playwright + emulador) con datos sembrados en `mt-simple-v1`.
