# Datos entrega el inventario de métricas Brand de UA MX · 2026-12-16

**Registrado tal como llegó** (`METRICAS_BRAND_UA_MX_PARA_FRONTEND_2026-12-16 (1).md`). No contesta un pedido: es una propuesta nueva. **Medida** en §7 de `docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`: las cifras se reproducen; sólo `brand_spend_total` tiene fila en el catálogo.

---

# Métricas Brand · UA MX · Inventario para Synapse Frontend · 2026-12-16

**Ambiente:** `DB_BT_UA.BT_UA_MART_ANALYTICS`
**Medido:** 2026-12-16, solo lectura, contra `SYNAPSE_METRIC_CATALOG` y las vistas Brand.

Hola equipo. Este documento lista las métricas Brand (upper-funnel) que existen hoy en Snowflake, en qué estado están, a qué **granularidad** se pueden consultar y qué **visualización** recomendamos para cada una.

> **Importante:** de todas las métricas listadas, **solo `brand_spend_total` tiene fila en `SYNAPSE_METRIC_CATALOG`**. Las claves marcadas como *propuesta* **todavía no existen** en el catálogo. Pueden prototipar con las columnas, pero no anclen paneles a esas claves hasta que el equipo de datos publique las filas (ver §7).

---

## 0 · Cómo leer las columnas

- **Grano nativo:** la fila más fina que entrega la fuente. No se puede bajar de ahí.
- **Agregable a:** los niveles a los que se puede subir sin distorsionar la cifra.
- **Tipo de agregación:**
  - **Aditiva:** se suma (`SUM`).
  - **Ratio:** se recalcula como `SUM(numerador) / SUM(denominador)` en el nivel pedido. **Nunca promediar ratios diarios.**
  - **No aditiva:** ni se suma ni se recalcula entre períodos (alcance, lift, LTV de cohorte). Se muestra tal cual al grano nativo.
- **Gráfica sugerida:** la visualización principal y, entre paréntesis, la alternativa.

### Grano verificado por fuente

| Fuente | Grano nativo | Histórico | Nota |
|---|---|---|---|
| `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` | mes | — | Vista mensual oficial |
| `GLD_ECOMM_METRICS_DAILY` | día (1 fila por fecha) | desde 2022-01-01 | 2,557 días |
| `GLD_ECOMM_DAILY_PERFORMANCE` | día | — | UPT, AUR, rebote, shares |
| `VW_PBI_BRAND_ATTRIBUTION_JOURNEY` | cliente × fecha de conversión | — | Creada 2026-12-01 |
| `VW_PBI_BRAND_COHORT_ANALYSIS` | cliente × fecha × ventana de conversión | — | Trae `MONTH` / `QUARTER` / `YEAR` |
| `VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING` | cliente × día × campaña | — | Creada 2026-12-01 |
| `FCT_BRAND_DETALLE` | día × campaña × fuente × sub-campaña | desde 2024-01-01 | **No hay llave única:** siempre sumar |
| `GLD_BRAND_BUDGET` / `FCT_BRAND_RESUMEN` | mes × campaña (único) | desde 2021-02 | 255 filas |
| `FB_BRAND_LIFT` | mes (1 fila por mes) | 2023-04 a 2026-05 | 38 meses |
| `MMM_RESULTS_WEEKLY` | semana | 138 semanas | Salida del modelo, no transaccional |

---

## 1 · Ya en el catálogo

| Clave | Columna · Fuente | Grano nativo | Agregable a | Tipo | Oct-26 | Gráfica sugerida |
|---|---|---|---|---|---|---|
| `brand_spend_total` | `SPEND_BRAND` · `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` | mes (día en `GLD_ECOMM_PROFITABILITY_DAILY`) | trimestre, año fiscal | Aditiva | $157,469 | **KPI card** con sparkline 12M y % vs plan; (barras apiladas Brand vs Perf por mes) |

Las claves `spend`, `mer_total`, `poas_blended` y `mmm_channel_contribution` incluyen a Brand, pero son consolidadas (Brand + Performance).

---

## 2 · Atribución Brand asistida (vistas nuevas, 2026-12-01) · *sin clave*

**Fuente:** `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`

| Clave propuesta | Cálculo | Unidad | Grano nativo | Agregable a | Tipo | Oct-26 | Nov-26 | Gráfica sugerida |
|---|---|---|---|---|---|---|---|---|
| `brand_influenced_orders` | `SUM(ORDENES_VENDIDAS)` con `IS_BRAND_INFLUENCED_CONVERSION = 1` | órdenes | cliente × día | día, semana, mes; plataforma, estrategia | Aditiva | 1,740 | 3,309 | **KPI card** + barras mensuales; (línea) |
| `brand_assisted_orders_7d` | ídem con `IS_BRAND_ASSISTED_7D = 1` | órdenes | cliente × día | día, semana, mes | Aditiva | 817 | 349 | **Barras agrupadas** 7d / 30d / 90d por mes |
| `brand_assisted_orders_30d` | ídem con `IS_BRAND_ASSISTED_30D = 1` | órdenes | cliente × día | día, semana, mes | Aditiva | 1,477 | 1,159 | Ídem (misma gráfica) |
| `brand_assisted_orders_90d` | ídem con `IS_BRAND_ASSISTED_90D = 1` | órdenes | cliente × día | día, semana, mes | Aditiva | 1,740 | 3,309 | Ídem (misma gráfica) |
| `brand_assisted_revenue_30d` | `SUM(INGRESOS_USD)` con `IS_BRAND_ASSISTED_30D = 1` | USD | cliente × día | día, semana, mes; plataforma | Aditiva | $177,954 | $130,289 | **KPI card** + **línea** mensual vs `brand_spend_total` (doble eje) |
| `brand_influence_rate` | órdenes influenciadas / órdenes totales de la vista | % | cliente × día | semana, mes (recalcular) | Ratio | 32.2% | 23.2% | **KPI card** con delta vs mes anterior; (línea mensual) |
| `days_since_last_brand` | `AVG(DAYS_SINCE_LAST_BRAND)` | días | cliente × día | mes; plataforma | No aditiva (promedio ponderado por conversión) | — | — | **Histograma** por rangos 0-7 / 8-30 / 31-90 / >90 días |

Totales de órdenes en la vista: 5,408 (Oct) y 14,264 (Nov).

**Ventanas 7d / 30d / 90d:** no se suman entre sí, porque son anidadas (una orden asistida a 7d también cuenta en 30d y 90d). En la gráfica van **agrupadas**, nunca apiladas.

**Pendiente de definir por datos:** en ambos meses, influenciadas y asistidas a 90d dan la misma cifra. Falta confirmar si `brand_influenced_orders` es equivalente a la ventana de 90 días. Si lo es, sobra una de las dos claves.

```sql
SELECT DATE_TRUNC('month', EVENT_DATE) AS MES,
       SUM(ORDENES_VENDIDAS) AS ORDENES,
       SUM(IFF(IS_BRAND_INFLUENCED_CONVERSION = 1, ORDENES_VENDIDAS, 0)) AS ORD_INFLUENCED,
       SUM(IFF(IS_BRAND_ASSISTED_7D  = 1, ORDENES_VENDIDAS, 0)) AS ORD_A7,
       SUM(IFF(IS_BRAND_ASSISTED_30D = 1, ORDENES_VENDIDAS, 0)) AS ORD_A30,
       SUM(IFF(IS_BRAND_ASSISTED_90D = 1, ORDENES_VENDIDAS, 0)) AS ORD_A90,
       SUM(IFF(IS_BRAND_ASSISTED_30D = 1, INGRESOS_USD, 0))     AS REV_A30
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.VW_PBI_BRAND_ATTRIBUTION_JOURNEY
 WHERE EVENT_DATE >= '2026-10-01' AND EVENT_DATE < '2026-12-01'
 GROUP BY 1 ORDER BY 1;
```

### 2.1 Cohortes Brand · *sin clave*

**Fuente:** `VW_PBI_BRAND_COHORT_ANALYSIS` · Dimensiones: `COHORT_TYPE`, `CONVERSION_WINDOW` (ordenar por `WINDOW_ORDER`), `RECENCY_SEGMENT`, `CONVERSION_STRATEGY`, `CONVERSION_PLATFORM`, `MONTH` / `QUARTER` / `YEAR`

| Clave propuesta | Columna | Unidad | Grano nativo | Agregable a | Tipo | Gráfica sugerida |
|---|---|---|---|---|---|---|
| `brand_cohort_aov` | `AOV` | USD | cliente × fecha × ventana | mes, trimestre; ventana, recencia | Ratio (`SUM(INGRESOS_USD) / SUM(ORDENES_VENDIDAS)`) | **Barras** por `CONVERSION_WINDOW`; (barras agrupadas Brand vs no-Brand) |
| `brand_cohort_aur` | `AUR` | USD | ídem | ídem | Ratio (ingresos / unidades) | **Barras** por ventana |
| `brand_cohort_upt` | `UPT` | unidades | ídem | ídem | Ratio (unidades / órdenes) | **Barras** por ventana |
| `brand_cohort_full_price_ratio` | `FULL_PRICE_RATIO` | % | ídem | ídem | Ratio (`INGRESOS_PRECIO_COMPLETO / INGRESOS_USD`) | **Barra 100% apilada** precio completo vs descuento |
| `brand_cohort_lifetime_revenue` | `TOTAL_LIFETIME_REVENUE` | USD | cliente | cohorte (`MONTH` de primera conversión) | No aditiva entre períodos (es acumulado por cliente) | **Heatmap de cohortes** (mes de cohorte × ventana) |
| `brand_cohort_lifetime_orders` | `TOTAL_LIFETIME_ORDERS` | órdenes | cliente | cohorte | No aditiva entre períodos | **Heatmap de cohortes**; (línea de curva de recompra) |

Los valores de lifetime son acumulados por cliente. Agréguenlos por cohorte (promedio por cliente o suma de la cohorte), nunca sumándolos a lo largo del tiempo.

### 2.2 Embudo Brand por campaña · *sin clave*

**Fuente:** `VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING` · Dimensiones: `CAMPAIGN_NAME`, `SCOPE_STRATEGY`, `CAMPAIGN_OBJECTIVE`, `PLATFORM`, `CHANNEL`, `DATE`

| Medida | Grano nativo | Agregable a | Tipo | Gráfica sugerida |
|---|---|---|---|---|
| `VISITAS`, `VISTAS_DE_PAGINA`, `SINGLE_PAGE_VISITS`, `TOTAL_REBOTES` | cliente × día × campaña | día, semana, mes; campaña, plataforma, canal | Aditiva | **Embudo** (funnel) visitas → ATC → inicio de pago → orden |
| `VISITANTES_UNICOS` | ídem | **solo al grano nativo** | No aditiva (sumar días duplica personas) | **KPI card** del período (usar `COUNT(DISTINCT CUSTOMER_ID)`) |
| `ADICIONES_AL_CARRITO`, `INICIOS_DE_PAGOS`, `ORDENES_VENDIDAS`, `UNIDADES_VENDIDAS` | ídem | ídem | Aditiva | **Embudo**; (barras horizontales por campaña) |
| `INGRESOS_USD`, `INGRESOS_PRECIO_COMPLETO` | ídem | ídem | Aditiva | **Barras horizontales** top 10 campañas; (treemap por plataforma) |
| Tasa de rebote / CVR / ATC rate por campaña | ídem | semana, mes; campaña | Ratio | **Tabla** con barras de datos inline, ordenada por spend |

---

## 3 · Brand last-touch diario · *sin clave*

**Fuente:** `GLD_ECOMM_METRICS_DAILY` (y `GLD_ECOMM_DAILY_PERFORMANCE` para UPT, AUR, rebote y shares). Grano nativo: **día**. Agregable a: semana, mes, trimestre, año fiscal (abril–marzo).

| Clave propuesta | Columna | Unidad | Tipo · Cómo agregar | Oct-26 | Nov-26 | Gráfica sugerida |
|---|---|---|---|---|---|---|
| `revenue_brand` | `REV_BRAND` | USD | Aditiva · `SUM` | $31,989 | $15,515 | **Línea** diaria con media móvil 7d; (barras mensuales) |
| `orders_brand` | `ORDERS_BRAND` | órdenes | Aditiva · `SUM` | 416 | 155 | **Barras** mensuales |
| `visits_brand` | `VISITS_BRAND` | visitas | Aditiva · `SUM` | 614,225 | 373,246 | **Área** diaria; (barras mensuales) |
| `cost_brand` | `COST_BRAND_CONSOLIDADO` | USD | Aditiva · `SUM` | $157,469 | $84,667 | **Barras** mensuales vs presupuesto (línea de meta) |
| `mer_brand` | `MER_BRAND` | x | Ratio · `SUM(REV_BRAND) / SUM(COST_BRAND_CONSOLIDADO)` | 0.20x | 0.18x | **Línea** mensual, **sin semáforo** |
| `rpv_brand` | `RPV_BRAND` | USD | Ratio · `SUM(REV_BRAND) / SUM(VISITS_BRAND)` | $0.05 | $0.04 | **Línea** mensual |
| `cvr_brand` | `CVR_BRAND` | % | Ratio · `SUM(ORDERS_BRAND) / SUM(VISITS_BRAND)` | 0.07% | 0.04% | **Línea** mensual |
| `aov_brand` | `AOV_BRAND` | USD | Ratio · `SUM(REV_BRAND) / SUM(ORDERS_BRAND)` | — | — | **Línea** mensual |
| `aur_brand` | `AUR_BRAND` | USD | Ratio · ingresos / unidades | — | — | **Línea** mensual |
| `upt_brand` | `UPT_BRAND` | unidades | Ratio · unidades / órdenes | — | — | **Línea** mensual |
| `bounce_rate_brand` | `BOUNCE_RATE_BRAND` | % | Ratio · `SUM(BOUNCES_BRAND) / SUM(VISITS_BRAND)` | — | — | **Línea** mensual comparada con `bounce_rate_paid` |
| `brand_share_spend` | `BRAND_SHARE_COST_PCT` (diario) / `BRAND_SHARE_PCT` (mensual) | % | Ratio · costo Brand / costo total | 70.2% | — | **Dona** Brand vs Perf del período; (barra 100% apilada mensual con línea de meta 64.4%) |
| `brand_share_revenue` | `BRAND_SHARE_REV_PCT` | % | Ratio · revenue Brand / revenue total | — | — | **Barra 100% apilada** mensual |

> **Regla de UI:** el MER, el CVR y el RPV Brand last-touch **no deben llevar el semáforo de performance** (`mer_total ≥ 4.5x`, etc.). Brand es upper-funnel; un MER de 0.2x es esperable y no indica falla. Para valorar Brand usen las métricas asistidas (§2) y el Brand Lift (§4).

---

## 4 · Presupuesto, entrega de medios y Brand Lift · *sin clave*

### 4.1 Presupuesto y pacing · `GLD_BRAND_BUDGET` / `FCT_BRAND_RESUMEN`

Grano nativo: **mes × campaña** (llave única). Agregable a: trimestre, año fiscal; total de campañas.

| Clave propuesta | Columna | Unidad | Tipo | Gráfica sugerida |
|---|---|---|---|---|
| `brand_budget_gross` | `BUDGET_GROSS` | USD | Aditiva | **Barras agrupadas** bruto vs neto vs ejecutado por mes |
| `brand_budget_net` | `BUDGET_NET` | USD | Aditiva | Ídem |
| `brand_agency_fee` | `AGENCY_FEE` | USD | Aditiva | **Barra apilada** medios + fee |
| `brand_media_spend` | `ACTUAL_MEDIA_SPEND` / `COST_USD_MONTH` | USD | Aditiva | **Barras** con línea de presupuesto |
| `brand_pacing_pct` | `PCT_SPENT` | % | Ratio · `SUM(ejecutado) / SUM(presupuesto)` al agregar | **Barras de progreso (bullet chart)** por campaña con marca de 100% |

### 4.2 Entrega de medios · `FCT_BRAND_DETALLE`

Grano nativo: **día × campaña × fuente × sub-campaña**. **No hay llave única** (19,138 filas, 16,396 combinaciones), así que siempre agreguen con `SUM`. Agregable a: semana, mes; campaña, `FUENTE` (plataforma).

| Clave propuesta | Columna | Unidad | Tipo · Cómo agregar | Gráfica sugerida |
|---|---|---|---|---|
| `brand_impressions` | `IMPRESSIONS` | impresiones | Aditiva | **Área** semanal; (barras por plataforma) |
| `brand_reach` | `REACH` | personas | **No aditiva** (sumar días o plataformas duplica personas) | **KPI card** al grano nativo; si se muestra en el tiempo, indicar «suma de alcances diarios» |
| `brand_clicks` | `CLICKS` | clics | Aditiva | **Barras** por plataforma |
| `brand_cpm` | `CPM` | USD | Ratio · `SUM(COST_USD) / SUM(IMPRESSIONS) × 1000` | **Barras horizontales** por plataforma; (línea semanal) |
| `brand_cpc` | `CPC` | USD | Ratio · `SUM(COST_USD) / SUM(CLICKS)` | **Barras horizontales** por plataforma |
| `brand_ctr` | `CTR` | % | Ratio · `SUM(CLICKS) / SUM(IMPRESSIONS)` | **Scatter** CPM (x) vs CTR (y), burbuja = spend, por plataforma |
| `brand_cost_per_visit` | `COST_PER_VISIT` | USD | Ratio · `SUM(COST_USD) / SUM(VISITAS)` | **Barras horizontales** por plataforma, ordenadas ascendente |
| `brand_frequency` | `IMPRESSIONS / REACH` | x | Ratio (con la misma salvedad del alcance) | **KPI card** |

### 4.3 Video · `FCT_BRAND_RESUMEN`

Grano nativo: **mes × campaña**.

| Clave propuesta | Cálculo | Unidad | Tipo | Gráfica sugerida |
|---|---|---|---|---|
| `brand_video_views_3s` | `VIEWS_3SEC` | views | Aditiva | **Embudo** impresiones → 3s → 100% |
| `brand_video_completion` | `SUM(VIEWS_100) / SUM(VIEWS_3SEC)` | % | Ratio | **Barras** por campaña |

### 4.4 Brand Lift (Meta) · `FB_BRAND_LIFT`

Grano nativo: **mes** (1 fila por mes, 2023-04 a 2026-05). **No aditiva:** el lift en puntos porcentuales no se suma ni se promedia entre meses sin ponderar.

| Clave propuesta | Columna | Unidad | Gráfica sugerida |
|---|---|---|---|
| `brand_lift_ad_recall` | `AD_RECALL_LIFT_PP` vs `AD_RECALL_BENCHMARK_LATAM` / `_RETAIL` | pp | **Barras agrupadas** UA vs benchmark LATAM vs Retail (una por métrica de lift); (línea mensual con banda de benchmark) |
| `brand_lift_favorability` | `FAVORABILITY_LIFT_PP` vs benchmarks | pp | Ídem |
| `brand_lift_purchase_intent` | `PURCHASE_INTENT_LIFT_PP` vs benchmarks | pp | Ídem |

> **Brand Lift lleva siete meses sin actualizarse (último estudio: mayo 2026).** Si se muestra, la tarjeta debe llevar visible la fecha del estudio y no presentarse como dato del mes en curso.

### 4.5 MMM Brand · `MMM_RESULTS_WEEKLY`

Grano nativo: **semana** (138 filas). Es una salida del modelo, no un dato transaccional.

| Clave propuesta | Columna | Unidad | Tipo | Gráfica sugerida |
|---|---|---|---|---|
| `mmm_contrib_fb_brand` | `CONTRIB_FB_Brand` | USD | Aditiva entre semanas | **Área apilada** semanal por canal (baseline + canales) |
| `mmm_contrib_google_brand` | `CONTRIB_Google_Brand` | USD | Aditiva entre semanas | Ídem; (cascada / waterfall del período completo) |

---

## 5 · Evitar doble conteo

- Si leen spend Brand de `GLD_PAID_MEDIA`, apliquen el mismo filtro del v4.5: `SOURCE_TABLE = 'CONSOLIDADA'`. Para el panel ejecutivo, la cifra oficial de inversión Brand es `SPEND_BRAND` (`brand_spend_total`).
- Las ventanas asistidas 7d / 30d / 90d son anidadas: no se suman.
- `REACH` y `VISITANTES_UNICOS` no son aditivos.

---

## 6 · Reglas generales de visualización Brand

| Caso | Recomendación |
|---|---|
| Tendencia de un volumen (USD, órdenes, visitas) | Línea o área; grano diario solo con media móvil 7d, si no, mensual |
| Tendencia de un ratio | Línea mensual; evitar el diario (muy volátil con volúmenes Brand bajos) |
| Comparar plataformas o campañas | Barras horizontales ordenadas; top 10 + «Otros» |
| Composición (Brand vs Perf, precio completo vs descuento) | Barra 100% apilada o dona (máx. 2–4 segmentos) |
| Avance contra presupuesto | Bullet chart o barra de progreso con marca de meta |
| Eficiencia de medios (CPM vs CTR) | Scatter con burbuja = spend |
| Cohortes | Heatmap mes de cohorte × ventana |
| Valor puntual del período | KPI card con delta vs mes anterior y sparkline 12M |
| Calendario | Año fiscal UA (abril–marzo) en los selectores de período |

---

## 7 · Qué falta (lado datos) antes de anclar paneles

1. **Filas en `SYNAPSE_METRIC_CATALOG`** para las claves propuestas: `METRIC_KEY`, `NAME`, `FAMILY`, `LAYER`, `SOURCE`, `BASE`, `UNIT`, `SEMANTIC_DIRECTION`, `MIN_GRAIN`, `DIMENSIONS`, `MEASUREMENT_WINDOW`. Las claves pueden cambiar de nombre al publicarse. El `MIN_GRAIN` de cada fila debe coincidir con el «Grano nativo» de este documento.
2. **Umbrales de semáforo** para asistidas, share y pacing Brand. Hoy no hay ninguno definido.
3. **Confirmar `brand_influenced_orders` frente a `brand_assisted_orders_90d`** (§2).
4. **Fecha del próximo estudio Brand Lift.**

## 8 · Propuesta de pestaña "Brand" en el dashboard

| Bloque | Métricas | Gráfica | Grano por defecto |
|---|---|---|---|
| KPIs | `brand_spend_total`, `brand_share_spend`, `brand_assisted_revenue_30d`, `brand_influence_rate` | 4 KPI cards con delta y sparkline | mes |
| Inversión vs retorno asistido | `brand_spend_total` vs `brand_assisted_revenue_30d` | Barras + línea (doble eje) | mes |
| Ventanas de asistencia | órdenes asistidas 7d / 30d / 90d | Barras agrupadas | mes |
| Mix de inversión | `brand_share_spend` vs meta 64.4% | Barra 100% apilada + línea de meta | mes |
| Medios por plataforma | impresiones, CPM, CTR, costo por visita | Tabla con barras inline + scatter CPM × CTR | mes × `FUENTE` |
| Presupuesto | `brand_pacing_pct` por campaña | Bullet chart | mes × campaña |
| Embudo Brand | visitas → ATC → inicio de pago → orden | Funnel | mes |
| Brand Lift | lift vs benchmark LATAM / Retail | Barras agrupadas con fecha del estudio | estudio (mes) |
| Last-touch (informativo, sin semáforo) | Rev, órdenes, visitas, MER, CVR Brand | Líneas pequeñas (small multiples) | mes |
