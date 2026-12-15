# Para datos · UA MX v4.5: cuatro puntos del catálogo · 2026-12-15

**Medido contra `d19eb06` el 2026-12-15**: qué claves del catálogo calcula el
backend. En Snowflake, ese mismo día, en sólo lectura con
`RL_BT_UA_TRANSFORM` y sólo con agregados: `SYNAPSE_METRIC_CATALOG`,
`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`, `MMM_RESULTS_CHANNELS` y
`GLD_INVENTORY_FORECAST`. El detalle está en
`docs/AUDITORIA-2026-12-15-catalogo-ua-mx-v4.5.md`.

Hola. Gracias por la v4.5. Con ella le pedimos al backend `aur_total` y
`ltv_360d`: tienen fila en el catálogo y cifra en la vista mensual.

Al medirla encontramos cuatro cosas que el documento da por hechas y el
catálogo no tiene todavía. Cada punto lleva la consulta con la que lo vimos.

## 1 · `pacing_fy_annual` no está en el catálogo

La v4.5 dice que entra «totalizando exactamente 66 métricas». El catálogo
tiene **65**, y `pacing_fy_annual` no es una de ellas. La columna sí existe:
`PACING_FY_ANNUAL_PCT` da 95,6 en octubre.

```sql
SELECT COUNT(*) FROM DB_BT_UA.BT_UA_MART_ANALYTICS.SYNAPSE_METRIC_CATALOG;
-- 65
SELECT METRIC_KEY FROM DB_BT_UA.BT_UA_MART_ANALYTICS.SYNAPSE_METRIC_CATALOG
 WHERE METRIC_KEY = 'pacing_fy_annual';
-- 0 filas
```

**Lo que pedimos**: la fila de `pacing_fy_annual`. Sin ella no hay panel que
se pueda anclar a la métrica.

## 2 · Las de 12 meses móviles no tienen clave

`REVENUE_TRAILING_12M_USD`, `SPEND_TRAILING_12M_USD` y `MER_TRAILING_12M`
tienen cifra (octubre: 13 383 329, 1 950 933 y 6,86), pero ninguna clave del
catálogo las nombra. La única de 12 meses es `media_efficiency_12m`, que ya
existía.

```sql
SELECT METRIC_KEY FROM DB_BT_UA.BT_UA_MART_ANALYTICS.SYNAPSE_METRIC_CATALOG
 WHERE METRIC_KEY ILIKE ANY ('%trailing%', '%ttm%', '%12m%');
-- media_efficiency_12m
```

**Lo que preguntamos**: ¿van al catálogo? Si van, necesitamos su clave y su
fila, como las demás. Si `media_efficiency_12m` es la misma cifra que
`MER_TRAILING_12M`, dígannos cuál vale.

## 3 · La fuente de `ltv_360d`

El mapeo de la v4.5 lee `LTV_360D` de la vista mensual, y la fila del
catálogo dice `SOURCE = GLD_CUSTOMER_LTV_WINDOWS`. El panel muestra como
procedencia lo que dice `SOURCE`, así que diría una tabla que la consulta no
lee.

```sql
SELECT METRIC_KEY, SOURCE, MEASUREMENT_WINDOW
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.SYNAPSE_METRIC_CATALOG
 WHERE METRIC_KEY = 'ltv_360d';
-- ltv_360d · GLD_CUSTOMER_LTV_WINDOWS · cohorte_360d
```

**Lo que pedimos**: que la fila diga de dónde sale la cifra. Y una pregunta:
octubre daba 119,57 el 1 de diciembre y hoy 122,20. ¿Hasta cuándo se mueve
un mes?

## 4 · El MMM y el pronóstico de inventario

**El MMM.** La v4.5 dice que cubre de abril 2024 a noviembre 2026
(138 semanas). La fila de `mmm_channel_contribution` dice 118 semanas, de
2024-01 a 2026-03, y `MMM_RESULTS_CHANNELS` tiene 7 filas, una por canal, sin
columna de fecha.

```sql
SELECT COUNT(*) FROM DB_BT_UA.BT_UA_MART_ANALYTICS.MMM_RESULTS_CHANNELS;
-- 7 · columnas: CHANNEL, SPEND, ROAS_MODEL, …, BOOTSTRAP_P975 (ninguna de fecha)
```

**¿Cuál de los dos períodos vale?** El que vale tiene que quedar en la BASE
de la fila.

**El pronóstico de inventario** sigue con la corrida del 12 de agosto, y la
fila del catálogo dice «próximas 12 semanas desde la última ejecución».

```sql
SELECT MAX(RUN_DATE), MIN(FORECAST_WEEK), MAX(FORECAST_WEEK), COUNT(*)
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_INVENTORY_FORECAST;
-- 2026-08-12 07:12:24 · 2026-07-20 · 2028-12-25 · 27 412
```

**¿Se va a volver a correr?** Con una corrida de agosto, «las próximas 12
semanas» ya pasaron.

## Un detalle

`target_pacing_2030` y `pacing_annual_30m` siguen siendo dos filas con el
mismo nombre y la misma BASE. Usamos `pacing_annual_30m`, como dice la v4.5;
si `target_pacing_2030` es sólo un alias, puede salir del catálogo.

Gracias.
