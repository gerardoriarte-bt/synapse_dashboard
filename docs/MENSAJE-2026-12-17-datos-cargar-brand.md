# Para datos (José) · pueden cargar Brand, con tres detalles · 2026-12-17

**Medido contra `5a09ce6` el 2026-12-17**: el backend no transporta el
avance temporal de una campaña en ningún campo, y el front no calcula cifras
que no le llegan. En Snowflake, en sólo lectura con `RL_BT_UA_TRANSFORM`,
`VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING`, `GLD_ECOMM_METRICS_DAILY`,
`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` y `SYNAPSE_METRIC_CATALOG` (65
filas, todavía sin cargar). El detalle está en
`docs/AUDITORIA-2026-12-17-respuesta-final-de-brand.md`. Va por chat.

Hola José, gracias. Los tres campos quedan bien y el embudo con
`SCOPE_STRATEGY = 'BRAND'` se reproduce (614 802 → 6 823 → 1 187 → 416 en
octubre). **Pueden cargar.** Tres detalles:

## 1 · El nombre del embudo

Se llama «Embudo de Conversión **Asistido** por Brand», pero cuenta sesiones
que entraron por Brand: sus 416 órdenes son las last-touch, no las asistidas.
Como las dos atribuciones van juntas en la pestaña, ¿lo pueden cargar como
«Embudo de Conversión de Entrada Brand» o similar, sin «Asistido»?

De paso: las visitas del embudo (614 802) y `VISITS_BRAND` de la diaria
(614 225) difieren en 577 en octubre. No bloquea; sólo para que lo sepan.

## 2 · El semáforo del pacing

Nos proponen ponderar en el front por los días transcurridos. El front sólo
dibuja lo que llega del backend, y el avance temporal de la campaña no viaja
en ningún campo. Dos opciones:

- Una columna con el **pacing ajustado** (gasto sobre presupuesto, dividido
  por la fracción de días transcurridos de la campaña), y los umbrales sobre
  ella.
- O el pacing **sin semáforo**: la cifra y la vigencia de la campaña.

¿Cuál prefieren?

## 3 · La meta de 64,4 %

Con «no se publican metas proyectadas», ¿la meta anual del share sigue? Si
sigue, necesitamos `BRAND_TARGET_SHARE_ANNUAL_PCT` en la vista mensual, en
escala 0–100 (`64.4`). Si no, el mix va sin línea de meta.

Avísennos cuando carguen y medimos. Gracias.
