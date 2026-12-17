# Para datos (José) · aplicar en el catálogo lo de la v4.5 · 2026-12-16

**Medido contra `d19eb06` el 2026-12-16**: dónde se usa `media_efficiency_12m`
en el backend (`MetricRegistry`) y en el dashboard de UA MX. En Snowflake, ese
mismo día, en sólo lectura con `RL_BT_UA_TRANSFORM`: `SYNAPSE_METRIC_CATALOG`,
`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`, `GLD_INVENTORY_FORECAST`,
`MMM_RESULTS_CHANNELS` y su `INFORMATION_SCHEMA`. El detalle está en
`docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`. Va por chat.

Hola José, gracias por la respuesta. La medimos hoy y te dejamos cuatro cosas:

**1. El catálogo todavía no tiene los cambios.** `SYNAPSE_METRIC_CATALOG`
sigue en 65 filas: no están `pacing_fy_annual` ni las tres de 12 meses
móviles, sigue `target_pacing_2030`, `ltv_360d` sigue con
`SOURCE = GLD_CUSTOMER_LTV_WINDOWS`, y las BASE del MMM y del pronóstico
siguen diciendo 118 semanas y «12 semanas». ¿Nos avisás cuando estén? El
backend lee la vista, así que hasta entonces no le pedimos nada.

**2. Dos números que no nos cuadran.**
- **MMM:** `MMM_RESULTS_CHANNELS` se creó el 2026-08-24 y no cambió desde
  entonces, así que no puede tener el modelo hasta noviembre 2026. ¿En qué
  tabla está el de 138 semanas?
- **Pronóstico:** la corrida del 12 de agosto proyecta 124 semanas (del
  2026-08-17 al 2028-12-25), no 52. ¿Qué fecha tiene la próxima corrida?

**3. Que `media_efficiency_12m` no salga todavía.** El backend la calcula y
está en el panel de doce meses del dashboard publicado de UA MX. Si sale del
catálogo antes, el panel se queda sin métrica. La dejamos hasta que
`mer_trailing_12m` esté en el catálogo y el panel se pase a ella; ahí te
avisamos para que la saquen.

**4. Falta `VISITS_SHARE_PAID_PCT`.** No existe en
`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` desde que la vista se rehízo el 1 de
diciembre (el 30 de noviembre octubre daba 32,05). Hoy `visits_share_paid_pct`
da error en QA. Siguen `VISITS_PAID` y `TOTAL_SESSIONS`, así que se puede
volver a calcular. ¿La pueden reponer?

Gracias.
