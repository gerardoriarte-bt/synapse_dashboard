# Datos manda una guía de métricas Brand para el front, sin cargar el catálogo · 2026-12-23

**Registrado tal como llegó** (`METRICAS_BRAND_UA_MX_PARA_FRONTEND_2026-12-23.md`, fechado el 2026-12-23, encontrado en `docs/` el 2026-12-28). **No contesta un mensaje puntual**: es un catálogo de propuestas con guía de visualización. Lo que se esperaba de datos era el aviso de la carga (`MENSAJE-2026-12-17-datos-cargar-brand.md`). **Medido** en `docs/AUDITORIA-2026-12-28-guia-brand-de-datos.md`.

---

# Métricas Brand · UA MX · Catálogo & Guía de Implementación para Synapse Frontend

**Ambiente / Data Mart:** `DB_BT_UA.BT_UA_MART_ANALYTICS`  
**Fecha de Referencia:** Diciembre 2026  
**Estado en Catálogo:** Solo `brand_spend_total` está registrada formalmente en `SYNAPSE_METRIC_CATALOG`. Las demás claves son propuestas estructuradas listas para mapping y prototipado por el equipo de frontend.

---

## 0 · Reglas de Negocio, Agregación y UI para Frontend

1. **Sin Semáforo de Performance en Last-Touch Brand:**
   - Métricas como `mer_brand`, `cvr_brand` y `rpv_brand` **no deben llevar el semáforo estándar de Performance** (`mer_total ≥ 4.5x`). Brand opera en upper-funnel; un MER de ~0.20x es esperado y no denota ineficiencia.
2. **Ventanas Asistidas Anidadas (7d / 30d / 90d):**
   - **Nunca sumar ni apilar** entre sí (una orden asistida a 7d está incluida en 30d y 90d). Renderizar siempre como **barras agrupadas**.
3. **Métricas No Aditivas (Deduplicación de Usuarios):**
   - `brand_reach` y `VISITANTES_UNICOS`: No sumar a través de días o plataformas para evitar duplicar personas. Mostrar en grano nativo o usar `COUNT(DISTINCT CUSTOMER_ID)` para agregaciones del período.
4. **Cálculo de Ratios:**
   - **Nunca promediar ratios diarios.** Recalcular como `SUM(numerador) / SUM(denominador)` al nivel dimensional/temporal seleccionado.
5. **Brand Lift (Meta):**
   - El último estudio registrado en `FB_BRAND_LIFT` es de **Mayo 2026**. Todo componente de UI debe incluir el badge o fecha del estudio para evitar confundirlo con datos del mes en curso.
6. **Calendario y Períodos:**
   - El selector de tiempo debe soportar el Año Fiscal UA (Abril – Marzo).

---

## 1 · Inventario de Fuentes y Grano Verificado

| Fuente | Grano Nativo | Histórico | Notas de Uso |
|---|---|---|---|
| `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` | Mes | — | Vista mensual oficial de rentabilidad |
| `GLD_ECOMM_METRICS_DAILY` | Día (1 fila/fecha) | Desde 2022-01-01 | Consolidado diario eComm y Brand |
| `GLD_ECOMM_DAILY_PERFORMANCE` | Día | — | Métricas de navegación: UPT, AUR, rebote |
| `VW_PBI_BRAND_ATTRIBUTION_JOURNEY` | Cliente × Fecha conversión | Creada 2026-12-01 | Atribución multi-ventana (7d, 30d, 90d) |
| `VW_PBI_BRAND_COHORT_ANALYSIS` | Cliente × Fecha × Ventana | — | Análisis de cohortes, AOV, LTV y recompra |
| `VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING` | Cliente × Día × Campaña | Creada 2026-12-01 | Tracking de embudo granular |
| `FCT_BRAND_DETALLE` | Día × Campaña × Fuente × Sub-campaña | Desde 2024-01-01 | **Sin llave única:** agregar siempre con `SUM` |
| `GLD_BRAND_BUDGET` / `FCT_BRAND_RESUMEN` | Mes × Campaña (Único) | Desde 2021-02 | Pacing de presupuesto y métricas de video |
| `FB_BRAND_LIFT` | Mes (1 fila/mes) | 2023-04 a 2026-05 | Lift en puntos porcentuales vs benchmarks |
| `MMM_RESULTS_WEEKLY` | Semana | 138 semanas | Salida de modelo econométrico |

---

## 2 · Catálogo Detallado por Módulos

### Módulo A: Inversión Ejecutiva & Mix (Oficial)
| Clave Propuesta | Métrica / Nombre | Fuente | Columna / Fórmula | Tipo | Unidad | Grano Nativo | Visualización Recomendada |
|---|---|---|---|---|---|---|---|
| `brand_spend_total` | Inversión Total Brand *(En Catálogo)* | `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` | `SPEND_BRAND` | Aditiva (`SUM`) | USD | Mes (Día en Daily) | **KPI Card** con sparkline 12M y % vs plan; barras apiladas |
| `brand_share_spend` | Share Inversión Brand | `GLD_ECOMM_METRICS_DAILY` | `BRAND_SHARE_COST_PCT` / `BRAND_SHARE_PCT` | Ratio (`SUM(Cost_Brand) / SUM(Cost_Total)`) | % | Día / Mes | **Dona** Brand vs Perf; Barra 100% apilada vs meta 64.4% |
| `brand_share_revenue` | Share Revenue Brand | `GLD_ECOMM_METRICS_DAILY` | `BRAND_SHARE_REV_PCT` | Ratio (`SUM(Rev_Brand) / SUM(Rev_Total)`) | % | Día / Mes | **Barra 100% apilada** mensual |

---

### Módulo B: Atribución Asistida & Cohortes
*Fuentes: `VW_PBI_BRAND_ATTRIBUTION_JOURNEY` y `VW_PBI_BRAND_COHORT_ANALYSIS`*

| Clave Propuesta | Métrica / Nombre | Columna / Fórmula | Tipo | Unidad | Grano Nativo | Visualización Recomendada |
|---|---|---|---|---|---|---|
| `brand_influenced_orders` | Órdenes Influenciadas | `SUM(ORDENES_VENDIDAS)` con `IS_BRAND_INFLUENCED_CONVERSION = 1` | Aditiva | Órdenes | Cliente × Día | **KPI Card** + barras mensuales |
| `brand_assisted_orders_7d` | Órdenes Asistidas 7D | `SUM(ORDENES_VENDIDAS)` con `IS_BRAND_ASSISTED_7D = 1` | Aditiva | Órdenes | Cliente × Día | **Barras agrupadas** (7d vs 30d vs 90d) |
| `brand_assisted_orders_30d`| Órdenes Asistidas 30D | `SUM(ORDENES_VENDIDAS)` con `IS_BRAND_ASSISTED_30D = 1` | Aditiva | Órdenes | Cliente × Día | **Barras agrupadas** (7d vs 30d vs 90d) |
| `brand_assisted_orders_90d`| Órdenes Asistidas 90D | `SUM(ORDENES_VENDIDAS)` con `IS_BRAND_ASSISTED_90D = 1` | Aditiva | Órdenes | Cliente × Día | **Barras agrupadas** (7d vs 30d vs 90d) |
| `brand_assisted_revenue_30d`| Ingresos Asistidos 30D | `SUM(INGRESOS_USD)` con `IS_BRAND_ASSISTED_30D = 1` | Aditiva | USD | Cliente × Día | **KPI Card** + Línea doble eje vs `brand_spend_total` |
| `brand_influence_rate` | Tasa de Influencia Brand | `SUM(Ord_Influenced) / SUM(Ord_Totales)` | Ratio | % | Cliente × Día | **KPI Card** con delta vs mes anterior |
| `days_since_last_brand` | Días desde último impacto Brand | `AVG(DAYS_SINCE_LAST_BRAND)` | Promedio | Días | Cliente × Día | **Histograma** (0-7d, 8-30d, 31-90d, >90d) |
| `brand_cohort_aov` | AOV por Ventana Cohorte | `SUM(INGRESOS_USD) / SUM(ORDENES_VENDIDAS)` | Ratio | USD | Cliente × Ventana | **Barras** por `CONVERSION_WINDOW` |
| `brand_cohort_aur` | AUR Cohorte | `SUM(INGRESOS_USD) / SUM(UNIDADES_VENDIDAS)` | Ratio | USD | Cliente × Ventana | **Barras** por ventana |
| `brand_cohort_upt` | UPT Cohorte | `SUM(UNIDADES_VENDIDAS) / SUM(ORDENES_VENDIDAS)` | Ratio | Unidades | Cliente × Ventana | **Barras** por ventana |
| `brand_cohort_full_price_ratio` | Ratio Precio Completo | `INGRESOS_PRECIO_COMPLETO / INGRESOS_USD` | Ratio | % | Cliente × Ventana | **Barra 100% apilada** Full Price vs Promo |
| `brand_cohort_lifetime_revenue` | LTV Revenue Cohorte | `TOTAL_LIFETIME_REVENUE` | No Aditiva (Acum.) | USD | Cliente | **Heatmap de cohortes** (Mes cohorte × Ventana) |
| `brand_cohort_lifetime_orders` | LTV Órdenes Cohorte | `TOTAL_LIFETIME_ORDERS` | No Aditiva (Acum.) | Órdenes | Cliente | **Heatmap de cohortes** / Curva de recompra |

---

### Módulo C: Entrega de Medios & Pacing de Presupuesto
*Fuentes: `GLD_BRAND_BUDGET`, `FCT_BRAND_RESUMEN`, `FCT_BRAND_DETALLE`*

| Clave Propuesta | Métrica / Nombre | Fuente | Columna / Fórmula | Tipo | Unidad | Visualización Recomendada |
|---|---|---|---|---|---|---|
| `brand_budget_gross` | Presupuesto Bruto | `GLD_BRAND_BUDGET` | `BUDGET_GROSS` | Aditiva | USD | **Barras agrupadas** Bruto vs Neto vs Real |
| `brand_budget_net` | Presupuesto Neto | `GLD_BRAND_BUDGET` | `BUDGET_NET` | Aditiva | USD | Ídem |
| `brand_agency_fee` | Fee de Agencia | `GLD_BRAND_BUDGET` | `AGENCY_FEE` | Aditiva | USD | **Barra apilada** Medios + Fee |
| `brand_media_spend` | Inversión Medios Real | `GLD_BRAND_BUDGET` | `ACTUAL_MEDIA_SPEND` / `COST_USD_MONTH` | Aditiva | USD | **Barras** con línea de presupuesto |
| `brand_pacing_pct` | % Pacing Presupuesto | `GLD_BRAND_BUDGET` | `SUM(Spend_Real) / SUM(Presupuesto)` | Ratio | % | **Bullet Chart / Barra de progreso** (meta 100%) |
| `brand_impressions` | Impresiones | `FCT_BRAND_DETALLE` | `IMPRESSIONS` | Aditiva | Impresiones | **Área** semanal / Barras por plataforma |
| `brand_reach` | Alcance Único (Reach) | `FCT_BRAND_DETALLE` | `REACH` | **No aditiva** | Personas | **KPI Card** puntual |
| `brand_clicks` | Clics | `FCT_BRAND_DETALLE` | `CLICKS` | Aditiva | Clics | **Barras** por plataforma |
| `brand_cpm` | CPM Brand | `FCT_BRAND_DETALLE` | `(SUM(COST_USD) / SUM(IMPRESSIONS)) * 1000` | Ratio | USD | **Barras horizontales** por plataforma |
| `brand_cpc` | CPC Brand | `FCT_BRAND_DETALLE` | `SUM(COST_USD) / SUM(CLICKS)` | Ratio | USD | **Barras horizontales** por plataforma |
| `brand_ctr` | CTR Brand | `FCT_BRAND_DETALLE` | `SUM(CLICKS) / SUM(IMPRESSIONS)` | Ratio | % | **Scatter plot** CPM (eje X) vs CTR (eje Y) |
| `brand_cost_per_visit` | Costo por Visita | `FCT_BRAND_DETALLE` | `SUM(COST_USD) / SUM(VISITAS)` | Ratio | USD | **Barras horizontales** ordenadas asc. |
| `brand_frequency` | Frecuencia | `FCT_BRAND_DETALLE` | `IMPRESSIONS / REACH` | Ratio | Veces (x) | **KPI Card** |
| `brand_video_views_3s` | Video Views 3s | `FCT_BRAND_RESUMEN` | `VIEWS_3SEC` | Aditiva | Views | **Embudo** Impresiones → 3s → 100% |
| `brand_video_completion` | Video Completion Rate | `FCT_BRAND_RESUMEN` | `SUM(VIEWS_100) / SUM(VIEWS_3SEC)` | Ratio | % | **Barras** por campaña |

---

### Módulo D: Brand Last-Touch Diario & Embudo de Sitio
*Fuentes: `GLD_ECOMM_METRICS_DAILY`, `VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING`*

| Clave Propuesta | Métrica / Nombre | Columna / Fórmula | Tipo | Unidad | Visualización Recomendada |
|---|---|---|---|---|---|
| `revenue_brand` | Revenue Last-Touch | `REV_BRAND` | Aditiva | USD | Línea con media móvil 7d / Barras mensuales |
| `orders_brand` | Órdenes Last-Touch | `ORDERS_BRAND` | Aditiva | Órdenes | Barras mensuales |
| `visits_brand` | Visitas Last-Touch | `VISITS_BRAND` | Aditiva | Visitas | Área diaria / Barras mensuales |
| `cost_brand` | Costo Last-Touch | `COST_BRAND_CONSOLIDADO` | Aditiva | USD | Barras vs presupuesto |
| `mer_brand` | MER Last-Touch *(Sin semáforo)* | `SUM(REV_BRAND) / SUM(COST_BRAND_CONSOLIDADO)` | Ratio | Multiplicador (x) | Línea mensual |
| `rpv_brand` | RPV Last-Touch *(Sin semáforo)* | `SUM(REV_BRAND) / SUM(VISITS_BRAND)` | Ratio | USD | Línea mensual |
| `cvr_brand` | CVR Last-Touch *(Sin semáforo)* | `SUM(ORDERS_BRAND) / SUM(VISITS_BRAND)` | Ratio | % | Línea mensual |
| `bounce_rate_brand` | Bounce Rate Brand | `SUM(BOUNCES_BRAND) / SUM(VISITS_BRAND)` | Ratio | % | Línea mensual vs `bounce_rate_paid` |
| `brand_funnel` | Embudo de Tráfico Brand | Visitas → ATC → Inicios de Pago → Órdenes | Secuencial | Conteos | **Embudo (Funnel Chart)** |

---

### Módulo E: Incremento de Marca (Brand Lift) & MMM
*Fuentes: `FB_BRAND_LIFT`, `MMM_RESULTS_WEEKLY`*

| Clave Propuesta | Métrica / Nombre | Fuente | Columna | Tipo | Unidad | Visualización Recomendada |
|---|---|---|---|---|---|---|
| `brand_lift_ad_recall` | Lift Recuerdo de Anuncio | `FB_BRAND_LIFT` | `AD_RECALL_LIFT_PP` vs `BENCHMARK` | No aditiva | pp | **Barras agrupadas** vs Benchmarks (con badge de fecha) |
| `brand_lift_favorability` | Lift Favorabilidad | `FB_BRAND_LIFT` | `FAVORABILITY_LIFT_PP` vs `BENCHMARK` | No aditiva | pp | **Barras agrupadas** vs Benchmarks |
| `brand_lift_purchase_intent` | Lift Intención de Compra | `FB_BRAND_LIFT` | `PURCHASE_INTENT_LIFT_PP` vs `BENCHMARK` | No aditiva | pp | **Barras agrupadas** vs Benchmarks |
| `mmm_contrib_fb_brand` | Contribución MMM Meta Brand | `MMM_RESULTS_WEEKLY` | `CONTRIB_FB_Brand` | Aditiva (sem.) | USD | **Área apilada** / Cascada (waterfall) |
| `mmm_contrib_google_brand`| Contribución MMM Google Brand | `MMM_RESULTS_WEEKLY` | `CONTRIB_Google_Brand` | Aditiva (sem.) | USD | **Área apilada** / Cascada (waterfall) |

---

## 3 · Arquitectura Propuesta para la Pestaña "Brand" en Synapse

```
+----------------------------------------------------------------------------------------------------+
| [KPI Cards Header]                                                                                 |
| 1. Inversión Brand ($157.5k)  2. Share Spend (70.2%)  3. Rev. Asistido 30D ($178k)  4. Influence Rate (32.2%) |
+----------------------------------------------------------------------------------------------------+
| [Sección 1: Retorno & Asistencia]                                                                 |
| • Doble Eje: Inversión Brand vs Ingresos Asistidos 30D (Mensual)                                   |
| • Barras Agrupadas: Órdenes Asistidas (Ventanas 7D / 30D / 90D)                                    |
+----------------------------------------------------------------------------------------------------+
| [Sección 2: Medios, Pacing y Eficiencia]                                                           |
| • Bullet Charts: Pacing de Presupuesto por Campaña (% gastado vs 100%)                              |
| • Scatter Plot: CPM vs CTR por Plataforma (tamaño de burbuja = inversión)                          |
| • Tabla Desglose: Plataforma | Impresiones | Clics | CPM | CTR | Costo/Visita                       |
+----------------------------------------------------------------------------------------------------+
| [Sección 3: Embudo & Brand Lift]                                                                   |
| • Funnel Chart: Visitas Brand → ATC → Inicios de Pago → Órdenes                                    |
| • Brand Lift Cards: Ad Recall / Favorability / Intent vs LATAM Benchmark [Badge: "Estudio Mayo 2026"]|
+----------------------------------------------------------------------------------------------------+
| [Sección 4: Last-Touch Informativo]                                                                |
| • Small Multiples (Líneas mensuales sin semáforo): Rev, Órdenes, Visitas, MER y CVR Brand          |
+----------------------------------------------------------------------------------------------------+
```

---

## 4 · Pendientes del Lado de Datos antes de Bloquear Esquema

1. **Publicación en `SYNAPSE_METRIC_CATALOG`:** Asignar filas oficiales para las claves propuestas con sus metadatos (`BASE`, `UNIT`, `MIN_GRAIN`, `SEMANTIC_DIRECTION`).
2. **Definición de Umbrales:** Establecer rangos de alerta para pacing, mix de inversión y asistencia.
3. **Consistencia 90D vs Influenciadas:** Validar si `brand_influenced_orders` es idéntica a `brand_assisted_orders_90d` para unificar la clave si aplica.
4. **Actualización de Brand Lift:** Integrar futuros estudios de lift cuando estén disponibles.
