# Para el equipo de backend · `58533b7` en QA: validar sigue cortando, y el mes de la fuente · 2026-12-21

> **No se envió · decisión humana del 2026-12-21**: va junto con el próximo pedido de despliegue (`MENSAJE-2026-12-17-backend-desplegar-el-front.md`), cuando haya más contenido. Ese día se vuelve a medir y se reescribe.
>
> **No se envía · lo reemplaza `MENSAJE-2026-12-21-backend-desplegar-el-front-y-reportes.md`** (2026-12-21), que junta este pedido con el otro en espera, medido de nuevo.

**Medido contra `58533b7` el 2026-12-21**: leído y corrido en una copia
aparte (`go build`, `go vet` y sus pruebas de reportes pasan), y en QA con
el reporte de prueba de UA MX. De nuestro lado, el proxy del front espera
90 s (`deploy/nginx.conf.template`), así que el corte de 60 s no es nuestro.
El detalle está en `docs/AUDITORIA-2026-12-21-respuesta-58533b7.md`.

Hola. Gracias por `58533b7`. Sacar del correo la pregunta sin fuentes es lo
que pedimos, y lo dejamos así. Quedan dos cosas.

## 1 · En QA, validar sigue cortando a los 60 s

Hoy, con el reporte de prueba de UA MX (cinco preguntas), «Generar las
respuestas» dio **504 a los 60 s dos veces seguidas**, y ninguno de los dos
intentos dejó corrida en `runs`. El 17, antes de este commit y con las
preguntas en serie, el segundo intento pasó en 59 s.

**El que corta es un nginx delante de `qa-synapse-api.lobueno.co`**, no el
balanceador. Lo medimos en un tercer intento, guardando la respuesta entera:
504 a los 60,2 s con la página de error de nginx (`text/html`, 562 bytes,
con el relleno para Internet Explorer), y `Server: nginx` en ese host. Los 60
s son el `proxy_read_timeout` por defecto de nginx. El nginx que está delante
del front (`qa-synapse.lobueno.co`) probablemente tiene el mismo valor.

Con las preguntas en paralelo esperábamos bastante menos del minuto. Por
eso preguntamos:

- **¿Qué commit corre hoy en QA?** No encontramos una ruta que lo diga. Si
  pudieran exponer el commit en alguna ruta sin sesión, nos ahorraría esta
  pregunta cada vez.
- Si es `58533b7`: **¿cuánto tarda cada pregunta** en sus logs? Si Cortex
  las atiende de a una, el paralelo no ayuda, y lo que lo resuelve es subir
  el tiempo de espera de los nginx.
- **¿Pueden subir `proxy_read_timeout` a 180 s en los dos nginx de QA**, el
  de la API y el que está delante del front? Nosotros subimos el nuestro a
  180 s en el mismo despliegue, para no pasar a ser el que corta.

Mientras validar no pase, no podemos mandar la prueba y ver en QA la
pregunta del NPS fuera del correo.

## 2 · El mes de la fuente: para «el mes pasado» ahora dice el mes en curso

Corrimos `reportPeriodFromSQL` de `58533b7` con una prueba descartable, con
la hora del 2026-12-17 a las 21:00 UTC:

| SQL | Fuente |
|---|---|
| Mes pasado con `DATEADD(month, -1, …)` y arranque `'2026-01-01'` | `2026-12` |
| Mes pasado con `DATEADD(month, -1, …)`, sin literal | `2026-12` |
| Noviembre con `'2026-11-01'` y `'2026-11-30'` | `2026-11` |

La respuesta es de noviembre y la fuente diría diciembre: antes decía enero,
ahora se equivoca por un mes. Las cuatro preguntas del reporte de prueba
piden «el mes pasado».

Cuando el filtro es relativo, el mes no está escrito en el SQL, así que
afinar la regla del texto no alcanza. **¿Se puede sacar del resultado?**
Por ejemplo, si la consulta devuelve una columna de mes o de fecha, tomar
el mayor valor de esa columna. Si no la devuelve, preferimos que la fuente
no diga mes antes que uno equivocado.

Gracias.
