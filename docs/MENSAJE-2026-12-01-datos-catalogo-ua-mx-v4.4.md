# Para datos · UA MX v4.4: tres columnas que cambiaron, y lo pendiente · 2026-12-01

**Medido contra `d1922808` el 2026-12-01**: de qué columnas lee el backend la
inversión, la meta de «Ingresos» y el rebote de pauta, y qué claves del
catálogo tienen consulta. En Snowflake, en solo lectura con
`RL_BT_UA_TRANSFORM`, sólo con agregados: las vistas de rentabilidad mensual
y diaria, `GLD_ECOMM_DAILY_PERFORMANCE`, `GLD_PAID_MEDIA`,
`SYNAPSE_METRIC_CATALOG`, `GLD_INVENTORY_FORECAST`,
`GLD_CUSTOMER_LTV_WINDOWS` y `MMM_RESULTS_CHANNELS`. El detalle está en
`docs/AUDITORIA-2026-12-01-catalogo-ua-mx-v4.4.md`.

Hola. Gracias por la v4.4. Las métricas de 12 meses móviles, el LTV a 360
días y el pronóstico de inventario con su banda están, y lo comprobamos.

Pero **entre ayer y hoy cambiaron tres columnas**, y el documento sigue
describiendo los valores de ayer.

## 1 · Tres columnas que cambiaron

**`BUDGET_ADS_FY27_USD`** (`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`):

| Octubre | Ayer | Hoy |
|---|---|---|
| `BUDGET_ADS_FY27_USD` | 225 000 | 75 974 |
| `PACING_ADS_FY27_PCT` | 99,7 % | 295,2 % |

Hoy vale lo mismo que `BUDGET_TARGET` sumado (75 974), que es la base de
plataformas, y se divide por `TOTAL_AD_SPEND` (224 312), que es la
consolidada. El documento sigue diciendo 225 000 y 99,7 %. **¿Cuál es el
valor correcto?** Le pedimos al backend que espere hasta saberlo.

**`TARGET_REVENUE_FY27_USD`**: ahora coincide con `REV_TARGET` sumado
(octubre 397 553; ayer 1 050 000). Entendemos que es la respuesta a cuál meta
de venta vale, y nos sirve. **Pero los nueve meses de FY27 suman 7 656 784**,
y la BASE de `pacing_revenue_fy27` habla de una meta anual de 14 M. ¿La meta
anual es 14 M o la suma de la columna?

**`BOUNCE_RATE_PAID_PCT`** está en `NULL` en las 60 filas de la vista
mensual; en la diaria sigue con dato. Ayer octubre daba 17,13 %. Synapse lee
la mensual, así que el panel se queda sin cifra. Y `BOUNCE_RATE_TOTAL_PCT` de
octubre pasó de 24,92 % a 30,37 %.

## 2 · Lo de ayer que sigue pendiente

1. **`GLD_PAID_MEDIA` sigue contando dos veces 52 946,58 en octubre** (las
   filas de `CONSOLIDADA` cuya `FUENTE` es un nombre de campaña). Es lo que
   más se nota en la consola: nombres de campaña entre las plataformas y la
   inversión 24 % alta. La consulta está en el mensaje de ayer.
2. **`target_pacing_2030` y `pacing_annual_30m`** siguen las dos en el
   catálogo, con el mismo nombre. ¿Se borra `target_pacing_2030`?
3. **`MMM_RESULTS_CHANNELS` sigue sin fecha.** ¿Qué período cubre?
4. **`MPC_2027_GOLD` en pesos**: ¿hay versión en dólares?

## 3 · Detalles del documento

1. **El catálogo tiene 65 métricas, no 66** (45 / 6 / 14 por dirección). Falta
   `pacing_fy_annual`, que el mapeo del §4 lista.
2. **«Brand 64.4% [$157,469]»**: 157 469 es el 70,2 % de octubre
   (`BRAND_SHARE_PCT`). El 64,4 % es la meta del plan.
3. **`ratio_ltv_cac_360d`**: la BASE dice «Meta: ≥ 3.50x» y la función del
   §6 pinta verde desde 3,0. ¿Cuál vale?
4. **El pronóstico de inventario** tiene la última corrida el 2026-08-12. ¿Se
   va a volver a correr? Un pronóstico de hace tres meses no lo podemos
   mostrar como vigente.
5. **`annual_active_buyers`**: no encontramos la columna en la vista mensual.
   ¿De dónde sale?

Gracias.
