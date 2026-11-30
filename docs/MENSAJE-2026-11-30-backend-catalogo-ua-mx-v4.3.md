# Para el equipo de backend · UA MX v4.3: la meta de «Inversión» y nueve claves · 2026-11-30

**Medido contra `d1922808` el 2026-11-30**, leyendo
`internal/core/dashboard/snowflake/queries.go` de
`feature/dynamic-dashboard-backend`: qué claves de UA tienen consulta y de
dónde sale `TargetField`. En Snowflake, en solo lectura con
`RL_BT_UA_TRANSFORM`: las columnas y los valores de septiembre a noviembre de
`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`, y las 60 claves de
`SYNAPSE_METRIC_CATALOG` contra `MetricRegistry` y `catalogKeyAliases`:
**43 tienen consulta y 17 no**. El detalle está en
`docs/AUDITORIA-2026-11-30-catalogo-ua-mx-v4.3.md`.

Hola. Datos entregó la v4.3 del catálogo de UA MX y contestó la base del
presupuesto, que era lo que esperaba la meta de «Inversión».

## 1 · Reponer la meta de «Inversión»

En `ccef94f` sacaron el `TargetField` de `spend` hasta saber la base. **La
base es la consolidada**, la misma de la tarjeta:

| Octubre | Columna de `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` | Valor |
|---|---|---|
| Inversión de la tarjeta | `TOTAL_AD_SPEND` | 224 312,07 |
| Meta | `BUDGET_ADS_FY27_USD` | 225 000 |
| Ejecución | `PACING_ADS_FY27_PCT` | 99,7 |

**Lo que pedimos**: que la meta de `spend` salga de `BUDGET_ADS_FY27_USD`, del
mes. La consola dibuja el medidor sola, con el 100 % marcado.

**Lo que no cambia**: `budget_status` y la rama «Inversión» de
`goal_attainment` siguen con `GROSS_SPEND` sobre `BUDGET_TARGET`, que es la
base de plataformas (55 936 sobre 75 974, 73,6 % en octubre) y cierra consigo
misma. Datos recomienda usar `PACING_ADS_FY27_PCT` para el estado del
presupuesto; **eso lo decide producto** y se los avisamos.

## 2 · Nueve claves del catálogo sin consulta, con el dato listo

Están en `SYNAPSE_METRIC_CATALOG` y no en `MetricRegistry`, ni con alias. **Las
nueve tienen cifra** en septiembre, octubre y noviembre, medido. Las ocho
primeras son columnas de `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` (por mes) y
de `GLD_ECOMM_PROFITABILITY_DAILY` (por día):

| Clave | Forma | Columna | Octubre |
|---|---|---|---|
| `aov_paid` | scalar | `AOV_PAID` | 101,71 |
| `atc_paid` | scalar | `ATC_PAID` | 65 286 |
| `atc_rate_paid` | scalar | `ATC_RATE_PAID_PCT` | 11,75 |
| `rpv_paid` | scalar | `RPV_PAID` | 0,69 |
| `visits_share_paid_pct` | scalar | `VISITS_SHARE_PAID_PCT` | 32,05 |
| `cm3_margin_pct` | scalar | `CM3_MARGIN_PCT` | 12,94 |
| `bounce_rate_total` | scalar | `BOUNCE_RATE_TOTAL_PCT` | 24,92 |
| `roas_paid_platforms` | scalar | `ROAS_PAID_PLATFORMS` | 6,85 |
| `perf_spend_platforms` | scalar | `GROSS_SPEND` de `GLD_ECOMM_DAILY_PERFORMANCE`, sumado | 55 936 |

**Las razones del mes, de la vista mensual**: `AOV_PAID`, las tasas y los ROAS
salen de sumas del mes; promediar los valores diarios daría otra cifra.

## 3 · Lo que todavía no

- **La meta de «Ingresos»**: hay dos metas de venta que no coinciden
  (`REV_TARGET` diario, que usa hoy la tarjeta, y `TARGET_REVENUE_FY27_USD`).
  Se lo preguntamos a datos; no cambien nada hasta que conteste.
- **`category_mix`**: datos propone mostrar la venta sin división (7,83 % en
  octubre) como «Sin clasificar». El nombre lo decide producto.
- **La inversión por plataforma** sale 24 % alta en octubre porque
  `GLD_PAID_MEDIA` duplica 52 946,58. **Es de datos** y ya se lo pedimos; del
  lado de ustedes no hay nada que filtrar.

## Cómo lo comprobamos

Con octubre materializado en QA: «Inversión» muestra 224 312 con «% DE LA
META 100 %», y las nueve claves dan las cifras de octubre de la tabla.

Gracias.
