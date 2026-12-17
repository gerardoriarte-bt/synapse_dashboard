# Para datos (José) · dos cifras que no reproducimos y tres detalles antes de cargar · 2026-12-17

**Medido contra `3745393` el 2026-12-17**: el backend no calcula todavía
ninguna clave Brand. En Snowflake, esa tarde, en sólo lectura con
`RL_BT_UA_TRANSFORM`: `SYNAPSE_METRIC_CATALOG` (65 filas, una de Brand),
`INFORMATION_SCHEMA.COLUMNS` del esquema y `FCT_BRAND_DETALLE` de octubre.
El detalle está en `docs/AUDITORIA-2026-12-17-respuestas-de-datos-brand-definiciones.md`.
Va por chat.

Hola José, gracias por las dos respuestas. La influencia y el pacing del
mes cierran con lo que medimos. Antes de que carguen, hay dos cifras que
no nos dan y tres detalles:

## 1 · El CPM: ¿de dónde salen 79,1 M de impresiones?

Octubre en `FCT_BRAND_DETALLE` suma **336 310 888** impresiones con los
mismos 334 876,82 de costo, y el CPM da **0,9957**, no 4,23. ¿Qué filtro
deja 79,1 M?

## 2 · El costo por visita: no nos da 0,48

Con las fuentes que tienen visitas en octubre da **0,2845** (86 429 / 303 808).
Sin GCM-Other, que trae 8 219 de costo con 3 visitas, da **0,2574**.
¿Qué fuentes entran en el 0,48?

## 3 · La familia de `pacing_fy_annual`

`financial` no existe en el catálogo: las familias son `media`, `demand`,
`customer` e `inventory`, y el front colorea según la familia. ¿La ponemos
en `media`?

## 4 · ¿A qué share va la meta de 64,4 %?

En la pestaña hay dos: 73,8 % sobre plataformas y 70,2 % consolidado. ¿Cuál?
Se va a mostrar como «% DE LA META» debajo de la cifra, no como línea.

## 5 · La BASE del embudo

En las dos respuestas vienen dos textos distintos. El que va es el que arranca
en el carrito (el de la segunda).

Para cuando carguen: hoy el catálogo sigue en 65 filas, ninguna de las
columnas nuevas existe todavía (`BRAND_TARGET_SHARE_ANNUAL_PCT`,
`PACING_ADJUSTED_PCT` y el estado), y `Daily Motion` / `Dailymotion` siguen
separadas. Avísennos cuando esté y lo medimos.

Gracias.
