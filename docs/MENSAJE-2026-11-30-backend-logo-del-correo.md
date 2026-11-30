# Para backend · ccef94f: el logo no se ve, y tres detalles · 2026-11-30

**Medido contra `d192280` el 2026-11-30**, sobre una copia del código:

- se leyó el diff de `ccef94f`;
- se corrió `go test ./tests/services/...` en `d192280` y en `8435296`;
- se armó un correo de punta a punta con su código (`NewDDReportMailer`,
  `FilterReportAnswersForDelivery`, `SendReport`, `buildRawMIME`) y se
  decodificó el MIME.

El detalle está en `docs/AUDITORIA-2026-11-30-respuesta-ccef94f.md`.

Hola. Gracias por `ccef94f`. Lo corrimos y casi todo está:

- la plantilla es idéntica a la nuestra;
- el filtro deja sólo las preguntas con respuesta;
- la alerta sale una vez por envío;
- el texto plano viaja al lado del HTML;
- los enlaces llegan enteros;
- la tarjeta de «Inversión» quedó sin meta.

Quedan cuatro cosas.

## 1 · El logo no se ve

En `renderHTML`, `LogoSrc` va como `string`: `"cid:" + reportWordmarkCID`.
`html/template` no deja pasar en un `src` un esquema que no sea `http`,
`https` o `mailto`, y lo cambia por `#ZgotmplZ`. El correo que armamos con su
código trae:

```html
<img src="#ZgotmplZ" … alt="Synapse" …>
```

Se arregla pasándolo como `template.URL("cid:" + reportWordmarkCID)`. Es en
parte nuestro: la cabecera de la plantilla decía «URL» sin aclarar que es el
tipo y no un texto.

## 2 · Una prueba quedó vieja

`TestMaterializer_ProsaUsaLaMonedaDeLaMetricaNoLaDelTenant` espera
`SPEND_TARGET` entre las unidades de la prosa, y sin `TargetField` en `spend`
ya no está. Falla desde `ccef94f`.

`TestSchemaCheck_FaltantesAfectanMetricasYClavesSinQuery` también falla, pero
ya fallaba en `8435296`.

## 3 · El enlace abre el mes del envío

`reportConsoleURL` arma `?period=` con `ClientNow(sentAt)`. Un reporte mensual
que sale el 1 de diciembre con cifras de noviembre enlaza `2026-12`, que es un
mes recién empezado. **Les pedimos usar el período de las cifras**, que ya
viaja en `Sources[].Period`.

De nuestro lado, la consola todavía no lee `?period=` de la dirección: lo
vamos a agregar.

## 4 · El pie del correo

Hoy dice «Recibís este correo porque sos usuario del cliente en Synapse». El
producto tutea, y el dibujo nombra al cliente y a quien lo incluyó:

- usuario: «Recibes este correo porque eres usuario de {cliente} en Synapse y
  {quien lo creó} te incluyó en este reporte»;
- externo: «Recibes este correo porque {quien lo creó} te agregó al reporte
  {nombre} de {cliente}».

Gracias.
