# El catálogo de UA MX v4.3, medido · 2026-11-30

**Qué llegó.** La v4.3 del catálogo de UA MX, de datos, que contesta
`docs/MENSAJE-2026-11-25-datos-catalogo-ua-mx-v4.2.md`. Entra sin editar como
`docs/RESPUESTA-2026-11-30-datos-catalogo-ua-mx-v4.3.md`. Contra la v4.2 cambia
la sección 2 y suma una sección 7, «Resolución oficial a puntos pendientes».

**Cómo se midió.** En Snowflake, en sólo lectura con `RL_BT_UA_TRANSFORM`, el
2026-11-30: `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`,
`GLD_ECOMM_DAILY_PERFORMANCE`, `GLD_PAID_MEDIA`, `GLD_PRODUCTO_ANALYTICS`,
`SYNAPSE_METRIC_CATALOG`, `MMM_RESULTS_CHANNELS` y `MPC_2027_GOLD`, sólo con
agregados. Del backend, `internal/core/dashboard/snowflake/queries.go` en
`d1922808`, la cabeza de `feature/dynamic-dashboard-backend`.

## Las tres preguntas de la v4.2

| Pregunta | Contestan | Medido | Estado |
|---|---|---|---|
| `SPEND_PERF_PLATFORMS` no existe | La columna física es `GROSS_SPEND`; en el catálogo, `perf_spend_platforms` y `roas_paid_platforms` | Las dos filas están en el catálogo. `ROAS_PAID_PLATFORMS` existe en las dos vistas de rentabilidad: **6,85 en octubre** | ✓ |
| El reparto Brand / Performance | 64,4 % es la meta del plan; se muestra el real | `BRAND_SHARE_PCT` y `PERF_SHARE_PCT` existen: octubre **70,2 / 29,8** | ✓ |
| En qué base está `BUDGET_TARGET` | Meta consolidada: `BUDGET_ADS_FY27_USD`; diaria: `BUDGET_TARGET` | Ver abajo | ✓, con una salvedad |

**Las dos bases del presupuesto son coherentes, cada una con lo suyo:**

| Octubre | Presupuesto | Inversión | Ejecución |
|---|---|---|---|
| Consolidada · `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` | `BUDGET_ADS_FY27_USD` 225 000 | `TOTAL_AD_SPEND` 224 312 | **99,7 %** (`PACING_ADS_FY27_PCT`) |
| Plataformas · `GLD_ECOMM_DAILY_PERFORMANCE`, sumado | `BUDGET_TARGET` 75 974 | `GROSS_SPEND` 55 936 | **73,6 %** |

**La tarjeta «Inversión» muestra 224 312, la consolidada.** Su meta es
`BUDGET_ADS_FY27_USD`. El backend la quitó en `ccef94f` hasta saber esto
(`RESPUESTA-2026-11-27-backend-meta-de-inversion.md`): ya se puede reponer.

## Lo nuevo de la sección 7

| Afirmación | Medido | Estado |
|---|---|---|
| Meta y avance de venta: `TARGET_REVENUE_FY27_USD` y `PACING_REVENUE_FY27_PCT` | Existen. Octubre: meta 1 050 000, venta 648 106, **61,7 %** | ✓ existe · **choca con otra meta**, abajo |
| `brand_spend_total`, `perf_spend_total`, avance a 30 M | Las tres en el catálogo, con unidad y dirección | ✓ |
| El avance a 30 M | **Está dos veces**: `target_pacing_2030` y `pacing_annual_30m`, misma definición. El backend calcula `pacing_annual_30m` | ⚠ duplicada |
| Rebotes: «Rebote sitio total» igual al de pauta | **No es así en la vista, y está bien que no lo sea**: octubre da 17,13 % de pauta y **24,92 %** del sitio | ⚠ el documento se equivoca |
| Catálogo: 60 métricas, 39 / 6 / 15 por dirección, sin `BASE` ni `UNIT` vacías | 60, sin vacías, todas en los tres textos. Por dirección: **40 / 6 / 14** | ✓, el conteo difiere en uno |
| Los 4,16 M de octubre eran pesos: 224 312 × 18,55 | **No lo eran.** Era `GLD_PAID_MEDIA.COST_USD`, 4 158 368,07, con 3 934 056 de tres fuentes (`MENSAJE-2026-11-11-datos-ua-por-dia-y-por-mes.md`). 224 312,07 × 18,55 da 4 160 989, no 4 158 368. **Lo que sí pasó es que la tabla se corrigió**: hoy esas tres fuentes suman 19 589 | ✓ corregido · la explicación no |
| La venta sin división se muestra, como «Sin clasificar» | 11,27 % en todo el histórico, igual a lo que dicen; **7,83 % en octubre** | ✓ · decide producto el nombre |
| MMM con datos en `MMM_RESULTS_CHANNELS` | Existe: **siete filas, una por canal, sin ninguna columna de fecha**. Es un resultado del modelo, no una serie: no se puede mostrar por mes | ⚠ |
| Metas comerciales en `MPC_2027_GOLD` | Existe, **en pesos**: `SALES_VALUE_MXN`, `PLAN_SALES_VALUE_MXN`. La regla 3 del documento pide toda la interfaz en USD | Pregunta |

## Dos hallazgos que no estaban preguntados

### 1 · `GLD_PAID_MEDIA` cuenta dos veces 52 946,58 en octubre

Octubre suma 277 258,65. Separado por `SOURCE_TABLE`:

| `SOURCE_TABLE` | Qué trae en `FUENTE` | Filas | Costo |
|---|---|---|---|
| `BRAND_DETALLE_ONLY` | La plataforma | 342 | **52 946,58** |
| `CONSOLIDADA` | **Un nombre de campaña** (`MEXICO|BRAND|…`) | 353 | **52 946,58** |
| `CONSOLIDADA` | La plataforma | 920 | 171 365,49 |

**Es el mismo costo dos veces**: «Logan» y
«MEXICO|BRAND|FW26DOTD-LGN-…» suman 12 226,30 cada una, con las mismas
impresiones, y lo mismo pasa con «MGID». **Sin las filas cuya fuente es un
nombre de campaña, octubre da 224 312,07: exactamente `TOTAL_AD_SPEND`.**

**Lo afectan tres cálculos del backend**, que agrupan por `FUENTE` sin filtrar
(`queries.go`): el ROAS por plataforma (`platform_return`), la matriz de
inversión por plataforma y la composición de la inversión. En pantalla,
**aparecen nombres de campaña como si fueran plataformas y el total sale 24 %
alto**. Es de datos: la tabla trae el duplicado.

### 2 · Hay dos metas de venta y no coinciden

| Mes | `REV_TARGET` diario, sumado · **la que usa hoy «Ingresos»** | `TARGET_REVENUE_FY27_USD` · la que documenta la v4.3 |
|---|---|---|
| Septiembre | 1 274 144 | 910 000 |
| Octubre | 397 553 | 1 050 000 |
| Noviembre | 1 047 608 | 2 310 000 |

Con la venta de octubre (648 106), una dice **163 %** de la meta y la otra
**62 %**. No es una diferencia de base como la del presupuesto: son dos planes
distintos para el mismo mes. **Hay que saber cuál es la meta oficial** antes de
mover nada.

## Qué falta en el backend

**De las 60 claves del catálogo, 43 tienen consulta y 17 no.** Medido el
2026-11-30 con un programa que resuelve cada clave del catálogo por
`CanonicalKey` contra `MetricRegistry`, en `d1922808`; ninguna de las 43 tiene
otra forma que la del catálogo.

| Las 17 sin consulta | Por qué | Qué falta |
|---|---|---|
| `aov_paid`, `atc_paid`, `atc_rate_paid`, `rpv_paid`, `visits_share_paid_pct`, `cm3_margin_pct`, `bounce_rate_total`, `roas_paid_platforms`, `perf_spend_platforms` | **El dato está**: columnas de las vistas de rentabilidad y de `GLD_ECOMM_DAILY_PERFORMANCE`, con cifra de septiembre a noviembre | La consulta · pedida al backend |
| `category_mix` | El nombre de la venta sin división | Producto |
| `target_pacing_2030` | Duplica a `pacing_annual_30m`, que sí tiene consulta | Datos dice cuál queda |
| `revenue_forecast`, `revenue_forecast_close`, `inventory_forecast`, `media_roas_recommendation` | Pronósticos sin serie viva en Snowflake | Fuente · datos dice que se muestran «—» |
| `mmm_channel_contribution`, `mmm_weekly_contribution` | `MMM_RESULTS_CHANNELS` no tiene fecha | Datos · preguntado |

## Lo que sigue

- **A datos** · `docs/MENSAJE-2026-11-30-datos-catalogo-ua-mx-v4.3.md`: el
  duplicado de `GLD_PAID_MEDIA`, las dos metas de venta, la métrica duplicada
  y dos detalles del documento.
- **Al backend** · `docs/MENSAJE-2026-11-30-backend-catalogo-ua-mx-v4.3.md`:
  reponer la meta de «Inversión» con `BUDGET_ADS_FY27_USD` y calcular las
  nueve claves que tienen el dato listo.
- **Producto** decide cómo se llama la venta sin división en `category_mix`.
  Datos propone «Sin clasificar» u «Otros / Tráfico general».
