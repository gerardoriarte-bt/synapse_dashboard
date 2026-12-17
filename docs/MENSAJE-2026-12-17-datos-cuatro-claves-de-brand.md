# Para datos (José) · cuatro claves de Brand para aclarar · 2026-12-17

**Medido contra `5a09ce6` el 2026-12-17**: el backend todavía no calcula
ninguna de estas claves (`queries.go`), así que la definición se fija ahora.
En Snowflake, ese día, en sólo lectura con `RL_BT_UA_TRANSFORM`: las 21
consultas de la pestaña Brand, octubre y noviembre, sobre
`VW_PBI_BRAND_ATTRIBUTION_JOURNEY`, `FCT_BRAND_DETALLE`, `GLD_BRAND_BUDGET`,
`GLD_ECOMM_METRICS_DAILY` y `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`. El
detalle, con el SQL de cada una, está en
`docs/AUDITORIA-2026-12-17-consultas-de-brand.md`. Va por chat.

Hola José. Corrimos las consultas de las 21 claves de Brand y se calculan
todas. Cuatro dan dos cifras posibles, y antes de pedírselas al backend
necesitamos saber cuál vale:

## 1 · `brand_influence_rate`: ¿sobre qué órdenes?

La BASE dice «órdenes totales del sitio», pero la vista de atribución no las
trae todas:

| Mes | Influenciadas | Sobre las órdenes de la vista | Sobre las del sitio (`ORDERS_TOTAL` de la diaria) |
|---|---|---|---|
| Octubre | 1 740 | 32,17 % (de 5 408) | 27,15 % (de 6 410) |
| Noviembre | 3 309 | 23,20 % (de 14 264) | 18,89 % (de 17 520) |

¿Cuál es?

## 2 · `brand_cpm`: ¿qué costo cuenta `FCT_BRAND_DETALLE`?

Su costo no es la inversión Brand que usa el share:

| Mes | `COST_USD` de `FCT_BRAND_DETALLE` | `SPEND_BRAND` |
|---|---|---|
| Octubre | 334 877 | 157 469 |
| Noviembre | 64 906 | 84 667 |

En la misma pestaña van el share y el CPM, así que conviene que hablen del
mismo gasto, o que la BASE del CPM diga cuál es.

## 3 · `brand_cost_per_visit`: sólo algunas fuentes traen visitas

En octubre, de las ocho fuentes con más impresiones sólo Facebook y Google
traen visitas; MGID, DV360, RTB House, TikTok, Daily Motion y TapTap no. Dividir todo el costo por esas
visitas infla el total (1,10 en octubre). ¿Se calcula sólo con las fuentes
que tienen visitas? Además, `Daily Motion` y `Dailymotion` aparecen como dos
fuentes distintas.

## 4 · `brand_pacing_pct`: ¿hay una cifra del mes?

Es una fila por campaña, y en la pestaña va como tabla. Si además quieren una
cifra del mes, ¿es la suma de gastos sobre la suma de presupuestos de las
campañas activas (83,92 % en octubre)? El semáforo sigue esperando la
respuesta del mensaje anterior.

## Dos avisos

- **El embudo arranca en el carrito.** Con las visitas, la caída del primer
  paso es del 99 % y no se ve nada debajo. Las visitas Brand van en su propia
  tarjeta, al lado. La fila del embudo puede quedar como está; su BASE
  debería decir «desde que se agrega al carrito».
- **`PACING_FY_ANNUAL_PCT` ya está en la vista mensual** (95,6 % en
  octubre). Es la de `pacing_fy_annual`, que nos dijeron vigente; si la
  quieren en la consola, le falta su fila en el catálogo.

Gracias.
