# Para datos (José) · lo que falta para cerrar la Fase 7 (Brand) · 2026-12-28

**Medido contra `4854b98` el 2026-12-28**: el backend sólo calcula
`brand_spend_total`. En Snowflake, ese día, en sólo lectura con
`RL_BT_UA_TRANSFORM`: `SYNAPSE_METRIC_CATALOG` (65 filas, una de Brand) e
`INFORMATION_SCHEMA.COLUMNS` del esquema. El detalle está en
`docs/AUDITORIA-2026-12-28-guia-brand-de-datos.md`. Va por chat.

Hola José, gracias por la guía del 23. La usamos como referencia, pero
**para cerrar la pestaña Brand trabajamos con lo que acordamos el 16 y el
17**. La guía cambia varios de esos puntos (abajo, en §4). Si alguno de esos
cambios es una decisión nueva, avisanos cuál y lo ajustamos. Si no nos
dicen nada, seguimos con lo acordado.

**Hoy la pestaña está parada en un solo paso: la carga.** Con la carga
hecha, le pedimos las consultas al backend el mismo día. Sin carga, el
backend no puede empezar.

## 1 · Cargar 22 filas en `SYNAPSE_METRIC_CATALOG`

Hoy el catálogo tiene 65 filas, y `brand_spend_total` es la única de Brand.
Faltan estas 22, con las claves escritas **exactamente así**. Al lado va la
cifra de octubre con la que las vamos a verificar:

| # | `METRIC_KEY` | Octubre |
|---|---|---|
| 1 | `brand_share_spend_platforms` | 73,8 % |
| 2 | `brand_share_spend_total` | 70,2 % |
| 3 | `brand_assisted_revenue_30d` | 177 954,30 USD |
| 4 | `brand_influence_rate` | 27,15 % (sobre `ORDERS_TOTAL` del sitio) |
| 5 | `brand_assisted_orders_7d` | 817 |
| 6 | `brand_assisted_orders_30d` | 1 477 |
| 7 | `brand_assisted_orders_90d` | 1 740 |
| 8 | `brand_impressions` | 336 310 888 |
| 9 | `brand_cpm` | 0,9957 USD |
| 10 | `brand_ctr` | 0,6577 % |
| 11 | `brand_cost_per_visit` | 0,2845 USD |
| 12 | `brand_pacing_pct` | 83,92 % (agregado del mes) |
| 13 | `brand_funnel_journey` | 6 823 → 1 187 → 416 (desde el carrito) |
| 14 | `brand_lift_ad_recall` | 17,9 pp (estudio de mayo 2026) |
| 15 | `brand_lift_favorability` | 11,2 pp |
| 16 | `brand_lift_purchase_intent` | 16,0 pp |
| 17 | `revenue_brand` | 31 989 USD |
| 18 | `orders_brand` | 416 |
| 19 | `visits_brand` | 614 225 |
| 20 | `mer_brand` | 0,20x |
| 21 | `cvr_brand` | 0,0677 % |
| 22 | `pacing_fy_annual` | 95,6 % (familia `media`) |

Cada fila con `NAME`, `FAMILY` (una de `media`, `demand`, `customer` o
`inventory`), `SHAPE`, `UNIT`, `BASE`, `MEASUREMENT_WINDOW`,
`SEMANTIC_DIRECTION` (uno de los tres textos que ya usa el catálogo) y
`MIN_GRAIN`. Las que se abren por algo llevan además `DIMENSIONS`: de la 8 a la 11
por plataforma, la 12 por campaña, y de la 14 a la 16 contra sus dos
benchmarks.

El embudo va con `NAME = 'Embudo de Conversión de Entrada Brand'` y
`SHAPE = 'flow'`.

## 2 · Tres columnas nuevas

| Columna | En qué vista | Valor |
|---|---|---|
| `BRAND_TARGET_SHARE_ANNUAL_PCT` | `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` (la mensual) | `64.4`, escala 0–100. Es la meta de `brand_share_spend_total` |
| `PACING_ADJUSTED_PCT` | `GLD_BRAND_BUDGET`, una por campaña | Gasto / (presupuesto neto × días transcurridos / días totales) × 100 |
| `PACING_STATUS` | `GLD_BRAND_BUDGET`, una por campaña | `ON_TRACK` (90–110), `UNDER_SPENT` (< 90) u `OVER_SPENT` (> 110) |

**Una pregunta sobre el pacing ajustado:** una campaña que cruza el fin de
mes, como FW26WARMUP (29 oct – 17 nov), ¿con qué gasto entra en octubre?
Hoy la vista repite el gasto de toda la campaña en cada mes, así que en
octubre traería también lo gastado en noviembre. ¿El ajustado de octubre
usa sólo el gasto hasta el 31?

## 3 · Sacar dos filas

`pacing_annual_30m` y `target_pacing_2030` siguen en el catálogo. Dijeron
el 17 que salían. Cuando salgan, el backend retira su consulta.

## 4 · Lo que la guía cambia, y seguimos con lo acordado

| Tema | La guía del 23 | Lo acordado, con lo que seguimos |
|---|---|---|
| Share | Una clave, `brand_share_spend` | Dos: filas 1 y 2 |
| Embudo | `brand_funnel`, desde las visitas | `brand_funnel_journey`, desde el carrito |
| Influencia | 32,2 % (sobre las órdenes de la vista) | 27,15 % (sobre las órdenes del sitio) |
| Influenciadas | Clave aparte, «validar si es igual a 90d» | Son `brand_assisted_orders_90d`. No va clave aparte |
| Pacing | Sin ajustar, contra 100 % | Ajustado, con estado (§2) |
| Umbrales | «Por definir» | Influencia: bien desde 25, mal bajo 15. Pacing: 90–110 |
| Meta de 64,4 % | Línea sobre una barra apilada | «% DE LA META» de `brand_share_spend_total` |

Las claves nuevas de la guía (cohortes, video, CPC, frecuencia, alcance,
MMM por plataforma…) y el selector de año fiscal **no entran en esta
fase**. Las tomamos de a una cuando la pestaña esté publicada.

## 5 · Lo que les pedimos

1. Que nos digan si están de acuerdo con §4 o qué cambia.
2. Que carguen §1, §2 y §3, y nos avisen cuando terminen. Medimos ese mismo
   día contra las cifras de la tabla.
3. Que nos digan una fecha estimada para la carga.

Gracias.
