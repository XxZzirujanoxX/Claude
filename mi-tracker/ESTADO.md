# Estado del rediseño (Artifact 301eb02a-ba87-4f25-8c04-e251f02bb6d9)
Fuente real = el Artifact (este repo NO lo actualiza). Se publica con `publish_files` desde esta carpeta. Respaldo original: `../respaldos/mi-tracker-2.0_v1797547440/`.
Versión publicada: 1797560824-ac52.

## Dirección actual (2.ª ronda)
Evolución del original: Nunito, colores vivos por área, tarjetas con relieve, banners por área, botones que se hunden. Liquid Glass SOLO en lo flotante: barra inferior, selector de módulos (#subnav), barra superior compacta (#barra), aviso con Deshacer y hoja inferior. Sin mascota ni ilustraciones nuevas.
- `css/sistema.css` = CSS original + `identidad.css` original + bloque "Navegación nueva y Liquid Glass" al final (tokens --gl-*).
- `js/identidad.js`: NOMBRE (Trakiti, único lugar), logo, íconos de navegación.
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

## 3.1
- Dinero: navegación por meses (selector mes/año, presupuesto congelado por mes, mes sin presupuesto = solo movimientos), comparación con mes anterior, categoría → movimientos, filtros combinables con el mes.
- Temporizador (Cuerpo): modo enfoque, anillo continuo por cuadro, pausa exacta, catch-up de fases, Salir en dos pasos, contador de ejercicio, estado de pantalla encendida. Rutinas y datos sin cambios.
- Tareas: editar/reprogramar/borrar (manuales). Sueño y Hábitos: periodos anteriores. Libros/Tareas: resumen de evolución.
- Pendiente: historial de ejercicio (requiere guardar sesiones), IBKR sin cambios.

## 3.2
- Indicador de guardado (Guardando/Guardado/Pendiente/Sin conexión/Error), solo confirma tras escritura real.
- Atajos: 1-4 navegan, n captura rápida, Esc cierra; ignoran campos. FAB oculto con teclado.
- Hoy: accesos + Tarea / + Gasto, "✓ completos".
- Tareas: calendario semana/mes, filtro por materia, carga de 7 días (edición solo manuales).
- Libros: progreso y leídos por año. Hábitos: mapa anual. Sueño: calendario mensual y comparación semanal.
- Dinero: variación % y categorías, resumen anual, totales exactos. Cuerpo: interruptor de vibración.
- IBKR/widgets/hoja/claves: sin cambios. Pendiente (otra etapa): días de gracia de rachas, historial de ejercicio.
- Pruebas: simuladas (emulador, base demo). Sin pruebas reales de Sheets/iOS.

## 3.2 cierre
- Cuerpo: del Menú se abre la receta de cada platillo; cada receta dice en qué días está en tu menú. Súper/tienda/restablecer auditados sin cambios.
- IBKR: auditado con servidor simulado (lectura, ficha, planes, confirmación, borradores, duplicados, errores). Sin cambios de código.
- Brightspace: fusión idempotente y sin duplicados (simulado).
- Se eliminó la investigación semanal de la app (lectura de `research/latest`, lista investigada y revisiones). Los planes de Estrategia usan solo instrumentos que Claude encuentra en IBKR.
- Se quitaron también los complementos (tope máximo %, cripto/opciones a mano). Los ajustes ya guardados con esa clave no se tocan.
- Estrategia: el prompt sigue un método de gestor (diagnóstico, núcleo/satélite, sin solapamientos, costos, verificación). Código revisa fondos gemelos, comisión alta y concentración >50% en un ETF, y muestra cómo quedaría la mezcla. Sin cambios en los cálculos de montos ni en las comprobaciones que bloquean.
- Libros: se quitó el serif; usa Nunito como el resto. Cuenta (IBKR): al pasar el puntero, tocar o usar flechas sobre la gráfica se ve fecha, % tuyo, % S&P 500 y valor.
- IBKR: las lecturas salen de 3 en 3 y se reintentan hasta 2 veces si el fallo es pasajero; los avisos muestran el motivo. Las escrituras (borradores) nunca se reintentan.
