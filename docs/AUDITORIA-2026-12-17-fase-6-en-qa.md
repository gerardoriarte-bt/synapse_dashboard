# La Fase 6 en QA, lo que se pudo medir leyendo · 2026-12-17

**Cómo se midió.** QA con `9f8ad91` (confirmado por el rótulo nuevo,
`AUDITORIA-2026-12-17-qa-con-9f8ad91.md`) y el front del 2026-12-14 (bundle
`index-tB57B6a0.js`, `last-modified` 14 dic 15:33 GMT, con «Quedaron fuera del
correo» y «No se envió» en sus chunks). Sólo lecturas de la API de
administración, el 2026-12-17.

**La sesión abierta en el navegador es la de `jose.rodriguez@lobueno.co`
(superadmin), no la del humano.** Lo que escribe en QA —validar, activar,
mandar una prueba— queda a su nombre, y «Enviarme una prueba» le llega a él.
Por eso esta auditoría se queda en lo que se lee. **La carga de meses de esta
tarde** (`AUDITORIA-2026-12-17-qa-con-9f8ad91.md` §2) **quedó registrada a su
nombre**.

## §1 · F6.4 · las rutas de reportes, contra el cable

Las cuatro lecturas contestan 200 con los campos de
`contracts/synapse-admin-wire.yaml`, con los tipos declarados:

| Ruta | Resultado |
|---|---|
| `GET /admin/tenants/{tenantId}/reports` | Un reporte, con sus 19 campos de `Report` |
| `GET /admin/tenants/{tenantId}/reports/{reportId}` | Igual; el destinatario trae los campos de `ReportRecipient` que aplican a un usuario (sin `email`, que es de externo) |
| `GET /admin/tenants/{tenantId}/reports/{reportId}/runs` | 8 corridas, `validation/ok` y `delivery/ok`. `skipped` y `error` no vienen: son opcionales y ninguna corrida los tiene |
| `GET /admin/report-external-notices` | 200 con lista vacía |

Las cuatro llevan ahora `x-verificado-en: 9f8ad91`. **Las seis de escritura
siguen sin medir** (crear, editar, validar, activar, pausar, probar).

## §2 · Lo que se ve en el reporte de prueba

«Prueba de reporte · QA 2026-11-25», de UA MX, **validado y no activo**:
diaria a las 09:20, cuatro preguntas, un destinatario. Último envío el 14 de
diciembre a las 09:23, a `gerardo.riarte@buentipo.com`.

**La fuente cita un mes que no es el de la pregunta.** En la validación del
14 a las 11:27, «¿Cuánto vendimos el mes pasado…?» contesta con noviembre y
su fuente dice `GLD_PRODUCTO_ANALYTICS · 2026-01`; la de inversión dice
`2026-12`. Es el defecto de `reportPeriodFromSQL` que ya se vio el 25 de
noviembre. **No se sabe si sigue con `9f8ad91`**: la validación es del 14, y
volver a validar es una escritura.

## §3 · Lo que no se pudo cerrar, y por qué

| Tarea | Lo que falta | Por qué no se hizo |
|---|---|---|
| F6.3 | Terpel en QA | Sigue esperando que datos registre su llave. Cambiar de cliente cambia el token de la sesión, que no es del humano |
| F6.4 | Las seis rutas de escritura | Escriben en QA a nombre de José |
| F6.9 | Mirar un correo real en dos clientes | «Enviarme una prueba» se lo manda a quien tiene la sesión |
| F6.11 | La plantilla conectada (logo, sin colores, texto plano) | Mismo correo |
| F6.12 | «Enviado · N fuera» y «No se envió» en QA | Ningún envío tiene preguntas fuera; producir uno es crear o editar un reporte |
| §2 | Si la fuente sigue citando otro mes | Volver a validar |

**Con la sesión del humano** se hace todo en un rato: validar el reporte de
prueba (dice si la fuente sigue mal), «Enviarme una prueba» (F6.9 y F6.11), y
agregarle una pregunta sin dato para ver la alerta (F6.12).

## §4 · Con la sesión del humano · 2026-12-17, tarde

**Autorizado por el humano** («si avanza»), con su sesión
(`gerardo.riarte@buentipo.com`, rol `Admin` de UA MX).

**Se le agregó una quinta pregunta sin dato al reporte de prueba**: «¿Cuál fue
el NPS de las tiendas físicas el mes pasado?». Al guardar volvió a borrador,
como dice la pantalla.

**Validar dio 504 la primera vez** («El servicio respondió 504 sin cuerpo») y
no quedó ninguna corrida. El segundo intento terminó y quedó registrado:
`validation/ok` a las 21:20 UTC, cinco respuestas, y el reporte `validated`.
Con cinco preguntas la validación pasa el minuto, y el proxy corta antes.

**La pregunta sin dato pasa la validación como si tuviera respuesta.** El
agente contesta «No hay datos disponibles sobre NPS de tiendas físicas…», sin
`sources` y sin `error`, y la corrida queda `ok`. P6.12 dice que una pregunta
sin dato no sale en el correo; si el backend la reconoce por `error` o por un
estado, ésta no lo tiene. Se confirma con el correo.

**La fuente sigue citando otro mes con `9f8ad91`.** Las cuatro preguntas con
dato contestan con noviembre de 2026 (y la de los últimos siete días, con el
10 al 16 de diciembre), y todas sus fuentes dicen `2026-01`. Es el defecto de
`reportPeriodFromSQL` del 25 de noviembre; no está corregido.

**«Enviarme una prueba» dio 504 la primera vez**, y el correo no llegó
(confirmado por el humano). El error apareció en pantalla después de un
rato, no al volver el botón. **El segundo intento contestó 200 en 59 s** y
quedó `test/ok` a las 21:25 UTC, enviado a `gerardo.riarte@buentipo.com`, con
las cinco respuestas y **sin `skipped`**: la pregunta del NPS va en lo
mandado, sin fuentes.

**El corte es de 60 s y no es nuestro nginx**, que espera 90 s
(`deploy/nginx.conf.template`). Validar y probar regeneran las cinco
respuestas con el agente, y con cinco preguntas rondan el minuto: pasan o no
según cuánto tarde el agente. Es una capa del backend o de la
infraestructura de QA; lo pide el mensaje al backend.

**Al recargar «Validar» la pantalla dice «Todavía no se generó»** en las cinco
preguntas, aunque la validación de las 21:20 existe. Es nuestro: la pantalla
sólo muestra lo que generó en esa visita.

**Confirmado por el humano: la pregunta del NPS sale en el correo.** La
causa está en `9f8ad91`: `skipReasonForAnswer` (`dd_report_mailer.go`)
marca `no_data` sólo si `Answer` viene vacío, y el agente escribe «No hay
datos…». Lo pide `MENSAJE-2026-12-17-backend-reportes-en-qa.md`, con el
período de las fuentes y el corte de 60 s.

**El reporte de prueba quedó con la pregunta del NPS y validado, sin
activar.** Se deja así para volver a probar cuando el backend lo corrija.
