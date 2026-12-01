# El catálogo de UA MX v4.4, medido · 2026-12-01

**Qué llegó.** La v4.4 del catálogo de UA MX, de datos, que contesta
`docs/MENSAJE-2026-11-30-datos-catalogo-ua-mx-v4.3.md`. Entra sin editar como
`docs/RESPUESTA-2026-12-01-datos-catalogo-ua-mx-v4.4.md`. Contra la v4.3 suma
las métricas de 12 meses móviles, cinco claves nuevas, el pronóstico de
inventario y cambios en los umbrales, y **quita la sección 7**, la que
contestaba punto por punto.

**Cómo se midió.** En Snowflake, en sólo lectura con `RL_BT_UA_TRANSFORM`, el
2026-12-01: `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`,
`GLD_ECOMM_DAILY_PERFORMANCE`, `GLD_ECOMM_PROFITABILITY_DAILY`,
`GLD_PAID_MEDIA`, `SYNAPSE_METRIC_CATALOG`, `GLD_INVENTORY_FORECAST`,
`GLD_CUSTOMER_LTV_WINDOWS` y `MMM_RESULTS_CHANNELS`, sólo con agregados. Del
backend, `d1922808`, que sigue siendo la cabeza de
`feature/dynamic-dashboard-backend` (medido el mismo día: no hay commits
nuevos desde el 2026-11-27).

## 1 · Lo que cambió en las tablas desde ayer · lo urgente

**Tres columnas cambiaron de valor entre el 2026-11-30 y el 2026-12-01**, y el
documento sigue describiendo los valores de ayer.

### 1.1 · `BUDGET_ADS_FY27_USD` pasó a la base de plataformas

| Mes | `BUDGET_ADS_FY27_USD` el 30-11 | El 01-12 | `BUDGET_TARGET` diario, sumado | `PACING_ADS_FY27_PCT` el 01-12 |
|---|---|---|---|---|
| Septiembre | — | 155 965 | 155 965 | 163,4 |
| Octubre | **225 000** | **75 974** | 75 974 | **295,2** |
| Noviembre | — | 136 251 | 136 251 | 188,8 |

**La columna «consolidada» ahora es la diaria de plataformas, sumada**, y la
divide `TOTAL_AD_SPEND`, que sigue en la base consolidada (224 312 en
octubre). Es la mezcla de bases del 2026-11-27: octubre da 295 %. El documento
dice 225 000 y 99,7 %.

**Esto toca un pedido nuestro.** `MENSAJE-2026-11-30-backend-catalogo-ua-mx-v4.3.md`
le pidió al backend que la meta de «Inversión» salga de `BUDGET_ADS_FY27_USD`.
Con la tabla de hoy, la tarjeta mostraría «% DE LA META 295 %», el defecto que
`ccef94f` sacó. **Hay que avisarle al backend que no lo haga todavía.**

Los nueve meses de FY27 suman 827 895 de presupuesto; el plan del documento es
3,0 M al año.

### 1.2 · `TARGET_REVENUE_FY27_USD` pasó a ser `REV_TARGET`

| Mes | El 30-11 | El 01-12 | `REV_TARGET` diario, sumado |
|---|---|---|---|
| Septiembre | 910 000 | 1 274 144 | 1 274 144 |
| Octubre | 1 050 000 | **397 553** | 397 553 |
| Noviembre | 2 310 000 | 1 188 277 | 1 188 277 |

**Las dos metas de venta ahora coinciden**, que contesta en los hechos la
pregunta 2 de ayer: queda `REV_TARGET`, la que usa hoy la tarjeta «Ingresos»
(`queries.go`, `SUM(REV_TARGET) AS revenue_target`). **Del lado del backend no
cambia nada.**

**Lo que no cierra**: los nueve meses de FY27 (abril a diciembre) suman
7 656 784, y la fila de `pacing_revenue_fy27` dice «Meta Estacional
ponderada de FY27 ($14M USD anual)». Faltarían 6,3 M en enero, febrero y
marzo. Se le pregunta a datos si la meta anual es 14 M o la suma de la
columna.

### 1.3 · `BOUNCE_RATE_PAID_PCT` quedó vacía en la vista mensual

| Vista | Filas | Con rebote de pauta |
|---|---|---|
| `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` (por mes) | 60 | **0** |
| `GLD_ECOMM_PROFITABILITY_DAILY` (por día, sep–nov) | 90 | 90 |

**El backend lee el rebote de pauta de la mensual** (`bounce_rate_paid`,
`periodScalar` sobre `ProfitUnitEconomics`): en la próxima materialización el
panel se queda sin cifra. Ayer octubre daba 17,13 %.

Y `BOUNCE_RATE_TOTAL_PCT` de octubre pasó de 24,92 % a **30,37 %**. El
documento sigue diciendo que el rebote del sitio es igual al de pauta (17,13 %).

## 2 · Lo nuevo de la v4.4

| Afirmación | Medido | Estado |
|---|---|---|
| Métricas de 12 meses móviles en la vista mensual | Las cinco columnas existen. Noviembre: venta 13 249 964, inversión 2 095 502, MER 6,32, avance FY 94,6 %, avance 30 M 44,17 %. El documento da cifras un poco menores (13 215 482, 6,31, 94,4 %, 44,05 %): noviembre todavía se está cargando | ✓ |
| 66 métricas: 44 / 6 / 16 por dirección | **65**: 45 / 6 / 14. La que falta es `pacing_fy_annual`, que el mapeo del §4 lista y el catálogo no tiene | ⚠ |
| `aur_total`, `ltv_360d`, `ratio_ltv_cac_360d` en el mapeo | Las tres en el catálogo. `AUR_TOTAL` y `LTV_360D` están en la vista mensual (octubre: 41,14 y 119,57); `RATIO_LTV_CAC_360D` sólo en `GLD_CUSTOMER_LTV_WINDOWS`, por cohorte | ✓ |
| `GLD_INVENTORY_FORECAST` con `FORECAST_UNITS`, `LOWER_BOUND`, `UPPER_BOUND` | 27 412 filas, semanales del 2026-07-20 al 2028-12-25, 127 categorías, intervalo 0,95 y **banda en todas**. **La última corrida es del 2026-08-12** | ✓ · vieja |
| `GLD_CUSTOMER_LTV_WINDOWS` | 47 cohortes mensuales, de enero de 2023 a noviembre de 2026 | ✓ |
| MMM en `MMM_RESULTS_CHANNELS` | Sigue sin columna de fecha | ⚠ sin contestar |
| `category_mix`: «Otros / Tráfico General» | Ahora proponen un solo nombre (ayer eran dos) | Decide producto |
| Brand 64,4 % = 157 469 en octubre | 157 469 es el **70,2 %** de 224 312 (`BRAND_SHARE_PCT` = 70,2). El 64,4 % es la meta del plan, como decía la v4.3 | ⚠ el documento se equivoca |

**El pronóstico de inventario cumple la regla de la banda**: trae límite
inferior y superior en todas las filas, así que `inventory_forecast` podría
publicarse. Pero la corrida tiene tres meses y medio, y es por categoría y
semana. Antes de pedir la consulta, datos tiene que decir si se va a volver a
correr.

## 3 · Lo que el mensaje de ayer preguntó y no está contestado

| Pregunta | En la v4.4 | Medido hoy |
|---|---|---|
| El duplicado de 52 946,58 en `GLD_PAID_MEDIA` | No se menciona | **Sigue**: octubre 277 258,65, las mismas tres filas |
| Los 4,16 M no eran pesos | Repite la explicación de pesos | — |
| Cuál de las dos metas de venta | No se menciona | Resuelto en la tabla (§1.2) |
| `target_pacing_2030` duplica a `pacing_annual_30m` | El mapeo lista sólo `pacing_annual_30m` | **Las dos siguen en el catálogo**, con el mismo nombre y la misma BASE |
| Qué período cubre el MMM | No se menciona | Sin fecha |
| `MPC_2027_GOLD` en pesos | No se menciona | — |

## 4 · Los umbrales cambiaron

Contra la lista de `AUDITORIA-2026-11-25-catalogo-ua-mx-v4.1.md` §5, que
todavía no se cargó en QA:

| Indicador | v4.1 | v4.4 |
|---|---|---|
| `cvr_total` | `{ bien: 1.8, mal: 1.2 }` | **`{ bien: 0.9, mal: 0.6 }`** |
| `bounce_rate_paid` | `{ bien: 35, mal: 45 }` | **`{ bien: 25, mal: 35 }`** |
| `aur_total` | — | **`{ bien: 48, mal: 40 }`** · nuevo |
| `ratio_ltv_cac_360d` | — | `{ bien: 3.0, mal: 1.5 }` en el código del §6; **la BASE del catálogo dice «Meta: ≥ 3.50x»** |

Los otros catorce no cambiaron. **La lista que se carga en QA es la de la
v4.4**, con la pregunta de `ratio_ltv_cac_360d` abierta.

## 5 · Qué falta en el backend

**De las 65 claves, 43 tienen consulta y 22 no.** Medido con el mismo programa
del 2026-11-30, que resuelve cada clave por `CanonicalKey` contra
`MetricRegistry` en `d1922808`.

| Sin consulta | Estado |
|---|---|
| Las nueve de ayer (`aov_paid`, `atc_paid`, `atc_rate_paid`, `rpv_paid`, `visits_share_paid_pct`, `cm3_margin_pct`, `bounce_rate_total`, `roas_paid_platforms`, `perf_spend_platforms`) | Pedidas el 2026-11-30 |
| `category_mix`, `target_pacing_2030`, los cuatro pronósticos y los dos de MMM | Igual que ayer |
| **Cinco nuevas**: `aur_total`, `ltv_360d`, `repeat_rate_90d` | Columna en la vista mensual (`AUR_TOTAL`, `LTV_360D`, `REPEAT_RATE_90D_PCT`) |
| `ratio_ltv_cac_360d` | Sólo por cohorte, en `GLD_CUSTOMER_LTV_WINDOWS` |
| `annual_active_buyers` | **Sin columna encontrada** en la vista mensual |

Las cinco nuevas **no se piden todavía**: con tres columnas que cambiaron de
un día para otro, conviene que datos confirme antes.

## Lo que sigue

**Los dos mensajes se enviaron el 2026-12-01, los mandó el humano. Lo que
sigue es esperar, no volver a pedirlo.**

- **Al backend**, `docs/MENSAJE-2026-12-01-backend-esperar-la-meta-de-inversion.md`:
  no reponer todavía la meta de «Inversión», y el aviso del rebote de pauta.
- **A datos**, `docs/MENSAJE-2026-12-01-datos-catalogo-ua-mx-v4.4.md`: las
  tres columnas que cambiaron, la meta anual de venta, lo no contestado y
  los detalles.
- **Producto**: el nombre de la venta sin división, y la base del estado del
  presupuesto, que hoy es la misma en las dos columnas.
