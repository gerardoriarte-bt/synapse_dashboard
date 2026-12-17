# Para el equipo de backend · el reporte por correo en QA, tres cosas · 2026-12-17

**Medido contra `9f8ad91` el 2026-12-17**, en QA (el rótulo «USD · POR
ORDEN» confirma que está desplegado) y leyendo su código en ese commit:
`dd_report_mailer.go` (`skipReasonForAnswer`), `dd_report_service.go` (el
envío de prueba) y `dd_report_sources.go` (`reportPeriodFromSQL`). De nuestro
lado, el proxy del front espera 90 s (`deploy/nginx.conf.template`). El
detalle está en §4 de `docs/AUDITORIA-2026-12-17-fase-6-en-qa.md`.

Hola. Probamos el reporte de prueba de UA MX con una quinta pregunta que no
tiene dato. El correo llega y el historial guarda bien cada envío. Encontramos
tres cosas.

## 1 · Una pregunta sin dato llega igual al correo

Le agregamos «¿Cuál fue el NPS de las tiendas físicas el mes pasado?». El
agente contesta en texto: «No hay datos disponibles sobre NPS de tiendas
físicas en las fuentes de información a las que tengo acceso…», sin
`sources` y sin `error`.

`skipReasonForAnswer` sólo la marca `no_data` cuando `Answer` está vacío, y
el agente nunca la deja vacía: escribe que no hay dato. Así, la corrida
`test` de las 21:25 UTC quedó `ok`, sin `skipped`, y **la pregunta salió en
el correo**. Lo que se acordó (P6.12) es que no le llegue a quien recibe, y
que el admin se entere.

**Una propuesta, para que decidan ustedes:** que una respuesta **sin ninguna
fuente** cuente como `no_data`. En las otras cuatro preguntas el agente
consultó al menos una tabla y quedó en `sources`; en ésta no consultó
ninguna. La otra opción es que el agente devuelva una señal explícita de que
no encontró dato, pero eso depende del prompt.

## 2 · La fuente sigue citando otro mes

Las cuatro preguntas con dato contestan con noviembre de 2026 (y la de «los
últimos 7 días» con el 10 al 16 de diciembre), y **todas sus fuentes dicen
`2026-01`**. Es lo que vimos el 25 de noviembre.

`reportPeriodFromSQL` ya toma el mes literal más reciente del SQL, pero si
el agente filtra el mes con una expresión relativa (`DATEADD`,
`DATE_TRUNC`) y sólo escribe un literal para el arranque de la comparación,
el más reciente sigue siendo enero. No vemos el SQL desde la API, así que
esto es una suposición: ¿pueden mirar el SQL de esas cuatro respuestas?

## 3 · Validar y probar cortan a los 60 s

Con cinco preguntas, validar y «Enviarme una prueba» dieron **504** la
primera vez, sin cuerpo y sin dejar corrida. El segundo intento de la prueba
contestó 200 en **59 s**. Nuestro proxy espera 90 s, así que el corte de 60 s
está más adelante: el balanceador de QA o el servidor HTTP del servicio.

Las dos rutas regeneran todas las respuestas con el agente en la misma
petición, y con cinco preguntas rondan el minuto. **¿Pueden subir ese límite
para estas dos rutas**, o devolver la corrida y terminar en segundo plano?

Con el punto 1 resuelto volvemos a mandar la prueba y miramos la alerta al
admin.
