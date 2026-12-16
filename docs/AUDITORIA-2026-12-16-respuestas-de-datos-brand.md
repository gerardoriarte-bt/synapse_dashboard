# Las dos respuestas de datos de la tarde, medidas · 2026-12-16

Contestan los dos mensajes de la mañana:

| Respuesta | Contesta |
|---|---|
| `RESPUESTA-2026-12-16-datos-visitas-pagadas-y-catalogo.md` | `MENSAJE-2026-12-16-datos-visitas-pagadas-y-catalogo.md` |
| `RESPUESTA-2026-12-16-datos-pestana-brand.md` | `MENSAJE-2026-12-16-datos-metricas-brand.md` (F7.1) |

**Cómo se midió.** Snowflake el 2026-12-16 por la tarde, en sólo lectura con
`RL_BT_UA_TRANSFORM` vía Cortex, sólo agregados y `INFORMATION_SCHEMA`. El
backend contra `5a09ce6` (`origin/feature/dynamic-dashboard-backend`), con
`git grep`.

**En corto.** La cifra de visitas pagadas quedó resuelta. Las filas de Brand
están **descritas, no cargadas**: el catálogo sigue en 65 filas. Antes de que
las carguen hay que corregir tres campos que no cargarían como están, y
definir dos cosas: qué cuenta el embudo y qué es el pacing. Lo pide
`MENSAJE-2026-12-16-datos-antes-de-cargar-brand.md`.

## §1 · Visitas pagadas: la cifra oficial es la que medimos

Datos confirma octubre 39,06 % y noviembre 57,63 %, los valores de la vista
de hoy. El 32,05 % era de la vista anterior al 1 de diciembre. Queda como
valor de comparación para QA.

**La columna sigue sin estar en la vista mensual**, que es la que lee el
backend (`queries.go`). Existe en `GLD_ECOMM_PROFITABILITY_DAILY`, la diaria:

| Columna | Dónde está, medido |
|---|---|
| `VISITS_SHARE_PAID_PCT` | `GLD_ECOMM_PROFITABILITY_DAILY` · **no** en `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` |
| `BRAND_TARGET_SHARE_ANNUAL_PCT` | En ninguna vista |

Datos dice que está aplicando los dos cambios y que avisa al terminar. **Lo
que sigue es esperar ese aviso y volver a medir**, no volver a pedirlo.

## §2 · El catálogo no cambió

| | Medido |
|---|---|
| Filas | 65 |
| Filas con `brand` en la clave | 1 (`brand_spend_total`) |
| Última modificación | 2026-09-15 12:59 (hora del Pacífico) |

Coincide con lo que datos admite en la primera respuesta.

## §3 · Las filas de Brand: tres campos no cargarían como están

La tabla de la respuesta trae las 21 claves que pedimos, con fuente, grano y
dimensiones. Comparada contra lo que el catálogo ya tiene:

**`SHAPE` del embudo.** Dice `funnel`. Las formas del catálogo son las del
cable, y la del embudo es `flow`: es la única que el backend emite para
etapas y enlaces (`ShapeFlow = "flow"`, `transform_v11.go`). `funnel` es el
gráfico que el front elige para dibujar esa forma, no una forma. Con `funnel`
ningún bloque la acepta: el de grafo acepta `graph` y `flow`
(`dd_seed_blocks.go`). Su `UNIT` dice `flujo`, que no es una unidad. Las
etapas cuentan cosas distintas (visitas, agregados, inicios de pago, órdenes),
así que va vacía.

**`SEMANTIC_DIRECTION`.** La tabla usa `MÁS ALTO`, `MÁS BAJO`, `NEUTRAL` e
`INFORMATIVO`. El catálogo tiene tres textos, y la consola los muestra tal
cual:

| Texto en el catálogo | Filas |
|---|---|
| `MÁS ALTO = MEJOR` | 45 |
| `NEUTRAL / INFORMATIVO` | 14 |
| `MÁS BAJO = MEJOR` | 6 |

Es el mismo defecto de septiembre con los códigos `HIGHER_IS_BETTER`: un
texto distinto sale en pantalla como está escrito.

**`BASE` y `MEASUREMENT_WINDOW`.** El mensaje los pedía en todas las filas.
La respuesta trae la BASE de las dos claves del share y nada más. Faltan en
19 filas la BASE y en las 21 la ventana. D7.1 depende de la BASE: es lo que
distingue la asistida de la last-touch en la misma pestaña.

**Lo que sí cuadra.** Las dos claves del share son las que propusimos, con
las cifras medidas (73,8 / 35,5 y 70,2 / 31,98). La BASE de cada una dice qué
mide. `FAMILY` es `media` en todas, que ya existe (24 escalares). El formato
de `DIMENSIONS` (`["date","plataforma"]`) es el del catálogo.

## §4 · El embudo: hay dato, y no se sabe qué cuenta

La fuente existe (`VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING`, vista, 6,7 M
filas, de 2023-01-01 a 2026-12-15) y tiene las cuatro etapas:

| Mes | Visitas | Agregados al carrito | Inicios de pago | Órdenes |
|---|---|---|---|---|
| 2026-09 | 4 119 726 | 236 209 | 29 208 | 11 550 |
| 2026-10 | 1 734 392 | 101 419 | 16 493 | 6 410 |
| 2026-11 | 2 675 672 | 253 596 | 35 390 | 17 520 |

```sql
SELECT DATE_TRUNC('month', DATE) AS MES, SUM(VISITAS), SUM(ADICIONES_AL_CARRITO),
       SUM(INICIOS_DE_PAGOS), SUM(ORDENES_VENDIDAS)
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING
 WHERE DATE >= '2026-09-01' AND DATE < '2026-12-01'
 GROUP BY 1 ORDER BY 1;
```

Las etapas bajan en orden, así que el embudo se dibuja. **Pero las cifras no
se pueden rotular todavía:**

- **Las visitas Brand de octubre (1 734 392) superan las sesiones totales del
  sitio (1 422 949)**, la cifra que datos acaba de confirmar en §1.
- **Las órdenes de octubre (6 410) no son ninguna de las dos atribuciones que
  ya tenemos**: 1 740 influenciadas a 90 días y 416 last-touch.

Puede ser que la vista cuente las visitas y órdenes de todo cliente que tocó
alguna vez un código de seguimiento Brand, o que mida en otra herramienta.
Sin saberlo, la BASE del embudo no se puede escribir, y D7.1 pide que diga
qué modelo usa. **Se pregunta.**

## §5 · El pacing: `PCT_SPENT` es de toda la campaña, no del mes

`GLD_BRAND_BUDGET` es una fila por campaña y mes. `PCT_SPENT` es el gasto de
toda la campaña sobre su presupuesto neto, y **se repite igual en cada mes que
dura la campaña**:

| Campaña | Vigencia | Mes | Gasto del mes (`COST_USD_MONTH`) | `PCT_SPENT` |
|---|---|---|---|---|
| FW26DOTD | 25-09 a 31-10 | sept | 19 281 | 0,8293 |
| FW26DOTD | | oct | 99 617 | 0,8293 |
| FW26WLF | 17-09 a 29-10 | sept | 13 627 | 0,8206 |
| FW26WLF | | oct | 28 227 | 0,8206 |

`0,8293 = 118 898 / 143 373` = `ACTUAL_MEDIA_SPEND / BUDGET_NET`. La
respuesta define umbrales de **pacing mensual** (90–105 % óptimo). Con esta
columna:

- **Una campaña recién empezada sale en crítico**: FW26FLAGFOOTBALL corre del
  24-11 al 23-12 y marca 0,08.
- **La columna es una fracción** (0,8293) y los umbrales están en por ciento.
- **Sumar campañas no da el pacing del mes**: hay que dividir sumas, no
  promediar cocientes, y hay que elegir qué gasto (`ACTUAL_MEDIA_SPEND` es de
  la campaña, `COST_USD_MONTH` del mes) sobre qué presupuesto (bruto o neto,
  ¿prorrateado por `DAYS_IN_MONTH / DAYS_TOTAL`?).

**Se pregunta** si el pacing es de la campaña o del mes, y su fórmula.

## §6 · La meta, los umbrales y el Brand Lift

**La meta de 64,4 %.** La columna `BRAND_TARGET_SHARE_ANNUAL_PCT` no existe
todavía (§1). La proponen como `0.644`, pero `BRAND_SHARE_PCT` de la misma
vista está en por ciento (73,8). Para dibujarla sobre el share tiene que ir en
la misma escala: `64.4`. Además la respuesta cuenta dos presupuestos: la meta
es «$1.932M Brand / $3.00M Presupuesto Total Anual» y el pacing del año va
«sobre el presupuesto del año fiscal en curso ($14.0M USD en FY27)». No se
sabe cuál es la base. **Se pregunta.**

**La meta de 30 M queda de baja**, por decisión de su negocio. En el catálogo
siguen las dos filas, `pacing_annual_30m` y `target_pacing_2030`, y el backend
calcula la primera (`queries.go:387`, `schema.go:131`). Ningún dashboard
nuestro las usa (`dev/dashboards/`, sin coincidencias). **La clave que dejan
vigente, `pacing_fy_annual`, no existe**: la del catálogo es
`pacing_revenue_fy27`. Se pregunta si es esa. Cuando saquen las dos filas, el
backend tiene que sacar la consulta: va en F7.2.

**Los umbrales se traducen a los dos cortes de nuestro semáforo** (`bien` y
`mal`), y lo amarillo es lo que queda entre los dos:

| Clave | `thresholds` | De la respuesta |
|---|---|---|
| `brand_influence_rate` | `bien` 25, `mal` 15 | ≥ 25 saludable, < 15 bajo |
| `brand_pacing_pct` | de dos lados: bien de 90 a 105; mal bajo 75 y sobre 115 | Espera §5: la escala depende de la columna |

La last-touch va sin semáforo, como propusimos.

**Brand Lift.** El último estudio es de mayo de 2026: `REPORT_MONTH` entre
2023-04 y 2026-05, 38 meses distintos, medido. El próximo corre en enero de
2027. La tarjeta muestra la fecha del estudio, como acordamos.

**Influenciadas y asistidas a 90 días son la misma**, y la clave canónica es
`brand_assisted_orders_90d`. Cierra la pregunta.

## §7 · Qué cambia en el plan

- **F7.1 sigue ⚠️**: se cierra con las filas medidas en el catálogo.
- **B7.2**: el pacing espera la definición de §5.
- **B7.3**: la fuente y las cuatro etapas quedan medidas; la BASE espera §4.
- **F7.2** suma sacar la consulta de `pacing_annual_30m` cuando datos saque
  la fila.
