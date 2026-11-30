# Para datos · UA MX v4.3: resuelto, y dos cosas de fondo · 2026-11-30

**Medido contra `d1922808` el 2026-11-30**: qué tablas suma el backend para la
inversión por plataforma y de dónde saca la meta de «Ingresos». En Snowflake,
en solo lectura con `RL_BT_UA_TRANSFORM`, sólo con agregados: las dos vistas
de rentabilidad, `GLD_PAID_MEDIA`, `GLD_PRODUCTO_ANALYTICS`,
`SYNAPSE_METRIC_CATALOG` y `MMM_RESULTS_CHANNELS`. El detalle está en
`docs/AUDITORIA-2026-11-30-catalogo-ua-mx-v4.3.md`.

Hola. Gracias por la v4.3: **las tres preguntas quedaron contestadas** y lo
comprobamos. `perf_spend_platforms` y `roas_paid_platforms` están en el
catálogo, el reparto real de octubre es 70,2 / 29,8, y el presupuesto
consolidado (`BUDGET_ADS_FY27_USD`, 225 000) da 99,7 % con `TOTAL_AD_SPEND`.
Con eso le pedimos al backend reponer la meta de «Inversión».

Encontramos dos cosas de fondo y tres detalles.

## 1 · `GLD_PAID_MEDIA` cuenta dos veces 52 946,58 en octubre

Primero, lo que preguntamos el 2026-11-11: los 4,16 M de octubre **no eran
pesos**. Eran `COST_USD` de la tabla, con 3 934 056 de Dailymotion, GCM-Other
y Link Factor. **Ya está corregido**: hoy esas tres suman 19 589. Gracias.

Pero octubre suma 277 258,65, y el duplicado es este:

```sql
SELECT SOURCE_TABLE, IFF(FUENTE LIKE 'MEXICO|%', 'nombre de campaña', 'plataforma') AS fuente,
       COUNT(*) AS filas, ROUND(SUM(COST_USD), 2) AS costo
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_PAID_MEDIA
 WHERE DATE >= '2026-10-01' AND DATE < '2026-11-01'
 GROUP BY 1, 2;
```

| `SOURCE_TABLE` | `FUENTE` es | Filas | Costo |
|---|---|---|---|
| `BRAND_DETALLE_ONLY` | plataforma | 342 | 52 946,58 |
| `CONSOLIDADA` | **nombre de campaña** | 353 | 52 946,58 |
| `CONSOLIDADA` | plataforma | 920 | 171 365,49 |

**Sin las filas cuya fuente es un nombre de campaña, octubre da 224 312,07,
exactamente `TOTAL_AD_SPEND`.** Por ejemplo, «Logan» y
«MEXICO|BRAND|FW26DOTD-LGN-…» suman 12 226,30 cada una.

En la consola sale así: **nombres de campaña en la lista de plataformas y un
total 24 % alto**, en el ROAS por plataforma, la matriz y la composición de la
inversión. ¿Pueden dejar una sola de las dos filas?

## 2 · Hay dos metas de venta, y no coinciden

| Mes | `REV_TARGET` de `GLD_ECOMM_DAILY_PERFORMANCE`, sumado | `TARGET_REVENUE_FY27_USD` |
|---|---|---|
| Septiembre | 1 274 144 | 910 000 |
| Octubre | 397 553 | 1 050 000 |
| Noviembre | 1 047 608 | 2 310 000 |

La tarjeta de «Ingresos» usa hoy la primera. Con la venta de octubre (648 106)
una da 163 % de la meta y la otra 62 %. **¿Cuál es la meta oficial?** Con el
presupuesto las dos bases cierran (plataformas y consolidado); con la venta no
parece una diferencia de base.

## 3 · Tres detalles

1. **El avance a 30 M está dos veces en el catálogo**: `target_pacing_2030` y
   `pacing_annual_30m`, con la misma definición. ¿Cuál queda? El backend ya
   calcula `pacing_annual_30m`.
2. **El rebote del sitio no es igual al de pauta**, y la vista está bien: en
   octubre da 24,92 % (`BOUNCE_RATE_TOTAL_PCT`) contra 17,13 % de pauta. El
   documento pone los dos en 17,13 %; conviene corregir el texto.
3. **`MMM_RESULTS_CHANNELS` no tiene fecha**: son siete filas, una por canal.
   La consola muestra todo por período, así que sin la ventana que modela no
   lo podemos ubicar en ningún mes. ¿Qué período cubre?

Y una pregunta: `MPC_2027_GOLD` está en pesos (`SALES_VALUE_MXN`), y la regla 3
del documento pide la interfaz en USD. ¿Hay una versión en dólares, o no se
usa en Synapse?

Gracias.
