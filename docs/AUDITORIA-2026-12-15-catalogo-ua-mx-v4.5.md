# El catálogo de UA MX v4.5, medido · 2026-12-15

**Qué se midió.** La v4.5 de datos
(`docs/RESPUESTA-2026-12-01-datos-catalogo-ua-mx-v4.5.md`), que llegó el
2026-12-01 y contesta `docs/MENSAJE-2026-12-01-datos-catalogo-ua-mx-v4.4.md`.
Se midió para saber qué métricas de UA se le pueden pedir al backend.

**Cómo se midió.** En Snowflake, con Cortex Code en sólo lectura, el
2026-12-15 a las 11:10 (hora del Pacífico), con rol `RL_BT_UA_TRANSFORM`
verificado con `CURRENT_ROLE()`. Sólo agregados, sobre:

- `SYNAPSE_METRIC_CATALOG` (descripción, conteo y las filas de las claves de
  abajo);
- `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` (de septiembre a diciembre);
- `MMM_RESULTS_CHANNELS` y `GLD_INVENTORY_FORECAST` (descripción y
  agregados).

Del backend, la cabeza de `feature/dynamic-dashboard-backend`, `d19eb06`, con
las claves buscadas en `queries.go` y `schema.go`.

## 1 · Lo que la v4.5 afirma y no se cumple

| La v4.5 dice | Medido | Estado |
|---|---|---|
| `pacing_fy_annual` entra al catálogo, «totalizando exactamente **66 métricas**» | **65 filas**, y `pacing_fy_annual` no está. La columna `PACING_FY_ANNUAL_PCT` sí existe (octubre 95,6) | ✗ |
| El MMM cubre «abril 2024 a noviembre 2026 (138 semanas)» | La fila de `mmm_channel_contribution` dice «118 semanas (2024-01 a 2026-03)». `MMM_RESULTS_CHANNELS` tiene 7 filas, una por canal, y **ninguna columna de fecha** | ✗ |
| `target_pacing_2030` queda como alias de `pacing_annual_30m` | Las dos siguen como filas del catálogo, con el mismo nombre y la misma BASE. Cambia sólo `SOURCE` | ⚠ duplicada |

## 2 · Las métricas de la lista, una por una

| Métrica | En el catálogo | En el backend (`d19eb06`) | Dato |
|---|---|---|---|
| `ltv_registrados` | ✓ | ✓ calculada | — |
| `pacing_annual_30m` | ✓ | ✓ calculada | Octubre 44,61 |
| `aur_total` | ✓ `scalar`, `USD`, fuente `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` | **Sin consulta** | `AUR_TOTAL`: septiembre 35,50 · octubre 41,14 · noviembre 33,34 |
| `ltv_360d` | ✓ `scalar`, `USD`, ventana `cohorte_360d` | **Sin consulta** | `LTV_360D`: septiembre 133,13 · octubre 122,20 · noviembre 114,02 |
| `pacing_fy_annual` | ✗ **no está** | Sin consulta | `PACING_FY_ANNUAL_PCT`: octubre 95,6 |
| Las de 12 meses móviles | ✗ **ninguna clave** contiene `trailing`, `ttm` ni `12m`, salvo `media_efficiency_12m`, que ya existe | — | `REVENUE_TRAILING_12M_USD` octubre 13 383 329 · `SPEND_TRAILING_12M_USD` 1 950 933 · `MER_TRAILING_12M` 6,86 |
| `budget_ads_fy27` | No es clave: es la meta de «Inversión» | `spend` sin meta | `BUDGET_ADS_FY27_USD` octubre 75 974, igual que el 2026-12-01 |
| `target_revenue_fy27` | No es clave | Cubierta: la meta de «Ingresos» lee `REV_TARGET` | `TARGET_REVENUE_FY27_USD` octubre 397 553 = `REV_TARGET` |
| `category_mix` | ✓ `composition` | Sin consulta | Espera el nombre de la venta sin división (producto) |
| `inventory_forecast` | ✓ `series_with_band` | Sin consulta | Última corrida **2026-08-12**; semanas de 2026-07-20 a 2028-12-25, 27 412 filas. El catálogo dice «próximas 12 semanas» |
| MMM | ✓ `mmm_channel_contribution` y `mmm_weekly_contribution` | Sin consulta | Ver §1 |

**Dos detalles de `ltv_360d`**:

- **La cifra de octubre cambió**: 119,57 el 2026-12-01 y 122,20 hoy. Es una
  ventana por cohorte, así que puede seguir moviéndose. No frena el pedido,
  pero no se toma como cifra fija.
- **La fuente del catálogo no es la tabla que se lee.** El mapeo de la v4.5
  dice columna `LTV_360D` de la vista mensual, y la fila del catálogo dice
  `SOURCE = GLD_CUSTOMER_LTV_WINDOWS`. El panel mostraría como procedencia
  una tabla que la consulta no lee. Se le pide a datos que alinee la fila.

## 3 · Qué se pide y qué no

**Al backend, dos claves**: `aur_total` y `ltv_360d`, de la vista mensual. Es
`docs/MENSAJE-2026-12-15-backend-dos-claves-de-ua-v4.5.md`.

**No se piden todavía**:

- `pacing_fy_annual` y las de 12 meses móviles: **no tienen fila en el
  catálogo**, y un panel se ancla a una clave del catálogo. Primero las da de
  alta datos.
- `category_mix`: decide producto.
- La meta de «Inversión» (`budget_ads_fy27`): decide producto qué tarjeta la
  lleva. La columna no cambió desde el 2026-12-01.
- `inventory_forecast` y el MMM: datos tiene que decir si vuelven a correr el
  pronóstico y qué período cubre el MMM.

**A datos** quedan cuatro preguntas: la fila de `pacing_fy_annual` (y las de
12 meses móviles, si van al catálogo), la `SOURCE` de `ltv_360d`, el período
del MMM y si el pronóstico de inventario se vuelve a correr. Es
`docs/MENSAJE-2026-12-15-datos-catalogo-ua-mx-v4.5.md`, que manda el humano.
