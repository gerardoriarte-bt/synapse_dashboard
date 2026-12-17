# Para datos (José) · antes de cargar las filas de Brand · 2026-12-16

**Medido contra `5a09ce6` el 2026-12-16**: el backend emite el embudo como
forma `flow` (`transform_v11.go`) y calcula `pacing_annual_30m`
(`queries.go`). En Snowflake, esa tarde, en sólo lectura con
`RL_BT_UA_TRANSFORM`: `SYNAPSE_METRIC_CATALOG` (65 filas, sin cambios desde
el 2026-09-15), `VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING`,
`GLD_BRAND_BUDGET`, `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`,
`GLD_ECOMM_PROFITABILITY_DAILY` y `FB_BRAND_LIFT`. El detalle está en
`docs/AUDITORIA-2026-12-16-respuestas-de-datos-brand.md`. Va por chat.

Hola José, gracias por las dos respuestas. Visitas pagadas queda claro
(39,06 % y 57,63 %); esperamos tu aviso para volver a medir. Las filas de
Brand están muy completas. Antes de que las carguen:

## 1 · Tres campos que no cargarían bien

- **El embudo (`brand_funnel_journey`)**: `SHAPE` = `flow`, no `funnel`. Es
  la forma que el backend emite para etapas; `funnel` es cómo la dibujamos
  nosotros. `UNIT` va vacía: las etapas cuentan cosas distintas.
- **`SEMANTIC_DIRECTION`**: con los tres textos que ya tiene el catálogo,
  `MÁS ALTO = MEJOR`, `MÁS BAJO = MEJOR` y `NEUTRAL / INFORMATIVO`. La
  consola muestra el texto tal cual.
- **`BASE` y `MEASUREMENT_WINDOW`** en todas las filas. Ahora están sólo las
  BASE de las dos del share. En las asistidas y la last-touch, la BASE dice
  qué modelo de atribución usa.

## 2 · ¿Qué cuenta el embudo?

En `VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING`, octubre da:

| Visitas | Agregados al carrito | Inicios de pago | Órdenes |
|---|---|---|---|
| 1 734 392 | 101 419 | 16 493 | 6 410 |

Las visitas superan las sesiones totales del sitio (1 422 949), y las 6 410
órdenes no son ni las 1 740 influenciadas ni las 416 last-touch. ¿Qué cuenta
la vista? Lo necesitamos para la BASE del embudo.

## 3 · ¿El pacing es del mes o de la campaña?

`PCT_SPENT` de `GLD_BRAND_BUDGET` es el gasto de toda la campaña sobre su
presupuesto neto, repetido en cada mes (FW26DOTD: 0,8293 en septiembre y en
octubre, = 118 898 / 143 373). Los umbrales hablan de pacing mensual, y así
una campaña recién empezada sale en crítico (FW26FLAGFOOTBALL, del 24-11 al
23-12, marca 0,08). ¿Cuál es la fórmula de `brand_pacing_pct`: qué gasto,
sobre qué presupuesto, prorrateado o no? ¿Y en fracción o en por ciento?

## 4 · La meta y el pacing anual

- `BRAND_TARGET_SHARE_ANNUAL_PCT`: mejor `64.4` que `0.644`, para que esté
  en la misma escala que `BRAND_SHARE_PCT` (73,8).
- La meta es $1,932 M sobre $3,00 M, y el pacing anual va sobre $14,0 M.
  ¿Cuál es el presupuesto anual de medios?
- `pacing_fy_annual` no está en el catálogo; la que hay es
  `pacing_revenue_fy27`. ¿Es esa?
- Si la meta de 30 M queda de baja, ¿sacan las filas `pacing_annual_30m` y
  `target_pacing_2030`? Le avisamos al backend para que saque su consulta.

Los umbrales y la fecha del Brand Lift ya los tomamos así.

Gracias.
