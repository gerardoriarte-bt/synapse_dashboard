# QA con `9f8ad91` desplegado, y los meses cargados · 2026-12-17

El backend avisó el 2026-12-17 que desplegó `9f8ad91` (los cuatro rótulos y
`4c8d39d`). Lo pide `MENSAJE-2026-12-16-backend-desplegar-4c8d39d.md`.

**Cómo se midió.** En QA, con la sesión del humano abierta en el navegador,
leyendo la API de consola (`/config/me`, `/config/catalog`, `/config/tabs`,
`POST /config/panels:batch`). Contra Snowflake, en sólo lectura con
`RL_BT_UA_TRANSFORM`, `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`. QA no expone
su versión: el despliegue se comprueba por el efecto, el rótulo nuevo.

## §1 · Antes de cargar: las cifras eran de antes del despliegue

El AOV de pauta (`aov_paid`) es la única de las cuatro claves que está en un
panel publicado, en «Performance Campaigns». A las 15:00 del 17:

| Mes | Estado | Cifra | Rótulo | Calculada |
|---|---|---|---|---|
| Octubre | `BLOCKED` | — | — | 2026-11-30 |
| Noviembre | `AVAILABLE` | 99,38 | «USD · TOTAL» | 2026-12-17 03:04 UTC |
| Diciembre | `AVAILABLE` | 81,23 | «USD · TOTAL» | 2026-12-17 03:03 UTC |

Y en los 29 paneles del dashboard de UA MX, de diciembre de 2025 a septiembre
de 2026 había **12 bloqueados por mes**, y 3 en octubre.

## §2 · La carga

**Autorizada por el humano el 2026-12-17** («carga los meses que sean
necesarios»). Desde Salud de feeds → «Cargar meses», de enero a noviembre de
2026 y diciembre de 2025. Diciembre de 2026 no: lo recalcula la carga
programada.

| Mes | Disponibles | Bloqueadas | Errores | Preservadas |
|---|---|---|---|---|
| 2026-01 | 64 | 11 | 4 | 1 |
| 2026-02 | 64 | 11 | 4 | 1 |
| 2026-03 | 64 | 11 | 4 | 1 |
| 2026-04 | 62 | 13 | 4 | 1 |
| 2026-05 | 62 | 13 | 4 | 1 |
| 2026-06 | 63 | 12 | 4 | 1 |
| 2026-07 | 63 | 12 | 4 | 1 |
| 2026-08 | 62 | 13 | 4 | 1 |
| 2026-09 | 62 | 13 | 4 | 1 |
| 2026-10 | 62 | 13 | 4 | 3 |
| 2026-11 | 63 | 12 | 4 | 3 |

Entre las 15:22 y las 15:36 (hora de Colombia), un mes por minuto y medio.
Diciembre de 2025 también terminó. **Los 4 errores no son nuevos**: las
cargas programadas de los días anteriores ya daban 4. Ninguno cae en un panel
del dashboard, y el historial sólo trae el conteo, no qué métricas son.

## §3 · Después de cargar

**Los 29 paneles del dashboard de UA MX quedan `AVAILABLE` en los 13 meses**,
de diciembre de 2025 a diciembre de 2026: no queda ninguno bloqueado.

**El rótulo nuevo llegó**, y es lo que confirma que QA corre `9f8ad91`:

| Mes | `aov_paid` en QA | Snowflake | Rótulo |
|---|---|---|---|
| Octubre | 101,71 | 101,71 | «USD · POR ORDEN» |
| Noviembre | 99,38 | 99,38 | «USD · POR ORDEN» |
| Diciembre | 81,23 | 81,68 | «USD · TOTAL» · calculado a las 03:03 UTC, antes del despliegue; lo recalcula la carga programada |

De diciembre de 2025 a noviembre de 2026 los doce meses traen «USD · POR
ORDEN».

## §4 · Lo que no se pudo mirar

**`aur_total`, `ltv_360d` y `rpv_paid` no están en ningún panel publicado**,
así que la consola no los sirve y no se pueden leer desde la API sin agregarlos
a un borrador. En Snowflake, el 2026-12-17:

| Mes | `aur_total` | `ltv_360d` | `rpv_paid` |
|---|---|---|---|
| Octubre | 41,14 | 122,65 | 0,69 |
| Noviembre | 33,34 | 114,86 | 0,99 |

**`ltv_360d` de octubre cambió**: el 16 daba 122,28 y el 17 da 122,65. Es una
vista de cohorte, y cambia mientras la cohorte madura.
