# Para el equipo de backend · UA MX v4.5: dos claves con el dato listo · 2026-12-15

**Medido contra `d19eb06` el 2026-12-15**, cabeza de
`feature/dynamic-dashboard-backend`: `aur_total` y `ltv_360d` no están en
`MetricRegistry` ni en `MetricColumnUsage`. En Snowflake, ese mismo día, en
sólo lectura con `RL_BT_UA_TRANSFORM`: las dos tienen fila en
`SYNAPSE_METRIC_CATALOG` y sus columnas tienen cifra en
`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` de septiembre a diciembre. El detalle
está en `docs/AUDITORIA-2026-12-15-catalogo-ua-mx-v4.5.md`.

Hola. Datos entregó la v4.5 del catálogo de UA MX. Lo medimos, y de lo nuevo
hay dos claves que ya se pueden calcular.

## Lo que les pedimos

Registrar dos claves, con el mismo molde que las nueve de `955c5f3`
(`periodScalar` sobre la vista mensual, filtrando por `MES`):

| Clave | Forma | Columna de `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` | Unidad | Septiembre | Octubre | Noviembre |
|---|---|---|---|---|---|---|
| `aur_total` | scalar | `AUR_TOTAL` | USD | 35,50 | 41,14 | 33,34 |
| `ltv_360d` | scalar | `LTV_360D` | USD | 133,13 | 122,20 | 114,02 |

`LTV_360D` es una ventana por cohorte y puede moverse: la cifra de octubre
era 119,57 el 2026-12-01. Para comprobar, se compara contra la vista el mismo
día.

## Lo que no les pedimos todavía

- **`pacing_fy_annual` y las de 12 meses móviles**: la v4.5 dice que
  `pacing_fy_annual` entra al catálogo, pero no tiene fila, y las de 12 meses
  móviles tampoco. Se las pedimos a datos; cuando tengan fila, les avisamos.
- **La meta de «Inversión»** sigue en espera, como acordamos el 1 de
  diciembre.

## Cómo lo comprobamos

Con octubre materializado en QA: `aur_total` da 41,14 y `ltv_360d` la cifra de
`LTV_360D` de ese día.

Gracias.
