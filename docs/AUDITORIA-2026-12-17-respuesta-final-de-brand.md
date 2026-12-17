# La respuesta final de datos antes de cargar Brand, medida · 2026-12-17

Contesta `MENSAJE-2026-12-16-datos-antes-de-cargar-brand.md`; está registrada
en `RESPUESTA-2026-12-16-datos-antes-de-cargar-brand.md`.

**Cómo se midió.** Snowflake el 2026-12-17, en sólo lectura con
`RL_BT_UA_TRANSFORM` vía Cortex, sólo agregados e `INFORMATION_SCHEMA`.

**En corto.** Corrigen los tres campos que no cargaban. El embudo Brand queda
definido y cuadra con la last-touch. **El catálogo todavía no se cargó**: lo
cargan después de esta respuesta. Quedan dos cosas sin resolver: el semáforo
del pacing, que piden calcular en el front, y la meta de 64,4 %, que la
respuesta no menciona. Lo dice `MENSAJE-2026-12-17-datos-cargar-brand.md`.

## §1 · Los tres campos, corregidos

| Campo | Antes | Ahora |
|---|---|---|
| `SHAPE` del embudo | `funnel` | `flow`; `UNIT` vacía |
| `SEMANTIC_DIRECTION` | `MÁS ALTO`, `INFORMATIVO`… | Los tres textos del catálogo, en las 21 filas |
| `BASE` y `MEASUREMENT_WINDOW` | 2 de 21 | Las 21 |

La ventana es «Mes calendario seleccionado» en las 21. Ya la usan 9 filas del
catálogo (38 dicen `month`): el campo no tiene un vocabulario cerrado, así que
carga.

La BASE de `brand_share_spend_platforms`,
`SPEND_BRAND / (SPEND_BRAND + GROSS_SPEND)`, da octubre
157 469 / (157 469 + 55 936) = 73,8 %, la cifra medida.

## §2 · El embudo Brand cuadra con la last-touch

La vista trae tres estrategias en `SCOPE_STRATEGY`. Con `= 'BRAND'`:

| Mes | Visitas | Agregados | Inicios de pago | Órdenes |
|---|---|---|---|---|
| 2026-10 | 614 802 | 6 823 | 1 187 | 416 |
| 2026-11 | 373 414 | 4 270 | 444 | 156 |

```sql
SELECT SCOPE_STRATEGY, SUM(VISITAS), SUM(ADICIONES_AL_CARRITO),
       SUM(INICIOS_DE_PAGOS), SUM(ORDENES_VENDIDAS)
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING
 WHERE DATE >= '2026-10-01' AND DATE < '2026-11-01'
 GROUP BY 1;
```

Las cifras de la respuesta se reproducen. Contra la last-touch Brand de
`GLD_ECOMM_METRICS_DAILY` (`VISITS_BRAND`, `ORDERS_BRAND`):

| Mes | Visitas: embudo / last-touch | Órdenes: embudo / last-touch |
|---|---|---|
| 2026-10 | 614 802 / 614 225 | 416 / 416 |
| 2026-11 | 373 414 / 373 246 | 156 / 155 |

**Cuadra casi exacto, no exacto como dice la respuesta**: 577 visitas en
octubre (0,09 %) y una orden en noviembre. En la pestaña, el embudo y la
tarjeta de visitas Brand van a mostrar cifras distintas por eso. No bloquea;
se avisa.

**El nombre no coincide con la BASE.** La fila se llama «Embudo de Conversión
**Asistido** por Brand» y la BASE dice sesiones cuyo punto de entrada fue
Brand: es la last-touch, y sus órdenes son las 416 last-touch, no las 1 477
asistidas. D7.1 pone las dos atribuciones lado a lado, y el nombre es lo que
las distingue. Se pide cambiarlo.

**Sin resolver, y no bloquea Brand**: la respuesta dice que la vista trae
«todas las sesiones del sitio». Las tres estrategias suman 1 734 392 visitas
en octubre, y las sesiones totales que datos confirmó el 16 son 1 422 949.
Queda anotado; no se pregunta ahora.

## §3 · El pacing: definido, y el semáforo lo piden al front

Lo definen como pacing de la vida de la campaña, en escala 0 a 100:
`ACTUAL_MEDIA_SPEND / BUDGET_NET × 100`. Es lo que medimos el 16.

**Para no penalizar una campaña recién empezada, piden que el front pondere
por los días transcurridos.** El front no calcula una cifra que el backend no
le manda (es la regla del renderizador), y el avance temporal de una campaña
no viaja en ningún campo. Además, `DAYS_IN_MONTH / DAYS_TOTAL` es la parte de
la campaña que cae en el mes, no lo que lleva transcurrido.

Hay dos salidas, y las dos son de datos:

- **Una columna con el pacing ajustado** (gasto sobre presupuesto, dividido
  por la fracción de días transcurridos), con los umbrales sobre ella.
- **O el pacing sin semáforo**: se muestra la cifra y la vigencia de la
  campaña, y quien mira juzga.

Se pregunta cuál.

## §4 · Las metas

**Sacan del catálogo** `pacing_annual_30m` y `target_pacing_2030`, y dicen
que el backend puede retirar sus consultas. Medido el 17: las dos siguen,
porque el catálogo no se cargó todavía. Cuando salgan, va en F7.2 sacar la
consulta de `pacing_annual_30m` (`queries.go:387`).

**La meta de 64,4 % no aparece en la respuesta.** Su §4 dice que «no se
modelan ni publican metas proyectadas a largo plazo», y no queda claro si eso
incluye la meta anual del share. `BRAND_TARGET_SHARE_ANNUAL_PCT` sigue sin
existir, medido el 17. Tampoco contestan qué presupuesto anual vale ($3,00 M
o $14,0 M) ni si `pacing_fy_annual` es `pacing_revenue_fy27`. Se pregunta
sólo lo de la meta del share, que es lo que la pestaña dibuja: la línea de
meta del mix va o no va.

## §5 · Visitas pagadas

`VISITS_SHARE_PAID_PCT` sigue sólo en `GLD_ECOMM_PROFITABILITY_DAILY`, no en
la vista mensual, medido el 17. La respuesta no lo menciona. Sigue esperando
el aviso de datos.

## §6 · Qué cambia en el plan

- **F7.1 sigue ⚠️** hasta medir las filas cargadas.
- **B7.3**: la consulta filtra `SCOPE_STRATEGY = 'BRAND'`; las etapas de
  octubre son 614 802 → 6 823 → 1 187 → 416.
- **B7.2**: el pacing es de la vida de la campaña, escala 0–100; el semáforo
  espera §3.
