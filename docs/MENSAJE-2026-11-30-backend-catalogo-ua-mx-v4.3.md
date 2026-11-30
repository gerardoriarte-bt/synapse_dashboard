# Para el equipo de backend · UA MX v4.3: la meta de «Inversión» y tres claves · 2026-11-30

**Medido contra `d1922808` el 2026-11-30**, leyendo
`internal/core/dashboard/snowflake/queries.go` de
`feature/dynamic-dashboard-backend`: qué claves de UA tienen consulta y de
dónde sale `TargetField`. En Snowflake, en solo lectura con
`RL_BT_UA_TRANSFORM`: las columnas y los valores de octubre de
`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`. El detalle está en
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

## 2 · Tres claves del catálogo sin consulta

Están en `SYNAPSE_METRIC_CATALOG` y no en `MetricRegistry`. Las columnas
existen, medido:

| Clave | Columna | Octubre |
|---|---|---|
| `perf_spend_platforms` | `GROSS_SPEND` de `GLD_ECOMM_DAILY_PERFORMANCE`, sumado | 55 936 |
| `roas_paid_platforms` | `ROAS_PAID_PLATFORMS` | 6,85 |
| `bounce_rate_total` | `BOUNCE_RATE_TOTAL_PCT` | 24,92 |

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
META 100 %». Las tres claves nuevas dan 55 936, 6,85x y 24,92 %.

Gracias.
