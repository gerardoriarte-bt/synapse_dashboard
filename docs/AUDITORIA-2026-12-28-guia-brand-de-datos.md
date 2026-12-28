# La guía de métricas Brand de datos del 2026-12-23, medida · 2026-12-28

Registrada en `RESPUESTA-2026-12-23-datos-guia-metricas-brand.md`. **No
contesta un mensaje**: lo que se esperaba era el aviso de la carga de las
21 filas (`MENSAJE-2026-12-17-datos-cargar-brand.md`).

**Cómo se midió.** Snowflake el 2026-12-28 a las 12:50 (hora del Pacífico),
en sólo lectura con `RL_BT_UA_TRANSFORM` vía Cortex, sólo
`INFORMATION_SCHEMA` y el catálogo. El backend, leído en `4854b98`
(`feature/dynamic-dashboard-backend`, 2026-12-17). Las cifras de octubre se
comparan con `AUDITORIA-2026-12-17-consultas-de-brand.md`, sin volver a
correrlas.

**En corto.** **El catálogo no se cargó**: sigue en 65 filas, y el propio
documento lo dice («Solo `brand_spend_total` está registrada»). Ninguna de
las tres columnas prometidas el 17 existe. Y la guía **no sigue lo que
datos acordó el 17** en seis puntos: vuelve a una sola clave de share, al
embudo desde las visitas, a la tasa de influencia sobre la vista, al pacing
sin ajustar, y deja como pendientes los umbrales y las influenciadas, que
ya estaban contestados. Trae además unas 25 claves nuevas, fuera del
alcance de la fase.

## §1 · El catálogo, sin cargar

```sql
SELECT COUNT(*) FROM DB_BT_UA.BT_UA_MART_ANALYTICS.SYNAPSE_METRIC_CATALOG;
-- 65

SELECT METRIC_KEY, NAME, FAMILY, SHAPE, UNIT
  FROM DB_BT_UA.BT_UA_MART_ANALYTICS.SYNAPSE_METRIC_CATALOG
 WHERE METRIC_KEY ILIKE '%brand%' OR METRIC_KEY ILIKE '%pacing%'
    OR METRIC_KEY ILIKE '%mmm%'
 ORDER BY 1;
```

| METRIC_KEY | NAME | FAMILY | SHAPE | UNIT |
|---|---|---|---|---|
| `brand_spend_total` | Inversión Brand / Upper-Funnel (64.4%) | media | scalar | USD |
| `mmm_channel_contribution` | Contribución por canal (MMM) | media | composition | % |
| `mmm_weekly_contribution` | Descomposición semanal MMM | media | multi_series | USD |
| `pacing_annual_30m` | Pacing hacia Meta $30M USD (FY31) | demand | scalar | % |
| `pacing_revenue_fy27` | Pacing Estacional Revenue FY27 | demand | scalar | % |
| `target_pacing_2030` | Pacing hacia Meta $30M USD (FY31) | demand | scalar | % |

Lo mismo que el 17: una sola clave Brand, sin `pacing_fy_annual`, y siguen
`pacing_annual_30m` y `target_pacing_2030`, que datos dijo que sacaba.

**Las columnas prometidas el 17 no existen** en ninguna tabla del esquema:

```sql
SELECT TABLE_NAME, COLUMN_NAME
  FROM DB_BT_UA.INFORMATION_SCHEMA.COLUMNS
 WHERE TABLE_SCHEMA = 'BT_UA_MART_ANALYTICS'
   AND COLUMN_NAME IN ('BRAND_TARGET_SHARE_ANNUAL_PCT', 'PACING_ADJUSTED_PCT',
                       'PACING_STATUS', 'VISITS_SHARE_PAID_PCT',
                       'ELAPSED_DAYS_CAMPAIGN', 'TOTAL_DAYS_CAMPAIGN');
-- GLD_ECOMM_PROFITABILITY_DAILY | VISITS_SHARE_PAID_PCT   (una sola fila)
```

`VISITS_SHARE_PAID_PCT` sigue sólo en la diaria, como el 17.

**El backend tampoco cambió**: en `4854b98` la única clave Brand de
`queries.go` y `schema.go` sigue siendo `brand_spend_total`.

## §2 · Lo que la guía cambia de lo acordado el 17

| Tema | Acordado el 16 y 17 (registrado) | La guía del 23 |
|---|---|---|
| El share de Brand | Dos claves, `brand_share_spend_platforms` (73,8 %) y `brand_share_spend_total` (70,2 %), por D7.1 | Una sola, `brand_share_spend`, con dos columnas posibles (`BRAND_SHARE_COST_PCT` / `BRAND_SHARE_PCT`) |
| El embudo | `brand_funnel_journey`, «Embudo de Conversión de Entrada Brand», desde el carrito (D7.4) | `brand_funnel`, «Embudo de Tráfico Brand», desde las visitas |
| La tasa de influencia | Sobre las órdenes del sitio: 27,15 % en octubre | La cabecera dice 32,2 %, que es sobre las órdenes de la vista (32,17 % medido el 17) |
| Las influenciadas | Son las asistidas a 90 días (`brand_assisted_orders_90d`), dicho el 16 | Clave propia, y en §4 «validar si es idéntica» |
| El pacing | `PACING_ADJUSTED_PCT` con estado, bien entre 90 y 110 | `SUM(gasto) / SUM(presupuesto)` contra 100 %, sin ajustar |
| Los umbrales | Definidos el 16 y 17 (influencia 25/15, pacing 90–110) | §4: «Establecer rangos de alerta para pacing, mix de inversión y asistencia» |
| La meta de 64,4 % | «% DE LA META» de `brand_share_spend_total` (109 % en octubre) | Línea de meta sobre una barra 100 % apilada |
| `pacing_fy_annual` | Fila nueva, familia `media` | No aparece |

**No se sabe si la guía reemplaza lo acordado o es un documento de
referencia escrito aparte.** Es lo único que hay que preguntar: si
reemplaza, las 21 filas descritas el 17 no son las que van a cargar.

## §3 · Las cifras de la cabecera

Contra lo medido el 17 (octubre):

| Tarjeta | Guía | Medido el 17 | |
|---|---|---|---|
| Inversión Brand | 157,5 K | 157 469 | ✓ |
| Share de inversión | 70,2 % | 70,2 % consolidado | ✓, es `brand_share_spend_total` |
| Ingresos asistidos 30 d | 178 K | 177 954,30 | ✓ |
| Tasa de influencia | 32,2 % | 27,15 % sobre el sitio; 32,17 % sobre la vista | ✗ el denominador que datos descartó el 17 |

## §4 · Lo que la guía agrega y la fase no toma

**Unas 25 claves nuevas**: cohortes (AOV, AUR, UPT, precio completo, LTV),
presupuesto bruto y neto, fee de agencia, gasto real de medios, alcance,
clics, CPC, frecuencia, video (3 s y completitud), RPV, costo y rebote
last-touch, días desde el último impacto, share de revenue, y dos
contribuciones MMM por plataforma. `plan-fase-7.md` §2 ya lo resolvió: «se
agregan después, de a una». No se piden ahora.

**La dispersión CPM × CTR** sigue siendo P7.2: ninguna forma del contrato
lleva pares `(x, y)`, y la propuesta del front es una tabla.

**El año fiscal (abril–marzo) en el selector** es un pedido nuevo para el
front. Hoy el período es el mes calendario, y `pacing_revenue_fy27` ya
resuelve el año fiscal del lado del dato. No entra en la Fase 7; se anota.

**Lo que ya es nuestro y coincide**: la last-touch sin semáforo, las
ventanas anidadas sin sumar, el alcance sin sumar, los cocientes sobre
sumas, y la fecha del estudio en el Brand Lift (mayo de 2026; el 16 dijeron
que el próximo es en enero de 2027).

## §5 · Lo que sigue

El mensaje a datos, `MENSAJE-2026-12-28-datos-la-guia-y-la-carga.md`: lo
que falta para cerrar la fase, y que se sigue con lo acordado el 17.
**Enviado el 2026-12-28, lo mandó el humano. Lo que sigue es esperar el
aviso de la carga, no volver a pedirlo.** F7.1 y F7.2 siguen esperando la carga; el plan no cambia.
