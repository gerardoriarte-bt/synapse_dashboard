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
