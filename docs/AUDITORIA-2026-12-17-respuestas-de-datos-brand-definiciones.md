# Las dos respuestas de datos del 2026-12-17, medidas

Contestan `MENSAJE-2026-12-17-datos-cargar-brand.md` y
`MENSAJE-2026-12-17-datos-cuatro-claves-de-brand.md`. Registradas en
`RESPUESTA-2026-12-17-datos-cargar-brand.md` y
`RESPUESTA-2026-12-17-datos-cuatro-claves-de-brand.md`.

**Cómo se midió.** Snowflake, el 2026-12-17 a la tarde, en sólo lectura con
`RL_BT_UA_TRANSFORM` vía Cortex, sólo agregados, sobre
`DB_BT_UA.BT_UA_MART_ANALYTICS`. Las consultas de base son las de
`AUDITORIA-2026-12-17-consultas-de-brand.md`.

## §1 · Lo que cierra

| Tema | Lo que definen | Medido |
|---|---|---|
| `brand_influence_rate` | Sobre las órdenes del sitio (`ORDERS_TOTAL`) | ✓ 27,15 % en octubre y 18,89 % en noviembre, como medimos |
| `brand_pacing_pct` del mes | Suma de gastos sobre suma de presupuestos | ✓ 83,92 % en octubre |
| El embudo | Desde el carrito; las visitas en su tarjeta | ✓ Es D7.4 |
| El nombre | «Embudo de Conversión de Entrada Brand», sin «Asistido» | Se lee del catálogo cuando carguen |
| Las 577 visitas | Frontera horaria en el tracking, menos del 0,1 % | Aceptado. La tarjeta usa `visits_brand` (614 225) |
| `pacing_fy_annual` | Fila nueva en el catálogo | Falta cargar; ver §3 por la familia |
| `brand_cpm` | Sobre el costo de `FCT_BRAND_DETALLE`, explicado en la BASE | ✓ la definición; la cifra no, ver §2 |

## §2 · Lo que no se reproduce

**El CPM.** Dicen USD 4,23 = 334 877 / 79,1 M impresiones. El mes de
octubre en `FCT_BRAND_DETALLE` tiene **336 310 888** impresiones con
ese mismo costo (334 876,82), y el CPM da **0,9957**. 79,1 M no sale de
ningún corte que hayamos medido; hay que saber de dónde sale.

**El costo por visita.** Dicen 0,48 con las fuentes que tienen visitas.
Medido en octubre, las fuentes con visitas son siete:

| Fuente | Costo (USD) | Visitas |
|---|---|---|
| Facebook | 50 839,86 | 257 931 |
| Google | 27 368,55 | 45 857 |
| Criteo | 0 | 12 |
| GCM-Other | 8 219,48 | 3 |
| Pinterest | sin costo | 2 |
| Friends Media | 1,29 | 2 |
| Thanks to You | 0 | 1 |

Con las siete da **0,2845**; sin GCM-Other, que pone 8 219 de costo con 3
visitas, **0,2574**. Ninguna da 0,48.

## §3 · Lo que todavía no está, o no encaja

- **El catálogo sigue en 65 filas** con una sola clave Brand y sin
  `pacing_fy_annual`. Dicen que cargan de inmediato.
- **Ninguna columna nueva existe todavía**: ni
  `BRAND_TARGET_SHARE_ANNUAL_PCT` ni `PACING_ADJUSTED_PCT` ni el estado del
  semáforo, en ninguna tabla del esquema.
- **`Daily Motion` y `Dailymotion` siguen siendo dos fuentes.**
- **La familia `financial` no existe.** El catálogo usa `media` (29),
  `demand` (27), `customer` (8) e `inventory` (1), y el front pinta con la
  rampa de la familia que llega. Una familia que no tiene rampa no tiene
  color. `pacing_fy_annual` tiene que ir en una de las que hay.
- **La meta de 64,4 % no dice de qué share es.** Hay dos en la pestaña:
  73,8 % sobre plataformas y 70,2 % consolidado. Tampoco va como línea en
  un gráfico: en la pestaña los dos shares son tarjetas, y una meta ahí se
  muestra como «% DE LA META» debajo de la cifra.
- **El embudo tiene dos BASE distintas** en las dos respuestas. La de la
  segunda, desde el carrito, es la que corresponde a D7.4.

## §4 · Lo que sigue

Un mensaje corto a datos con §2 y §3:
`MENSAJE-2026-12-17-datos-cpm-costo-por-visita-y-familia.md`. Con el
catálogo cargado se miden las filas contra
`AUDITORIA-2026-12-17-consultas-de-brand.md`, y se escribe F7.2.

## §5 · La respuesta al mensaje, el mismo día: todo cierra

Registrada en `RESPUESTA-2026-12-17-datos-cpm-costo-por-visita-y-familia.md`.
Contrastada con las mediciones de §2 y §3:

| Tema | Lo que definen | Contra lo medido |
|---|---|---|
| `brand_cpm` | El total de `FCT_BRAND_DETALLE`, sin filtro: 0,9957. Los 79,1 M eran sólo display | ✓ es lo medido |
| `brand_cost_per_visit` | Las fuentes con visitas, GCM-Other incluido: 0,2845 | ✓ es lo medido. Dicen «Facebook, Google, GCM-Other», y entran también cuatro fuentes con 1 a 12 visitas y costo casi nulo: no mueve la cifra |
| Familia de `pacing_fy_annual` | `media` | ✓ existe |
| Meta de 64,4 % | De `brand_share_spend_total` (70,2 % en octubre), como «% DE LA META»: 109 % | ✓ encaja con la tarjeta |
| BASE del embudo | La que arranca en el carrito | ✓ D7.4 |

**Medido a las 14:30 del 2026-12-17, todavía no cargaron**: el catálogo
sigue en 65 filas con una de Brand, sin `pacing_fy_annual`, y no existe
ninguna de las tres columnas nuevas (`BRAND_TARGET_SHARE_ANNUAL_PCT`,
`PACING_ADJUSTED_PCT`, `PACING_STATUS`). Avisan ellos: **lo que sigue es
esperar, no volver a pedirlo.** Con la carga se miden las 21 filas contra
`AUDITORIA-2026-12-17-consultas-de-brand.md` y se escribe F7.2, que lleva
además la meta en `brand_share_spend_total` y el estado del pacing.
