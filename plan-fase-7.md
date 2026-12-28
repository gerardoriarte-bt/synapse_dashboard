# Plan de trabajo · Fase 7 · Brand en UA MX

**Abierta el 2026-12-16 por decisión humana**, «para ir ordenado». Sale del
inventario de métricas Brand que entregó datos ese día
(`docs/RESPUESTA-2026-12-16-datos-metricas-brand-ua-mx.md`), medido en §7 de
`docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`.

**Las reglas son las de `plan-de-trabajo.md`, sin excepción**, igual que en la
Fase 6: los estados (✅ ⚠️ ⬜ 🕓 ➕ 🔒), que toda tarea lleve criterio de
aceptación, que una tarea `B*` sólo se cierra verificada contra el servicio
corriendo, y que lo que se le pide a otro equipo viva en la tarea que lo
espera. **`npm run plan` lee los tres archivos.**

## 1 · El objetivo

**Una pestaña Brand en el dashboard de UA MX**, con las métricas de marca
(upper-funnel) que hoy existen en Snowflake y no se ven en Synapse.

**La fase está terminada cuando:**

- En QA, la pestaña Brand de UA MX está publicada y cada panel muestra su
  cifra, con su BASE y su procedencia.
- Cada cifra se reproduce con una consulta de agregados sobre su vista, en el
  mismo período.
- El embudo se dibuja como embudo, no como sankey.
- Donde una métrica tiene dos mediciones, las dos se ven y cada BASE dice qué
  mide (D7.1).

## 2 · Qué entra y qué no

| Entra | No entra |
|---|---|
| Los nueve bloques de §8 del inventario de datos | Las otras claves del inventario que no están en esos bloques: se agregan después, de a una |
| El embudo (`funnel`), que el `.pen` ya dibuja | La dispersión CPM × CTR: necesita una forma de dato nueva (P7.2) |
| Las dos mediciones del share de Brand, y asistida junto a last-touch | El semáforo de Brand last-touch: datos dice que no lo lleve, y la regla ya es nuestra |
| | Actualizar el Brand Lift: es de datos y de Meta; la tarjeta muestra la fecha del estudio |

## 3 · Las decisiones

| | Pregunta | Decisión | Qué cambia |
|---|---|---|---|
| **D7.1** | Cuando una métrica tiene dos mediciones que no coinciden, ¿cuál se muestra? | **Las dos**, cada una con su clave y una BASE que diga qué mide. Humano, 2026-12-16 | El share de Brand son dos claves (ver abajo), y la atribución asistida y la last-touch van juntas, cada una rotulada |
| **D7.2** | ¿Se construye el embudo? | **Sí**: «un embudo es visualmente más atractivo y claro». Humano, 2026-12-16 | F7.3. Lo demás de la pestaña se dibuja con gráficos que ya existen |
| **D7.3** | ¿Qué lleva la pestaña? (era P7.1) | **Las cinco filas de `docs/PROPUESTA-2026-12-17-pestana-brand.md` §2**: el dato de datos con la forma del dibujo Brand Momentum, sin el Brand Score, los objetivos ni el lift por campaña, que no tienen dato. Humano, 2026-12-17 | F7.4 compone eso; se mira en `dev:mock`, pestaña «Brand» |
| **D7.4** | El embudo con las visitas se cae 99 % en el primer paso, ¿qué se dibuja? | **Empieza en el carrito** (carrito → inicio de pago → orden), y las visitas Brand van en su tarjeta al lado, con la conversión debajo. Humano, 2026-12-17 | B7.3 devuelve tres etapas; `visits_brand` y `cvr_brand` acompañan |
| **D7.5** | ¿Contra qué dibujo se compone? | **`Consola · C1 · Brand · UA MX`** en el `.pen`, dibujado el 2026-12-17 con las cinco filas y las cifras de octubre medidas. Brand Momentum queda como el patrón genérico. Pedido por el humano, 2026-12-17 | F7.4 lo mira antes de componer |

**Las dos mediciones del share de Brand**, medidas el 2026-12-16. Las dos
tienen el mismo Brand arriba (157 469 en octubre); cambia cómo cuentan
Performance abajo:

| | Performance que suma | Octubre | Noviembre | Columna |
|---|---|---|---|---|
| Sobre Performance de plataformas | `GROSS_SPEND` (55 936 en octubre) | 73,8 % | 35,5 % | `BRAND_SHARE_PCT` de la vista mensual |
| Sobre Performance consolidado | `COST_PERFORMANCE_CONSOLIDADO` | 70,2 % | 31,98 % | Se calcula desde `GLD_ECOMM_METRICS_DAILY` |

**Abiertas**, para el humano:

- ~~**P7.1 · El alcance exacto.**~~ **Decidida como D7.3 el 2026-12-17.** Por defecto, los nueve bloques de §8 del
  inventario. Si alguno sobra, se saca del pedido a datos antes de que
  publiquen las filas. **El 2026-12-17 apareció un dibujo** que la fase no
  citaba, `Consola · C1 · Brand Momentum`, con un Brand Score compuesto que no
  tiene dato. La propuesta que junta los dos está en
  `docs/PROPUESTA-2026-12-17-pestana-brand.md`, y se mira en `dev:mock`
  (pestaña «Brand»). Trae también qué hacer con el embudo, que con el dato
  real se cae 99 % en el primer paso.
- **P7.2 · La dispersión.** La propuesta la usa para comparar CPM con CTR por
  plataforma. Construirla pide pares `(x, y)` que ninguna forma del contrato
  lleva: es una propuesta de spec y trabajo del backend. **La propuesta del
  front es una tabla** con CPM, CTR, costo por visita e impresiones por
  plataforma, que ya se dibuja.

## 4 · Lo que ya existe

- **`brand_spend_total`**: tiene fila en el catálogo y el backend la calcula
  (`queries.go`). Octubre 157 469, noviembre 84 667.
- **La forma `flujo`**: el backend la emite (`transformFlow`) y el front la
  recibe en `GraphBody`, que hoy sólo dibuja `sankey`. **El embudo es un
  gráfico más sobre esa forma**: el backend no necesita una forma nueva, sólo
  la consulta que devuelva las etapas.
- **El repertorio** ya dibuja todo lo demás que pide §8: tarjeta con
  sparkline, barras agrupadas, barras horizontales, barra 100 % apilada, dona,
  bullet, heatmap de cohortes, combinado de doble eje, small multiples y tabla.
- **Las reglas de presentación que trae el inventario ya son nuestras**: Brand
  last-touch sin semáforo, eje doble permitido
  (`docs/DECISIONES-2026-11-24-semaforos-y-eje-doble.md`), y un dato viejo
  que dice su fecha.

## 5 · El orden

```
  datos: filas del catálogo ──▶ F7.2 pedido ──▶ B7.1 / B7.2 / B7.3 ──▶ F7.4 armar ──▶ F7.5 verificar
         (lo pide F7.1)
  front: F7.3 el embudo ─────────────────────────────────────────────────▲
```

**El embudo no espera a nadie**: se construye contra el dibujo y con datos de
prueba, y llega listo cuando el backend tenga la consulta.

## 6 · Quién tiene qué

| Pieza | Equipo |
|---|---|
| Las filas del catálogo, los umbrales, la clave que sobra, la fecha del Brand Lift | Datos |
| Las consultas de cada clave | Backend · B7.1–B7.3 |
| El embudo, la pestaña, la verificación | Front · F7.3–F7.5 |
| El alcance y la dispersión | Producto · P7.1 y P7.2 |

---

# Backend

### B7.1 ⬜ Calcular las métricas Brand de un número por mes
**Descripción.** Las claves escalares de la pestaña, en `MetricRegistry` con el
molde de siempre (`periodScalar`): las cuatro tarjetas de arriba, el retorno
asistido, las dos mediciones del share y la last-touch (venta, órdenes,
visitas, MER y CVR Brand). Las de cociente se recalculan sobre las sumas del
mes, nunca promediando días.
**Espera del backend.** Que datos publique las filas en el catálogo. Lo pide F7.1.
**Medido contra `5a09ce6` el 2026-12-16** · en `queries.go` la única clave de Brand es `brand_spend_total`; en el catálogo de Snowflake, ese día, también.
**Criterio de aceptación.**
- En QA salen `AVAILABLE` con su gobierno y su procedencia.
- La cifra de cada una se reproduce con una consulta de agregados sobre su
  vista. La consulta va en el cierre de la tarea.

### B7.2 ⬜ Calcular las métricas Brand con dimensión
**Descripción.** Las que se abren por algo: las órdenes asistidas por ventana
(7, 30 y 90 días), los medios por plataforma (impresiones, CPM, CTR, costo por
visita), el pacing por campaña, y el Brand Lift contra sus dos benchmarks.
Devuelven filas con su etiqueta, en la forma que ya dibuja el gráfico elegido.
**Espera del backend.** Las mismas filas del catálogo, con `DIMENSIONS` y `MIN_GRAIN` declarados. **El pacing además espera su fórmula**: `PCT_SPENT` de `GLD_BRAND_BUDGET` es de toda la campaña y se repite en cada mes (§5 de `docs/AUDITORIA-2026-12-16-respuestas-de-datos-brand.md`). Datos lo confirmó el 2026-12-17 como pacing de la vida de la campaña, en escala 0–100; el semáforo espera una columna de pacing ajustado o va sin semáforo (§3 de `docs/AUDITORIA-2026-12-17-respuesta-final-de-brand.md`).
**Medido contra `5a09ce6` el 2026-12-16** · en `queries.go` la única clave de Brand es `brand_spend_total`; en el catálogo de Snowflake, ese día, también.
**Criterio de aceptación.**
- En QA cada panel muestra todas sus filas con etiqueta.
- Las ventanas 7/30/90 no se suman entre sí: son anidadas.
- El alcance (`REACH`) no se suma entre días ni plataformas.

### B7.3 ⬜ El embudo Brand como forma `flujo`
**Descripción.** Una consulta que devuelva las etapas del embudo Brand
—agregados al carrito, inicios de pago y órdenes, desde el carrito por D7.4—
en la forma `flujo` que `transformFlow` ya produce, en ese orden.
**Espera del backend.** La fila del catálogo del embudo, con su fuente (`VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING`). La fuente y las cuatro etapas quedaron medidas el 2026-12-16 (octubre: 1 734 392 → 101 419 → 16 493 → 6 410); **qué cuentan quedó resuelto el 2026-12-17**: la consulta filtra `SCOPE_STRATEGY = 'BRAND'`, y octubre da 614 802 → 6 823 → 1 187 → 416, las órdenes last-touch (§2 de `docs/AUDITORIA-2026-12-17-respuesta-final-de-brand.md`).
**Medido contra `5a09ce6` el 2026-12-16** · en `queries.go` la única clave de Brand es `brand_spend_total`; en el catálogo de Snowflake, ese día, también.
**Criterio de aceptación.**
- La `v` de cada etapa la calcula el backend; el front no suma enlaces.
- **La primera etapa va con `from_v`**: no tiene enlaces entrantes, y sin ese
  campo `transformFlow` le da la suma de lo que sale, que es la segunda etapa.
  Leído en `5a09ce6` el 2026-12-16.
- Los enlaces forman una sola cadena, en el orden de las etapas: si no, el
  embudo se declara en vez de dibujarse.
- La cifra de cada etapa se reproduce con una consulta de agregados.

# Front

### F7.1 ⚠️ Pedirle a datos las filas del catálogo de Brand
**Enviado el 2026-12-16**: `docs/MENSAJE-2026-12-16-datos-metricas-brand.md`, lo mandó el humano. **Datos contestó el mismo día** (`RESPUESTA-2026-12-16-datos-pestana-brand.md`) con las 21 filas descritas y **sin cargar**: el catálogo sigue en 65 filas. Medido en `docs/AUDITORIA-2026-12-16-respuestas-de-datos-brand.md`: tres campos no cargarían como están (`SHAPE` del embudo, `SEMANTIC_DIRECTION`, BASE y ventana), y faltan qué cuenta el embudo y la fórmula del pacing. Lo pide `docs/MENSAJE-2026-12-16-datos-antes-de-cargar-brand.md`, **enviado el 2026-12-16, lo mandó el humano. Lo que sigue es esperar, no volver a pedirlo.** **Datos contestó el 2026-12-17** (`RESPUESTA-2026-12-16-datos-antes-de-cargar-brand.md`): corrige los tres campos, define el embudo (`SCOPE_STRATEGY = 'BRAND'`, cuadra con la last-touch) y el pacing (vida de la campaña, 0–100), y saca del catálogo las metas de 30 M y 2030. Medido en `docs/AUDITORIA-2026-12-17-respuesta-final-de-brand.md`: **el catálogo sigue sin cargar**. Quedan el nombre del embudo, el semáforo del pacing y la meta de 64,4 %: `docs/MENSAJE-2026-12-17-datos-cargar-brand.md`, **enviado el 2026-12-17, lo mandó el humano. Lo que sigue es esperar el aviso de la carga, no volver a pedirlo.** **El 2026-12-23 datos mandó una guía de métricas Brand** (`RESPUESTA-2026-12-23-datos-guia-metricas-brand.md`) **en vez del aviso de la carga**: medido el 2026-12-28 en `docs/AUDITORIA-2026-12-28-guia-brand-de-datos.md`, el catálogo sigue en 65 filas y la guía contradice lo acordado el 17 en seis puntos (una sola clave de share, embudo desde las visitas, influencia sobre la vista, pacing sin ajustar). Se pregunta si la reemplaza y cuándo cargan en `docs/MENSAJE-2026-12-28-datos-la-guia-y-la-carga.md`, **enviado el 2026-12-28, lo mandó el humano. Lo que sigue es esperar el aviso de la carga, no volver a pedirlo.** Tomado de la respuesta: influenciadas = asistidas a 90 días (`brand_assisted_orders_90d`), umbrales de `brand_influence_rate` (`bien` 25, `mal` 15), la last-touch sin semáforo, y el próximo Brand Lift en enero de 2027.
**Descripción.** Un mensaje que diga, clave por clave, qué hace falta en
`SYNAPSE_METRIC_CATALOG` para la pestaña, con las dos mediciones del share
(D7.1), la clave que sobra, los umbrales, la meta de 64,4 % y la fecha del
próximo Brand Lift.
**Criterio de aceptación.**
- Un `MENSAJE-*` con la medición declarada y cada cifra con su consulta.
- Se cierra cuando las filas estén en el catálogo, medido: no cuando datos
  diga que están.

### F7.2 ⬜ Pedirle al backend las consultas de Brand · 🔒 depende de F7.1
**Descripción.** El mensaje que pide B7.1, B7.2 y B7.3, con la clave, la forma
y la consulta de cada una, como F6.1 y F6.2.
**Las consultas ya están medidas** en `docs/AUDITORIA-2026-12-17-consultas-de-brand.md`: 21 de 21 se calculan, y cuatro piden una aclaración de datos antes de pedirlas (§4 de `docs/PROPUESTA-2026-12-17-pestana-brand.md`). Se le preguntaron en `docs/MENSAJE-2026-12-17-datos-cuatro-claves-de-brand.md`, **enviado el 2026-12-17, lo mandó el humano.** **Contestado el mismo día** (`docs/AUDITORIA-2026-12-17-respuestas-de-datos-brand-definiciones.md`): la influencia y el pacing del mes cierran; el CPM de 4,23 y el costo por visita de 0,48 no se reproducen, `financial` no es una familia y la meta de 64,4 % no dice de qué share es. Lo preguntó `docs/MENSAJE-2026-12-17-datos-cpm-costo-por-visita-y-familia.md`, enviado el 2026-12-17. **Contestado el mismo día y todo cierra** (§5 de la auditoría): CPM 0,9957, costo por visita 0,2845, `pacing_fy_annual` en `media`, y la meta de 64,4 % es de `brand_share_spend_total`. **Falta la carga** (medido a las 14:30: 65 filas, sin las columnas nuevas); avisan ellos, **lo que sigue es esperar, no volver a pedirlo.** El catálogo sigue en 65 filas.
**Lleva además** sacar la consulta de `pacing_annual_30m` (`queries.go`), si
datos saca la fila: la meta de 30 M quedó de baja el 2026-12-16.
**Criterio de aceptación.** Se escribe recién con las filas publicadas y
medidas en el catálogo. Pedirle al backend que programe sobre claves que no
existen es el pedido sin medir que costó un viernes el 2026-10-05.

### F7.3 ✅ El embudo, desde el dibujo del `.pen`
**Construido el 2026-12-16**, sin dato real todavía: `PlotFunnel` y `core/funnelLayout.ts`, despachado por `GraphBody` con `grafico: funnel`. La geometría reproduce el frame medida a medida, y las caídas del dibujo (55, 82, 62 y 58 %) salen de los volúmenes. Un flujo que no es una cadena, o con la primera etapa en cero, se declara. Nueve mutaciones, las nueve muertas. **Mirado en `dev:mock`** (panel 42 del muestrario). Lo que falta es B7.3.
**Descripción.** El gráfico `funnel` en `GraphBody`, sobre la forma `flujo`.
El `.pen` lo dibuja en «EMBUDO · Embudo de conversión» (`Librería de
gráficos`). Hoy `GraphBody` lo declara en vez de dibujarlo, y está bien: un
embudo dibujado como sankey miente sobre qué se mira.
**Criterio de aceptación.**
- Se abre el dibujo antes de escribir la primera línea, y el archivo lleva su
  ancla `§PEN`.
- La conversión entre etapas la calcula el cuerpo, como un cociente entre dos
  cifras que ya llegan; el total de cada etapa es el que manda el backend.
- Una prueba que lo rompe a propósito: el embudo que cae a sankey, y la
  conversión calculada sumando enlaces, fallan.
- Se mira en `npm run dev:mock` antes de darlo por construido.

### F7.4 ⬜ Armar y publicar la pestaña Brand de UA MX · 🔒 depende de B7.1, B7.2 y B7.3
**Descripción.** La pestaña con los nueve bloques, en el editor, con el
gráfico que cada uno pide. Publicar en QA es una escritura: la autoriza el
humano.
**Criterio de aceptación.**
- Cada panel se ancla a su clave, con la BASE del catálogo.
- Las dos mediciones del share se ven juntas y se distinguen por la BASE.
- Last-touch sin semáforo; el Brand Lift con la fecha del estudio visible.
- Compuesta contra `Consola · C1 · Brand · UA MX` del `.pen` (D7.5). Lo
  que quede distinto se escribe.
- El share consolidado lleva «% DE LA META» contra 64,4 % (`BRAND_TARGET_SHARE_ANNUAL_PCT`), como en el dibujo.

### F7.5 ⬜ Verificar en QA la pestaña Brand · 🔒 depende de F7.4
**Descripción.** Panel por panel, contra Snowflake del mismo día, como F6.3.
**Criterio de aceptación.**
- Cada cifra coincide con su consulta de agregados. Las diferencias se
  escriben con su causa.
- Se mira la consola abierta, no sólo el cable.

### F7.6 ⬜ El semáforo por fila en la tabla de pacing · 🔒 depende de B7.2
**Descripción.** Datos definió el 2026-12-17 el pacing ajustado por vigencia
(`PACING_ADJUSTED_PCT`), con bien entre 90 % y 110 % y mal fuera de ese
rango. Hoy el semáforo sólo lo pintan la cifra de la `kpi`, el arco y la
barra contra objetivo; la tabla no. El dibujo está en
`Consola · C1 · Brand · UA MX`: una columna «ESTADO» con el estado escrito
(«MAL · POR DEBAJO DE 90%»), del mismo color que el semáforo.
**Criterio de aceptación.**
- Una columna numérica de `table` puede declarar sus umbrales en el panel,
  igual que `thresholds` en la `kpi`, y el estado se calcula con
  `estadoPorUmbral`: el front no lee el `PACING_STATUS` de datos, que es la
  misma regla escrita dos veces.
- El estado se escribe al lado del color, nunca el color solo.
- **Antes de pedirle la columna al backend**, se le pregunta a datos qué
  ajustado lleva una campaña que cruza el fin de mes: la vista repite el
  gasto de toda la vigencia en cada mes, así que en octubre FW26WARMUP
  (29 oct – 17 nov) traería el gasto de noviembre. **Confirmado por el
  humano el 2026-12-17: lo trae.** La pregunta va a datos con la medición
  del catálogo cargado.
