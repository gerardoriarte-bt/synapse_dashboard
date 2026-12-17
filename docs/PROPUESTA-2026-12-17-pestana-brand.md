# La pestaña Brand de UA MX: el dibujo contra el dato · 2026-12-17

**Decidida el 2026-12-17 (humano)**: las cinco filas de §2 son el alcance (D7.3), y el embudo empieza en el carrito (D7.4, §3). Las cuatro aclaraciones de §4 se le piden a datos en `MENSAJE-2026-12-17-datos-cuatro-claves-de-brand.md`, enviado el 2026-12-17.

**Para decidir P7.1** (el alcance de la pestaña). Compara las dos propuestas
que hay y arma una tercera con lo que existe de las dos.

| | Qué es | Paneles |
|---|---|---|
| **El dibujo** | `Consola · C1 · Brand Momentum` del `.pen`, pregunta «¿La marca está creciendo?» | 4 |
| **El inventario de datos** | §8 de `RESPUESTA-2026-12-16-datos-metricas-brand-ua-mx.md`, con las filas de `RESPUESTA-2026-12-16-datos-antes-de-cargar-brand.md` | 9 bloques, 21 claves |

**El dibujo se leyó el 2026-12-17** (`design/Synapse_v2.pen`, frame y nota).
Hasta hoy la Fase 7 no lo citaba: lo registra `plan-de-trabajo.md` como «la
misma `Console`: la pestaña la manda el layout».

## §1 · Los cuatro paneles del dibujo, contra las claves de datos

| Panel del dibujo | Qué muestra | Clave de datos | Estado |
|---|---|---|---|
| **13 · Brand Score** (560 × 368) | Compuesto 0–100 por trimestre: impresiones contra el año anterior (peso 25 %), alcance contra el año anterior (35 %), CTR ponderado (40 %) | Ninguna | **Sin dato.** Nadie lo calcula ni lo propone, y los pesos son del dibujo |
| **14 · Venta de marca** (272 × 368) | Venta last-touch del mes, «sobre venta total» con objetivo 18 %, contra mes y año anterior, ROAS de marca | `revenue_brand`, `mer_brand` | **Hay dato** para la cifra y el ROAS (MER). El porcentaje sobre la venta total existe como columna (`BRAND_SHARE_REV_PCT` de la diaria) pero no como clave. **El objetivo de 18 % no existe** |
| **15 · Exposición** (272 × 368) | Impresiones del mes, avance al objetivo, alcance único, frecuencia, CPM | `brand_impressions`, `brand_cpm` | **Hay dato** para impresiones y CPM. Alcance y frecuencia no son claves (el alcance no se suma). **El objetivo no existe** |
| **16 · Campañas de marca** (752 × 368) | Tabla por campaña: inversión, impresiones, alcance, CTR y lift de marca, contra el mismo mes de 2025 | `brand_impressions`, `brand_cpm`, `brand_ctr` con `campana` en `DIMENSIONS` | **En parte.** La tabla por campaña sale de `FCT_BRAND_DETALLE`. **El lift por campaña no existe**: `FB_BRAND_LIFT` es por estudio, no por campaña |

**Lo que el dibujo no tiene y datos sí:** las dos mediciones del share
(D7.1), la atribución asistida (ventanas de 7, 30 y 90 días, tasa de
influencia), el embudo (D7.2), el pacing por campaña y el Brand Lift como
estudio.

## §2 · La propuesta: el dato de datos, con la forma del dibujo

Se arma con lo que tiene clave, y lo que el dibujo pide sin dato queda
afuera, escrito acá. Cinco filas, de lo más agregado a lo más detallado:

| Fila | Paneles | Claves |
|---|---|---|
| 1 · El peso de Brand | Cuatro KPI: share sobre plataformas, share consolidado, tasa de influencia (con semáforo 25 / 15), ingresos asistidos a 30 días | `brand_share_spend_platforms`, `brand_share_spend_total`, `brand_influence_rate`, `brand_assisted_revenue_30d` |
| 2 · El embudo | El embudo Brand desde el carrito (8 columnas) y, al lado, las visitas Brand y la conversión last-touch | `brand_funnel_journey`, `visits_brand`, `cvr_brand` |
| 3 · Asistida y medios | Barras de órdenes asistidas por ventana; tabla de medios por plataforma (impresiones, CPM, CTR, costo por visita) | `brand_assisted_orders_7d` / `_30d` / `_90d`; las cuatro de `FCT_BRAND_DETALLE` |
| 4 · Venta de marca | Tres KPI last-touch: venta, órdenes y MER. Es el panel 14 del dibujo, sin objetivo | `revenue_brand`, `orders_brand`, `mer_brand` |
| 5 · Presupuesto y estudio | Tabla de pacing por campaña, sin semáforo hasta que datos conteste; KPI de Brand Lift con la fecha del estudio | `brand_pacing_pct`; `brand_lift_ad_recall` |

**Lo que queda afuera, con su razón:**

- **El Brand Score.** No tiene dato ni definición fuera del dibujo. Si
  producto lo quiere, es una clave nueva que datos tiene que construir.
- **Los objetivos** de la venta de marca (18 %) y de la exposición. No hay
  columna. Es la misma pregunta abierta que la meta de 64,4 %.
- **El lift por campaña** de la tabla 16. El estudio no se corta por campaña.
- **La comparación contra 2025 por campaña.** En `GLD_BRAND_BUDGET` el id
  de la campaña lleva la temporada (`FW26DOTD`, `FW26WLF`), así que «la misma
  campaña del año anterior» no es un cruce que exista hoy. Si producto la
  quiere, datos tiene que decir cómo se emparejan.

**`brand_assisted_orders_90d` como tarjeta, los otros dos lifts y la
dispersión (P7.2)** quedan fuera de esta primera versión para no repetir
cifras: las 90 días están en las barras.

## §3 · Lo que se vio al abrirla: el embudo se cae 99 % en el primer paso

Con las cifras de octubre (614 802 → 6 823 → 1 187 → 416), agregar al carrito
es el 1,11 % de las visitas. El embudo dibuja el ancho proporcional a la
primera etapa, como el dibujo del `.pen`, así que se ve **un triángulo y tres
líneas**: las cifras de la derecha (1,11 %, 0,19 %, 0,07 %, y las caídas de
99, 83 y 65 %) son correctas, pero la forma no deja ver nada debajo de la
primera etapa.

No es un defecto del gráfico: el tráfico Brand es de alcance, y casi nadie
que entra por una campaña de marca compra en esa sesión. Pero un panel de
ancho completo que muestra eso es poco panel. Tres salidas, para decidir:

1. **Dejarlo así.** Es honesto, y la caída del 99 % es justamente el mensaje.
2. **Empezar el embudo en el carrito** (6 823 → 1 187 → 416) y llevar las
   visitas a una tarjeta aparte. Se ve la forma, y es la conversión dentro de
   la intención de compra.
3. **Ancho contra la etapa anterior** en vez de contra la primera. Se ve cada
   paso, pero deja de leerse como un embudo: es otro gráfico.

La recomendación es la **2**: no cambia el gráfico, y la tarjeta de visitas
ya está en la propuesta como `visits_brand`.

## §4 · Cuatro claves que hay que aclarar con datos antes de pedirlas

Las consultas de las 21 claves están medidas en
`docs/AUDITORIA-2026-12-17-consultas-de-brand.md`: se calculan todas, y ocho
reproducen cifras que ya teníamos. Cuatro llevan una nota:

| Clave | Qué no está claro | Octubre |
|---|---|---|
| `brand_influence_rate` | El denominador: la BASE dice órdenes del sitio, y la vista de atribución no las trae todas | 27,15 % sobre el sitio, 32,17 % sobre la vista |
| `brand_cpm` | El costo de `FCT_BRAND_DETALLE` no es la inversión Brand del share | 334 877 contra 157 469 |
| `brand_cost_per_visit` | Sólo algunas fuentes traen visitas, así que el total queda inflado; y `Daily Motion` y `Dailymotion` son dos fuentes | 1,10 |
| `brand_pacing_pct` | Es por campaña; una cifra del mes no está definida, y el semáforo espera a datos | 83,92 si se dividen sumas |

**Y una que contesta sola una pregunta abierta:** la vista mensual ya tiene
`PACING_FY_ANNUAL_PCT` (octubre 95,6, noviembre 94,6). Es la columna de
`pacing_fy_annual`, la clave que datos dejó vigente, y no tiene fila en el
catálogo.

La pestaña del modo de prueba usa 27,15 % para la influencia, que es lo que
dice la BASE.

## §5 · Lo que se vio además

- **La unidad `pp` no se muestra**: el lift sale «17.9» sin «pp». Pasa lo
  mismo con `órdenes`. Se resuelve en F7.4, antes de publicar.
- **El selector del modo de prueba dice septiembre**: las cifras son de
  octubre. Es del modo de prueba, no de la pestaña.

## §6 · Cómo se mira

`npm run dev:mock`, pestaña «Brand», con las cifras de octubre de 2026
medidas en Snowflake. Es una composición para decidir, no una pantalla
construida: el layout real se arma en el editor de QA (F7.4) cuando el
backend calcule las claves.
