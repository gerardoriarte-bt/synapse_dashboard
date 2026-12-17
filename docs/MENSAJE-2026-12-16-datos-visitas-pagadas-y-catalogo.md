# Para datos (José) · visitas pagadas y el catálogo · 2026-12-16

**Medido contra `5a09ce6` el 2026-12-16**: el backend ya lee
`VISITS_SHARE_PAID_PCT` de la vista mensual (`queries.go`), así que basta con
que la columna exista. En Snowflake, ese mismo día a las 07:37 (hora del
Pacífico), en sólo lectura con `RL_BT_UA_TRANSFORM`:
`SYNAPSE_METRIC_CATALOG` y `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`. El
detalle está en §6 de `docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`.
Va por chat.

Hola José, gracias por las dos respuestas. El MMM y el pronóstico ya nos
cuadran, y las cifras de Brand se reproducen todas. Nos quedan dos cosas:

**1. ¿Cuál es la cifra de visitas pagadas?** Nos dicen octubre 32,05 %
(641 402 / 2 001 472), pero ese es el valor de la vista anterior al 1 de
diciembre. Con la fórmula que nos pasan, sobre la vista de hoy, da otra cosa:

| Mes | `VISITS_PAID` | `TOTAL_SESSIONS` | Da |
|---|---|---|---|
| Octubre | 555 845 | 1 422 949 | 39,06 % |
| Noviembre | 1 225 744 | 2 127 063 | 57,63 % |

¿Cuál vale? Necesitamos saberlo para comparar en QA cuando la columna vuelva.

**2. Todavía no vemos los cambios en Snowflake.** A las 07:37 el catálogo
seguía en 65 filas (sin las cuatro claves nuevas, con la fuente vieja de
`ltv_360d` y los textos de 118 y «12 semanas»), y `VISITS_SHARE_PAID_PCT`
seguía sin existir. Si ya corrieron el cambio después, ¿nos avisás y
volvemos a medir?

Gracias.
