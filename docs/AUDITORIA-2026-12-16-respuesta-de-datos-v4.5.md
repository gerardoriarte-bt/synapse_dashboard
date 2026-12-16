# La respuesta de datos a los cuatro puntos de la v4.5, medida · 2026-12-16

**Qué se midió.** `docs/RESPUESTA-2026-12-16-datos-catalogo-ua-mx-v4.5.md`
contra Snowflake el 2026-12-16 a las 06:55 (hora del Pacífico), en sólo
lectura con `RL_BT_UA_TRANSFORM` y sólo con agregados y filas del catálogo:
`SYNAPSE_METRIC_CATALOG`, `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`,
`GLD_INVENTORY_FORECAST`, `MMM_RESULTS_CHANNELS` y su `INFORMATION_SCHEMA`.
Del lado nuestro, dónde se usa `media_efficiency_12m` en este repositorio y en
el backend `d19eb06`.

## 0 · En corto

**La respuesta anuncia cambios que el catálogo todavía no tiene.** Sigue en
**65 filas**, con las mismas claves que el 15:

| Lo que anuncia | Lo medido el 2026-12-16 |
|---|---|
| `pacing_fy_annual` dada de alta | **No está** |
| `revenue_trailing_12m`, `spend_trailing_12m`, `mer_trailing_12m` | **No están** |
| `target_pacing_2030` removida | **Sigue** |
| `ltv_360d` con `SOURCE = GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` | Sigue `GLD_CUSTOMER_LTV_WINDOWS` |
| MMM en 138 semanas | La fila sigue diciendo 118 (2024-01 a 2026-03) |
| Pronóstico «52 semanas» | La fila sigue diciendo «Próximas 12 semanas» |
| «66 métricas oficiales» | 65 |

Puede ser que lo apliquen después de escribir. **No se le pide nada al backend
hasta que esté en el catálogo**: el sincronizador lee la vista, no el documento.

## 1 · Lo que contestan bien

- **`pacing_fy_annual`**: la definición cuadra. 13 383 329 / 14 000 000 =
  95,6 %, la cifra de octubre. Noviembre da 94,6.
- **El LTV que se mueve**: la cohorte madura durante 360 días. Lo confirma la
  medición: octubre pasó de 119,57 (1 de diciembre) a 122,20 (15) y a
  **122,28** (16). Noviembre: 114,29.
- **El alias**: `pacing_annual_30m` es la clave que ya usamos.

## 2 · Lo que no cuadra con lo medido

**El MMM no puede cubrir hasta noviembre de 2026.** `MMM_RESULTS_CHANNELS` es
una tabla creada el **2026-08-24** y no se tocó desde entonces. Un modelo
entrenado hasta noviembre no cabe en una tabla de agosto. Si el período válido
es abril 2024 a noviembre 2026, la tabla que lo tiene no es ésta.

**El pronóstico no es de 52 semanas.** La corrida del 12 de agosto proyecta
**124 semanas**, del 2026-08-17 al 2028-12-25. Ya pasaron 17 de ellas. La
respuesta dice que «se ejecutará con el cierre consolidado de inventario», sin
fecha.

**`media_efficiency_12m` no se puede deprecar sin aviso.** Está en
`MetricRegistry` del backend (`queries.go`) y en el dashboard de UA MX
(`dev/dashboards/ua-mx.json`, el panel de doce meses). Si sale del catálogo,
ese panel se queda sin métrica. Hay que reemplazarlo por `mer_trailing_12m`
antes, y para eso la clave nueva tiene que existir y tener consulta.

## 3 · Lo que no contestan porque no se les preguntó

`VISITS_SHARE_PAID_PCT` sigue sin existir en la vista mensual (conteo 0). Es
la que hace fallar `visits_share_paid_pct` en QA desde que datos rehízo la
vista el 1 de diciembre.

## 4 · Lo que sigue

1. **Esperar a que el catálogo tenga los cambios**, y volver a medir: las 66
   filas, las cuatro claves nuevas, el alias fuera, y las BASE del MMM y del
   pronóstico.
2. **Preguntarle a datos**, si el humano lo decide: qué tabla tiene el MMM de
   138 semanas, cuándo corre el pronóstico, que no saquen
   `media_efficiency_12m` hasta que el panel cambie, y que repongan
   `VISITS_SHARE_PAID_PCT`.
3. **Con las claves en el catálogo**, pedirle al backend `pacing_fy_annual` y
   las tres de 12 meses móviles, y después cambiar el panel de doce meses.

## 5 · El backend registró las dos claves · `4c8d39d`

`docs/RESPUESTA-2026-12-16-backend-dos-claves-de-ua-v4.5.md`, leído contra
`origin/feature/dynamic-dashboard-backend` en `5a09ce6` (que sólo suma el hash
a su copia de la respuesta) y corrido en una copia aparte el 2026-12-16.

**Hace lo pedido.** Dos entradas en `MetricRegistry` y dos en
`MetricColumnUsage`, con el mismo molde que las nueve de `955c5f3`:
`periodScalar` sobre la vista mensual, filtro `MES`, columnas `AUR_TOTAL` y
`LTV_360D`. No toca la meta de `spend` ni `pacing_fy_annual`. Sin variables de
entorno.

`go build ./...` y `go vet` limpios. `go test ./...` falla sólo en lo que ya
fallaba antes de este commit: `tests/handler` no compila (falta
`ArchiveDashboard` en un stub).

**Un detalle, sin pedir todavía: el rótulo.** Las dos salen con
`LabelUSDTotal` («USD · TOTAL»). Ninguna es un total: el AUR es por unidad y el
LTV por cliente. Existe `LabelUSDPerCustomer`, que es el que usa
`ltv_registrados`. Es el mismo caso de `aov_paid` en `955c5f3`, que es por
orden. Se ve en el panel debajo de la cifra.

**La procedencia de `ltv_360d` sigue mal hasta que datos corrija la fila**:
el panel dirá `GLD_CUSTOMER_LTV_WINDOWS` y la cifra sale de la vista mensual.

**En QA, cuando esté desplegado**: materializar octubre y comparar contra
Snowflake del mismo día. Medido el 16: `AUR_TOTAL` 41,14 y `LTV_360D` 122,28.

## 6 · La segunda respuesta de datos: «aplicado», y no lo está

`docs/RESPUESTA-2026-12-16-datos-aplicar-la-v4.5.md`, medida el 2026-12-16 a
las 07:37 (hora del Pacífico), en sólo lectura con `RL_BT_UA_TRANSFORM`.

**Cambió de postura en dos puntos, y los dos nos sirven**: `media_efficiency_12m`
se queda hasta que el panel cambie, y `target_pacing_2030` también se queda,
como alias.

**Lo que ahora cuadra con lo medido:**

| Punto | Lo que dice | Lo medido |
|---|---|---|
| MMM | 138 semanas, 2024-01-01 a 2026-08-17 | `MMM_RESULTS_WEEKLY`: 138 filas, `WEEK` de 2024-01-01 a 2026-08-17 (en epoch de nanosegundos) |
| Pronóstico | 128 semanas, 2026-07-20 a 2028-12-25, 27 412 filas | Igual, sobre toda la tabla. La última corrida sola cubre 124 (desde 2026-08-17) |
| Próxima corrida del pronóstico | Con el cierre de diciembre | Sin forma de medirlo hoy |

**Lo que la tabla de su §5 marca «Agregado» o «Corregido» y no está:**

- **El catálogo sigue en 65 filas.** No están las cuatro claves nuevas;
  `ltv_360d` sigue con `GLD_CUSTOMER_LTV_WINDOWS`, y las BASE del MMM y del
  pronóstico siguen diciendo 118 y «12 semanas». `SYNAPSE_METRIC_CATALOG`
  tiene `LAST_ALTERED` del 2026-09-15.
- **`VISITS_SHARE_PAID_PCT` sigue sin existir** en la vista mensual.

**Y la cifra que prometen para visitas pagadas no sale de la vista de hoy.**
Dicen octubre 32,05 % (641 402 / 2 001 472) y noviembre 26,98 % (736 897 /
2 731 697). La vista, que se rehízo el 1 de diciembre, trae otros numeradores y
denominadores:

| Mes | `VISITS_PAID` | `TOTAL_SESSIONS` | Su fórmula daría |
|---|---|---|---|
| Octubre | 555 845 | 1 422 949 | 39,06 % |
| Noviembre | 1 225 744 | 2 127 063 | 57,63 % |

El 32,05 es el valor de octubre del 30 de noviembre, con la vista vieja. Si
reponen la columna con esa fórmula, la cifra no será la que dicen. **Hay que
preguntar cuál vale** antes de comparar en QA. El backend ya la lee
(`queries.go`), así que basta con que la columna exista.

## 7 · El inventario de métricas Brand

`docs/RESPUESTA-2026-12-16-datos-metricas-brand-ua-mx.md`. No contesta nada:
es una propuesta de pestaña Brand con unas 50 claves.

**Las cifras se reproducen**, medidas el mismo día:

| Lo que dice | Lo medido |
|---|---|
| Atribución, octubre: 5 408 órdenes; influenciadas 1 740; asistidas 7d 817, 30d 1 477, 90d 1 740; ingreso asistido 30d 177 954 | Igual |
| Atribución, noviembre: 14 264; 3 309; 349; 1 159; 3 309; 130 289 | Igual |
| Last-touch, octubre: venta 31 989, órdenes 416, visitas 614 225, costo 157 469 | Igual |
| Last-touch, noviembre: 15 515; 155; 373 246; 84 667 | Igual |
| `SPEND_BRAND` = costo Brand consolidado | Igual: 157 468,98 y 84 666,87 |
| `FB_BRAND_LIFT` de 2023-04 a 2026-05, 38 meses | Igual (la fecha es `REPORT_MONTH`) |
| `FCT_BRAND_DETALLE`, 19 138 filas | Igual |

**Lo que no cuadra o queda abierto:**

- **El share de Brand**: dicen 70,2 % en octubre. `BRAND_SHARE_PCT` de la vista
  mensual da **73,8** (noviembre 35,5). 157 469 / 224 312 (la inversión
  consolidada) sí da 70,2: son dos bases distintas con el mismo nombre.
- **Influenciadas = asistidas a 90 días** en los dos meses, como ellos mismos
  señalan. Sobra una de las dos claves.
- **Asistida y last-touch no se pueden mostrar juntas sin decir cuál es
  cuál**: en octubre 1 477 órdenes asistidas contra 416 last-touch. Son
  definiciones distintas, y el panel tiene que llevarlo en la BASE.
- **El Brand Lift lleva siete meses sin estudio**: lo dicen y es cierto.

**Del lado nuestro**: el backend ya calcula `brand_spend_total`. Ninguna otra
clave de Brand tiene fila en el catálogo ni consulta. **Si se arma la pestaña
es una decisión de producto**, y no se le pide nada al backend hasta que las
filas estén en el catálogo. Tres reglas que trae ya están en nuestras
decisiones: last-touch sin semáforo, eje doble (permitido desde el
2026-11-24) y la fecha del estudio visible.
