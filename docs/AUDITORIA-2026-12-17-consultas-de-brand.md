# F7.2 · las consultas de Brand, medidas · 2026-12-17

Snowflake, sólo lectura con `RL_BT_UA_TRANSFORM` vía Cortex, sólo agregados.
Las columnas se leyeron con `INFORMATION_SCHEMA` antes de escribir cada
consulta. Todas las tablas viven en `DB_BT_UA.BT_UA_MART_ANALYTICS`. **Sin
enviar**: el pedido al backend se escribe recién con las filas cargadas en el
catálogo, que el 2026-12-17 seguía en 65.

Convención: `:desde` y `:hasta` = primer día del mes y primer día del
siguiente (molde `periodScalar`). Los cocientes dividen sumas del mes; ninguno
promedia días.

**En corto: 21 de 21 se calculan; 8 reproducen una cifra ya medida y 13 son
nuevas; 4 llevan una nota que hay que resolver con datos antes de pedirlas.**

| # | Clave | Octubre | Noviembre | Estado |
|---|---|---|---|---|
| 1 | `brand_share_spend_platforms` | 73,8 | 35,5 | ✓ reproduce |
| 2 | `brand_share_spend_total` | 70,2 | 31,98 | ✓ reproduce |
| 3 | `brand_assisted_revenue_30d` | 177 954,30 | 130 288,62 | nueva |
| 4 | `brand_influence_rate` | 32,17 (o 27,15) | 23,20 (o 18,89) | ⚠️ denominador ambiguo |
| 5 | `brand_assisted_orders_7d` | 817 | 349 | nueva |
| 6 | `brand_assisted_orders_30d` | 1 477 | 1 159 | ✓ reproduce oct |
| 7 | `brand_assisted_orders_90d` | 1 740 | 3 309 | ✓ reproduce |
| 8 | `brand_impressions` | 336 310 888 | 96 393 584 | nueva |
| 9 | `brand_cpm` | 0,9957 | 0,6733 | ⚠️ costo ≠ inversión Brand |
| 10 | `brand_ctr` | 0,6577 | 1,9173 | nueva |
| 11 | `brand_cost_per_visit` | 1,1023 | 0,1982 | ⚠️ visitas sólo en algunas fuentes |
| 12 | `brand_pacing_pct` | por campaña; agregado 83,92 | por campaña; agregado 78,51 | ⚠️ semáforo y agregado sin definir |
| 13 | `brand_funnel_journey` | 614 802 → 6 823 → 1 187 → 416 | 373 414 → 4 270 → 444 → 156 | ✓ reproduce |
| 14 | `brand_lift_ad_recall` | 17,9 pp (estudio 2026-05) | 17,9 pp (estudio 2026-05) | nueva |
| 15 | `brand_lift_favorability` | 11,2 pp | 11,2 pp | nueva |
| 16 | `brand_lift_purchase_intent` | 16,0 pp | 16,0 pp | nueva |
| 17 | `revenue_brand` | 31 989 | 15 515 | nueva |
| 18 | `orders_brand` | 416 | 155 | ✓ reproduce |
| 19 | `visits_brand` | 614 225 | 373 246 | ✓ reproduce oct |
| 20 | `mer_brand` | 0,20 | 0,18 | nueva |
| 21 | `cvr_brand` | 0,0677 % | 0,0415 % | nueva |

---

## 1 · `brand_share_spend_platforms`

```sql
SELECT BRAND_SHARE_PCT
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS
 WHERE MES = :desde;
```
Octubre 73,8 · noviembre 35,5. La BASE de datos
(`SPEND_BRAND / (SPEND_BRAND + GROSS_SPEND)`) cuadra con las columnas de la
misma vista: `SPEND_PERFORMANCE` es 55 936 en octubre (= `GROSS_SPEND`) y
153 922 en noviembre; 157 468,98 / 213 404,98 = 73,79 % y
84 666,87 / 238 588,87 = 35,49 %.

## 2 · `brand_share_spend_total`

```sql
SELECT ROUND(SUM(COST_BRAND_CONSOLIDADO) * 100
       / NULLIF(SUM(COST_BRAND_CONSOLIDADO) + SUM(COST_PERFORMANCE_CONSOLIDADO), 0), 2)
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_ECOMM_METRICS_DAILY
 WHERE DATE >= :desde AND DATE < :hasta;
```
Octubre 70,2 · noviembre 31,98. Inversión Brand de octubre 157 468,98, la
misma que `SPEND_BRAND`.

## 3 · `brand_assisted_revenue_30d`

```sql
SELECT ROUND(SUM(IFF(IS_BRAND_ASSISTED_30D = 1, INGRESOS_USD, 0)), 2)
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.VW_PBI_BRAND_ATTRIBUTION_JOURNEY
 WHERE EVENT_DATE >= :desde AND EVENT_DATE < :hasta;
```
Octubre 177 954,30 · noviembre 130 288,62. La dimensión `estrategia` de la
fila es `CONVERSION_STRATEGY`; `plataforma`, `CONVERSION_PLATFORM`.

## 4 · `brand_influence_rate` ⚠️

```sql
SELECT ROUND(SUM(IFF(IS_BRAND_INFLUENCED_CONVERSION = 1, ORDENES_VENDIDAS, 0)) * 100
       / NULLIF(SUM(ORDENES_VENDIDAS), 0), 2)
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.VW_PBI_BRAND_ATTRIBUTION_JOURNEY
 WHERE EVENT_DATE >= :desde AND EVENT_DATE < :hasta;
```
Octubre 32,17 · noviembre 23,20.

**El denominador no está claro.** La BASE dice «porcentaje de órdenes
totales del sitio», y la vista de atribución no trae todas las órdenes del
sitio:

| Mes | Influenciadas | Órdenes de la vista | Órdenes del sitio (`ORDERS_TOTAL`, diaria) | Sobre la vista | Sobre el sitio |
|---|---|---|---|---|---|
| Oct | 1 740 | 5 408 | 6 410 | 32,17 % | 27,15 % |
| Nov | 3 309 | 14 264 | 17 520 | 23,20 % | 18,89 % |

Con los umbrales de datos (≥ 25 bien, < 15 mal) octubre queda en verde con
las dos, y noviembre en la zona intermedia con las dos, pero son cifras
distintas en pantalla. Hay que preguntar cuál.

## 5–7 · `brand_assisted_orders_7d`, `_30d`, `_90d`

```sql
SELECT SUM(IFF(IS_BRAND_ASSISTED_7D  = 1, ORDENES_VENDIDAS, 0)) AS A7,
       SUM(IFF(IS_BRAND_ASSISTED_30D = 1, ORDENES_VENDIDAS, 0)) AS A30,
       SUM(IFF(IS_BRAND_ASSISTED_90D = 1, ORDENES_VENDIDAS, 0)) AS A90
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.VW_PBI_BRAND_ATTRIBUTION_JOURNEY
 WHERE EVENT_DATE >= :desde AND EVENT_DATE < :hasta;
```
| | 7 d | 30 d | 90 d |
|---|---|---|---|
| Oct | 817 | 1 477 | 1 740 |
| Nov | 349 | 1 159 | 3 309 |

Anidadas (7 ≤ 30 ≤ 90); no se suman. 90 d = `IS_BRAND_INFLUENCED_CONVERSION`
en los dos meses, como dijo datos. Se suman `ORDENES_VENDIDAS`, no filas: las
filas con bandera son menos (1 430 a 30 d en octubre) porque una fila puede
tener más de una orden.

## 8–11 · medios de `FCT_BRAND_DETALLE`

```sql
SELECT SUM(IMPRESSIONS)                                          AS brand_impressions,
       ROUND(SUM(COST_USD) * 1000 / NULLIF(SUM(IMPRESSIONS), 0), 4) AS brand_cpm,
       ROUND(SUM(CLICKS) * 100 / NULLIF(SUM(IMPRESSIONS), 0), 4)    AS brand_ctr,
       ROUND(SUM(COST_USD) / NULLIF(SUM(VISITAS), 0), 4)            AS brand_cost_per_visit
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.FCT_BRAND_DETALLE
 WHERE DATE >= :desde AND DATE < :hasta;
-- por plataforma: lo mismo con GROUP BY FUENTE
```
| | Impresiones | Costo | Clics | Visitas | CPM | CTR % | Costo/visita |
|---|---|---|---|---|---|---|---|
| Oct | 336 310 888 | 334 876,82 | 2 211 848 | 303 808 | 0,9957 | 0,6577 | 1,1023 |
| Nov | 96 393 584 | 64 905,58 | 1 848 122 | 327 406 | 0,6733 | 1,9173 | 0,1982 |

Se recalculan desde sumas; las columnas `CPM`, `CTR` y `COST_PER_VISIT` de
la tabla son por fila y no se promedian.

**⚠️ El costo de `FCT_BRAND_DETALLE` no es la inversión Brand.** Octubre
334 876,82 contra 157 468,98 de `SPEND_BRAND` / `COST_BRAND_CONSOLIDADO`
(2,1 veces); noviembre 64 905,58 contra 84 666,87 (menos). El CPM y el costo
por visita se calculan sobre un costo que no es el del share en la misma
pestaña. Hay que preguntar qué costo cuenta esta tabla.

**⚠️ Las visitas sólo existen en algunas fuentes.** Por fuente, el costo por
visita sale `NULL` en MGID, TapTap, Daily Motion, Grid Media, Logan, RTB
House, TikTok y DV360 (sin visitas), y 2 739,83 en GCM-Other. El total
divide el costo de todas las fuentes por las visitas de unas pocas, así que
el costo por visita del mes está inflado. O se calcula sólo sobre fuentes con
visitas, o se pregunta.

**Fuentes duplicadas por nombre**: `Daily Motion` y `Dailymotion` aparecen
como dos plataformas. Y hay decenas con 0 impresiones o costo: la tabla por
plataforma va con un piso.

## 12 · `brand_pacing_pct` ⚠️

```sql
SELECT CAMPAIGN_ID, CAMPAIGN_NAME, ROUND(PCT_SPENT * 100, 2) AS PACING_PCT
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_BRAND_BUDGET
 WHERE MONTH = :desde;
```
| Mes | Campaña | Pacing % |
|---|---|---|
| Oct | FW26DOTD | 82,93 |
| Oct | FW26WARMUP | 89,69 |
| Oct | FW26WLF | 82,06 |
| Nov | FW26CHATGPT | 100 |
| Nov | FW26FLAGFOOTBALL | 8 |
| Nov | FW26GIRLY | 118,21 |
| Nov | FW26SLOWMOVERS | 96,28 |
| Nov | FW26WARMUP | 89,69 |

`PCT_SPENT × 100 = ACTUAL_MEDIA_SPEND / BUDGET_NET × 100` en las ocho filas.
**Es una fila por campaña**, así que va en tabla, no como un número. Si se
quiere un escalar del mes, cociente de sumas:
`SUM(ACTUAL_MEDIA_SPEND) * 100 / SUM(BUDGET_NET)` = 83,92 en octubre y 78,51
en noviembre; nadie lo definió. El semáforo sigue esperando la respuesta de
datos (pacing ajustado o sin semáforo).

## 13 · `brand_funnel_journey`

```sql
SELECT SUM(VISITAS) AS visitas, SUM(ADICIONES_AL_CARRITO) AS agregados,
       SUM(INICIOS_DE_PAGOS) AS inicios_de_pago, SUM(ORDENES_VENDIDAS) AS ordenes
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING
 WHERE SCOPE_STRATEGY = 'BRAND' AND DATE >= :desde AND DATE < :hasta;
```
Octubre 614 802 → 6 823 → 1 187 → 416 · noviembre 373 414 → 4 270 → 444 →
156. En forma `flow`: cuatro etapas en cadena, la primera con `from_v` (sin
entrantes, B7.3).

## 14–16 · Brand Lift

```sql
SELECT REPORT_MONTH, FISCAL_QUARTER,
       AD_RECALL_LIFT_PP, AD_RECALL_BENCHMARK_LATAM, AD_RECALL_BENCHMARK_RETAIL,
       FAVORABILITY_LIFT_PP, FAVORABILITY_BENCHMARK_LATAM, FAVORABILITY_BENCHMARK_RETAIL,
       PURCHASE_INTENT_LIFT_PP, PURCHASE_INTENT_BENCHMARK_LATAM, PURCHASE_INTENT_BENCHMARK_RETAIL
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.FB_BRAND_LIFT
 WHERE REPORT_MONTH = (SELECT MAX(REPORT_MONTH)
                         FROM DB_BT_UA.BT_UA_MART_ANALYTICS.FB_BRAND_LIFT
                        WHERE REPORT_MONTH < :hasta);
```
Para octubre y noviembre devuelve el estudio de 2026-05 (Q1-FY27), una fila:

| | Lift pp | Benchmark LATAM | Benchmark retail |
|---|---|---|---|
| Ad recall | 17,9 | 5,6 | 9,3 |
| Favorabilidad | 11,2 | 1,8 | 6,2 |
| Intención de compra | 16,0 | 1,6 | 4,7 |

El `REPORT_MONTH` del estudio tiene que viajar con la cifra: es la fecha que
muestra la tarjeta.

## 17–21 · last-touch de `GLD_ECOMM_METRICS_DAILY`

```sql
SELECT ROUND(SUM(REV_BRAND), 2)                                       AS revenue_brand,
       SUM(ORDERS_BRAND)                                              AS orders_brand,
       SUM(VISITS_BRAND)                                              AS visits_brand,
       ROUND(SUM(REV_BRAND) / NULLIF(SUM(COST_BRAND_CONSOLIDADO), 0), 2) AS mer_brand,
       ROUND(SUM(ORDERS_BRAND) * 100 / NULLIF(SUM(VISITS_BRAND), 0), 4)  AS cvr_brand
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_ECOMM_METRICS_DAILY
 WHERE DATE >= :desde AND DATE < :hasta;
```
| | Venta | Órdenes | Visitas | MER | CVR % |
|---|---|---|---|---|---|
| Oct | 31 989 | 416 | 614 225 | 0,20 | 0,0677 |
| Nov | 15 515 | 155 | 373 246 | 0,18 | 0,0415 |

Las columnas diarias `MER_BRAND` y `CVR_BRAND` no se promedian: se recalculan
desde las sumas. El MER divide por `COST_BRAND_CONSOLIDADO`, la inversión de
la BASE («Facturación directa Brand dividida por Inversión en Brand»).

---

## Fuera de alcance, anotado

`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` tiene **`PACING_FY_ANNUAL_PCT`**
(octubre 95,6, noviembre 94,6). Es la columna de la clave `pacing_fy_annual`
que datos nombró vigente y no está en el catálogo. También tiene
`PACING_ANNUAL_30M_PCT`, la de la meta que retiran.
