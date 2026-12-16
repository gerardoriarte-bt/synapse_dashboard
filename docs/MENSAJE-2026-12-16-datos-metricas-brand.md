# Para datos (José) · lo que nos falta para la pestaña Brand · 2026-12-16

**Medido contra `5a09ce6` el 2026-12-16**: el backend calcula
`brand_spend_total` y ninguna otra clave de Brand (`queries.go`); del front, el
embudo va sobre la forma `flujo` que el backend ya emite. En Snowflake, ese
mismo día, en sólo lectura con `RL_BT_UA_TRANSFORM`: `SYNAPSE_METRIC_CATALOG`,
`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`, `GLD_ECOMM_METRICS_DAILY`,
`VW_PBI_BRAND_ATTRIBUTION_JOURNEY`, `FB_BRAND_LIFT` y `FCT_BRAND_DETALLE`. El
detalle está en §7 de `docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`
y el plan en `plan-fase-7.md`. Va por chat.

Hola José, gracias por el inventario de Brand. Lo medimos y las cifras se
reproducen todas. Vamos a armar la pestaña que proponen en el §8, con los
nueve bloques. Para eso nos falta esto:

## 1 · Las filas del catálogo

Hoy sólo `brand_spend_total` tiene fila. Necesitamos la de cada clave de la
pestaña, con todos los campos (`NAME`, `FAMILY`, `LAYER`, `SOURCE`, `BASE`,
`UNIT`, `SEMANTIC_DIRECTION`, `MIN_GRAIN`, `DIMENSIONS`,
`MEASUREMENT_WINDOW`), y el `MIN_GRAIN` igual al grano nativo de su documento:

| Bloque | Claves |
|---|---|
| Tarjetas | las dos del share (punto 2), `brand_assisted_revenue_30d`, `brand_influence_rate` |
| Ventanas de asistencia | `brand_assisted_orders_7d`, `_30d`, `_90d` |
| Medios por plataforma | `brand_impressions`, `brand_cpm`, `brand_ctr`, `brand_cost_per_visit`, con `FUENTE` en `DIMENSIONS` |
| Presupuesto | `brand_pacing_pct`, con la campaña en `DIMENSIONS` |
| Embudo | una clave para el embudo Brand: visitas → agregados al carrito → inicios de pago → órdenes |
| Brand Lift | `brand_lift_ad_recall`, `brand_lift_favorability`, `brand_lift_purchase_intent` |
| Last-touch | `revenue_brand`, `orders_brand`, `visits_brand`, `mer_brand`, `cvr_brand` |

Si alguna cambia de nombre al publicarse, no hay problema: avísennos cuál.

## 2 · El share de Brand: dos claves, no una

Hay dos cifras y las dos son correctas: tienen el mismo Brand arriba (157 469
en octubre) y cuentan distinto Performance abajo. Queremos mostrar las dos,
cada una con una BASE que diga qué mide:

| | Performance que suma | Octubre | Noviembre |
|---|---|---|---|
| Sobre Performance de plataformas (`BRAND_SHARE_PCT` de la vista mensual) | `GROSS_SPEND`, 55 936 en octubre | 73,8 % | 35,5 % |
| Sobre Performance consolidado | `COST_PERFORMANCE_CONSOLIDADO` de la diaria | 70,2 % | 31,98 % |

```sql
SELECT DATE_TRUNC('month', DATE) AS MES,
       ROUND(SUM(COST_BRAND_CONSOLIDADO) * 100
             / NULLIF(SUM(COST_BRAND_CONSOLIDADO) + SUM(COST_PERFORMANCE_CONSOLIDADO), 0), 2) AS SHARE
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_ECOMM_METRICS_DAILY
 WHERE DATE >= '2026-10-01' AND DATE < '2026-12-01'
 GROUP BY 1 ORDER BY 1;
-- 2026-10 · 70.2   2026-11 · 31.98
```

Lo mismo con asistida y last-touch: van juntas en la pestaña, y la BASE de
cada una tiene que decir qué modelo de atribución usa. En octubre son 1 477
órdenes asistidas a 30 días contra 416 last-touch.

## 3 · Tres definiciones

- **Influenciadas y asistidas a 90 días dan lo mismo** en octubre (1 740) y
  noviembre (3 309), como ustedes señalan. Si son la misma, publiquen una sola.
- **La meta de 64,4 %**: la BASE de `brand_spend_total` la menciona, pero no
  encontramos una columna con ese valor. ¿Dónde está? La necesitamos para la
  línea de meta del mix.
- **Los umbrales** de asistidas, share y pacing. Si no los van a definir,
  dígannos y esos paneles van sin semáforo.

## 4 · El Brand Lift

El último estudio es de mayo de 2026 (`REPORT_MONTH`, 38 meses desde abril
2023). ¿Cuándo es el próximo? La tarjeta va a mostrar la fecha del estudio
mientras tanto.

Gracias.
