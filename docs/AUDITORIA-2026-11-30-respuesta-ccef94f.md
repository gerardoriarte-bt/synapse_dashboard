# La respuesta del backend en ccef94f, leída y corrida · 2026-11-30

**Qué se revisó:** `docs/RESPUESTA-2026-11-27-backend-plantilla-del-correo.md`
y `docs/RESPUESTA-2026-11-27-backend-meta-de-inversion.md`, que contestan los
dos mensajes del 2026-11-27, y el código de `ccef94f` en
`feature/dynamic-dashboard-backend` (cabeza `d192280`).

**Medido el 2026-11-30**, sobre una copia del código sacada con `git archive`,
sin tocar su repositorio:

- se leyó el diff completo;
- se corrió `go test ./tests/services/...`, en `d192280` y en `8435296`;
- se armó un correo de punta a punta con su código: `NewDDReportMailer` con un
  remitente que captura, `FilterReportAnswersForDelivery`, `SendReport` y
  `buildRawMIME`, y se decodificó el MIME resultante.

**QA no se midió**: la sesión había vencido. No se sabe si `ccef94f` está
desplegado.

## 1 · Lo que está bien

| Pedido | Medido |
|---|---|
| La plantilla | `templates/report.html` es **idéntica byte a byte** a `correo/reporte.html`, y se ejecuta con `html/template` |
| El logo de la plataforma | `synapse-wordmark.png` tiene el mismo SHA-1 que `src/assets/images/wordmark-marca.png`. Los correos de acceso no se tocaron |
| Sólo las preguntas con respuesta | `FilterReportAnswersForDelivery` deja fuera las que traen `Error`, respuesta vacía o alguna fuente `Stale`. Con tres respuestas de prueba (una buena, una vacía, una vencida) quedó una |
| Sin respuestas, no sale | La corrida queda `skipped` y no se manda nada |
| La alerta al admin | Un correo en texto plano a `CreatedBy`, **uno por envío** y no por destinatario, con la pregunta, el motivo, la fuente y la última carga. La prueba no la genera |
| El historial | `DDReportRun` suma `skipped` (jsonb) y el estado `skipped`; la columna la agrega una migración manual idempotente |
| El texto plano | Viaja como `multipart/alternative` junto al HTML |
| `quoted-printable` | El HTML y el texto pasan por `quotedprintable.NewWriter`: `?period=2026-12` llega entero, el `=` viaja como `=3D` y ninguna línea pasa de 78 caracteres |
| La meta de «Inversión» | `spend` ya no declara `TargetField`: la tarjeta sale sin «% DE LA META» |

## 2 · Lo que está mal, del backend

1. **El logo no se ve en ningún correo.** `renderHTML` pasa
   `"LogoSrc": "cid:" + reportWordmarkCID` como `string`, y `html/template`
   descarta en un `src` todo esquema que no sea `http`, `https` o `mailto`: el
   correo armado trae `src="#ZgotmplZ"`. Va como `template.URL`, que es como
   lo pasa `correo/vista-previa.go`. **En parte es nuestro**: la cabecera de
   la plantilla decía «URL» sin decir que es un tipo y no un texto.
2. **Su suite de servicios queda en rojo por este commit.**
   `TestMaterializer_ProsaUsaLaMonedaDeLaMetricaNoLaDelTenant` espera
   `SPEND_TARGET` entre las unidades de la prosa, y sin `TargetField` ya no
   está. Es la prueba la que quedó vieja. La otra falla,
   `TestSchemaCheck_FaltantesAfectanMetricasYClavesSinQuery`, **ya fallaba en
   `8435296`**: no es de este commit.
3. **El enlace abre el mes del envío, no el de los datos.**
   `reportConsoleURL` usa `ClientNow(sentAt)`: un reporte mensual que sale el
   1 de diciembre con cifras de noviembre enlaza `?period=2026-12`. El período
   de las cifras viaja en `Sources[].Period`.
4. **El pie dice «Recibís … sos usuario del cliente en Synapse»**: en voseo,
   cuando el producto tutea («Elige», «Recibes» en el dibujo A7), y sin el
   nombre del cliente ni del reporte. El dibujo dice «Recibes este correo
   porque eres usuario de Terpel Colombia en Synapse y María Benítez te
   incluyó en este reporte».

## 3 · Lo que es nuestro

1. **La consola no lee `?period=`.** El período vive en el estado de
   `ConsoleContainer.tsx`; nada lo toma de la dirección. **Les pedimos un
   enlace que nuestro front no sabe abrir**: hoy «Abrir en Synapse» abre el
   mes en curso con cualquier período.
2. **Un envío saltado se vería como «Falló».** `adaptarCorridaDeReporte`
   (`src/api/admin.ts`) traduce a `error` todo lo que no sea `ok` ni
   `partial`, y P6.13 pide que se vea como saltado. El campo `skipped` no está
   en `contracts/synapse-admin-wire.yaml`. Es F6.12, que con esto se destraba.
3. **Un envío con preguntas fuera ahora es `partial`**, que el historial
   rotula «Con fallas». No falló nada: conviene que diga que hubo preguntas
   fuera.

## 4 · Lo que el cambio no arregla

**El texto de «Decisiones» va a seguir mezclando las bases.** La prosa recibe
la fila entera de `KPISQL` (`current: snap.Cur`), con `spend` en
`TOTAL_AD_SPEND`, `spend_target` en la base de `GROSS_SPEND` y `roas` sobre
`GROSS_SPEND`. Quitar el medidor arregla la tarjeta, no la prosa. Lo destraba
la respuesta de datos sobre `BUDGET_TARGET`.
