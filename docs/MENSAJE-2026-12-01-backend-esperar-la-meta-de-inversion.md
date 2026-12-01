# Para el equipo de backend · esperen con la meta de «Inversión» · 2026-12-01

**Medido contra `d1922808` el 2026-12-01**, leyendo
`internal/core/dashboard/snowflake/queries.go`: de dónde salen `spend`,
`bounce_rate_paid` y la meta de «Ingresos». En Snowflake, en solo lectura con
`RL_BT_UA_TRANSFORM`: `BUDGET_ADS_FY27_USD`, `TARGET_REVENUE_FY27_USD` y
`BOUNCE_RATE_PAID_PCT` de `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`, comparados
con lo medido el 2026-11-30. El detalle está en
`docs/AUDITORIA-2026-12-01-catalogo-ua-mx-v4.4.md`.

Hola. Una corrección al mensaje de ayer
(`MENSAJE-2026-11-30-backend-catalogo-ua-mx-v4.3.md`) y un aviso.

## 1 · No repongan todavía la meta de «Inversión»

Ayer les pedimos que la meta de `spend` salga de `BUDGET_ADS_FY27_USD`.
**Esa columna cambió de valor de un día para otro**:

| Octubre | El 2026-11-30 | El 2026-12-01 |
|---|---|---|
| `BUDGET_ADS_FY27_USD` | 225 000 | **75 974** (lo mismo que `BUDGET_TARGET` sumado) |
| `PACING_ADS_FY27_PCT` | 99,7 | **295,2** |

Con la tabla de hoy, la tarjeta mostraría «% DE LA META 295 %», el defecto
que sacaron en `ccef94f`. **Dejen `spend` sin meta, como está**, hasta que
datos confirme la columna. Se lo estamos preguntando hoy.

El punto 2 de ayer (las nueve claves) sigue en pie: esas columnas no
cambiaron.

## 2 · Aviso: el rebote de pauta quedó vacío en la vista mensual

`bounce_rate_paid` lee `BOUNCE_RATE_PAID_PCT` de
`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`, y hoy esa columna está en `NULL`
en las 60 filas. En la vista diaria sigue con dato. **No les pedimos cambiar
nada**: es de datos y ya se lo decimos. Se los contamos para que, si el panel
sale sin cifra después de materializar, sepan por qué.

## 3 · Lo que ya no hace falta

La meta de «Ingresos»: `TARGET_REVENUE_FY27_USD` ahora coincide con
`REV_TARGET`, que es la que ya usan. **No hay nada que cambiar.**

Gracias.
