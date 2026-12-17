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
