# La respuesta del backend sobre el reporte en QA, medida · 2026-12-21

**Qué se midió.** `58533b7` (y `4854b98`, que sólo anota el hash), cabeza de
`feature/dynamic-dashboard-backend`, leído y corrido en una copia aparte:
`go build` y `go vet ./internal/...` limpios, y las pruebas de
`tests/services` de reportes pasan. Contesta
`MENSAJE-2026-12-17-backend-reportes-en-qa.md`; su respuesta está registrada
en `RESPUESTA-2026-12-17-backend-reportes-en-qa.md`. **QA sin medir**: no
dicen si está desplegado, y comprobarlo es validar el reporte de prueba, que
escribe.

## §1 · La pregunta sin dato · cierra

`skipReasonForAnswer` (`dd_report_mailer.go`) marca `no_data` cuando la
respuesta no tiene ninguna fuente, aunque traiga texto. Es lo que
propusimos. La del NPS del reporte de prueba no consultó ninguna tabla, así
que debería quedar en `skipped` y fuera del correo.

**Consecuencia que conviene saber:** una pregunta de decisión («¿Qué
deberíamos hacer el próximo mes?») tampoco consulta tablas, y también queda
fuera. Es lo que dibuja A7 · Envíos en V5, y lo que dice la pantalla del
editor («no tiene dato: el correo lo dice y no la rellena»).

## §2 · El mes de la fuente · no cierra para «el mes pasado»

`reportPeriodFromSQL` ahora devuelve **el mes en curso del cliente** cuando
el SQL usa fechas relativas (`DATEADD`, `DATE_TRUNC`, `CURRENT_DATE`) y el
último literal está a dos meses o más. Corrido con una prueba descartable,
el 2026-12-17 a las 21:00 UTC:

| SQL | Fuente |
|---|---|
| Mes pasado con `DATEADD(month, -1, …)` y arranque `'2026-01-01'` | `2026-12` |
| Mes pasado con `DATEADD(month, -1, …)`, sin literal | `2026-12` |
| Noviembre con literales `'2026-11-01'` y `'2026-11-30'` | `2026-11` |

**La respuesta es de noviembre y la fuente diría diciembre.** Antes decía
enero; ahora se equivoca por un mes. Las cuatro preguntas del reporte de
prueba piden «el mes pasado», así que las cuatro citarían diciembre. El caso
sin literal ya daba el mes en curso antes del cambio.

**No es una heurística que se pueda afinar con más casos**: el mes del dato
no está en el texto del SQL cuando el filtro es relativo, y lo que lo dice
es el resultado. Se lo devolvemos al backend con la tabla de arriba; ellos
ofrecen afinarlo con el SQL de una corrida.

## §3 · El corte de 60 s · en parte

Las preguntas se contestan en paralelo (`dd_report_answerer.go`), así que
validar y probar tardan lo que la más lenta y no la suma. El corte es el
*idle timeout* del balanceador de QA, que es de operación: piden subirlo a
120 s o más. **Nuestro proxy espera 90 s** (`deploy/nginx.conf.template`):
si suben el balanceador a 120 s, el que corta pasa a ser el nuestro, y hay
que subirlo también.

## §4 · Lo que sigue

1. Saber si `58533b7` está en QA.
2. Con la sesión del humano, validar el reporte de prueba y mandar
   «Enviarme una prueba»: la del NPS fuera, «Enviado · N fuera» en el
   historial, y las fuentes con el mes que den.
3. Decidir el proxy: subirlo a 180 s si suben el balanceador.
