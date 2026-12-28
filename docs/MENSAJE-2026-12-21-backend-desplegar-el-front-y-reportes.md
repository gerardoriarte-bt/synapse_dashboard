# Para el equipo de backend · desplegar el front, y lo que falta de los reportes · 2026-12-21

> **Enviado el 2026-12-21, lo mandó el humano.**

**Medido contra `4854b98` el 2026-12-21**: es la cabeza de
`feature/dynamic-dashboard-backend` ese día, la misma del 17 (`58533b7` y su
nota). `58533b7` se leyó y se corrió en una copia aparte: `go build`, `go vet`
y sus pruebas de reportes pasan. En QA, ese día: el front es el del 14
(`index-tB57B6a0.js`, `last-modified` 14 dic 15:33 GMT), y validar el
reporte de prueba de UA MX dio 504 a los 60 s tres veces, con la sesión del
humano. De nuestro lado, `main` (`785c7f1`) pasa `npm run verify` en
local y en el CI. El detalle está en
`docs/AUDITORIA-2026-12-21-respuesta-58533b7.md`.

Hola. Gracias por `58533b7`: sacar del correo la pregunta sin fuentes es lo
que pedimos. Son tres cosas: desplegar el front, el corte de 60 s al
validar, y el mes de la fuente.

## 1 · Desplegar el front de `main` (`785c7f1`) en QA

No hay variables nuevas. La imagen cambia en una sola configuración: el
proxy del front espera 180 s a la API, en vez de 90 (ver el punto 2).

Qué trae:

- **«Validar» muestra la última validación guardada.** Hoy, al volver a la
  pantalla, las preguntas dicen «Todavía no se generó» aunque la validación
  esté en `runs`.
- **El proxy del front espera 180 s.**
- **El gráfico de embudo**, para la pestaña Brand de UA MX. Todavía no se ve
  en ninguna pantalla: lo va a usar el embudo de Brand cuando datos cargue
  sus filas en el catálogo.

## 2 · En QA, validar sigue cortando a los 60 s

Hoy, con el reporte de prueba de UA MX (cinco preguntas), «Generar las
respuestas» dio **504 a los 60 s tres veces**, y ningún intento dejó corrida
en `runs`: la última validación sigue siendo la del 17. Ese día, antes de
`58533b7` y con las preguntas en serie, el segundo intento pasó en 59 s.

**El que corta es un nginx delante de `qa-synapse-api.lobueno.co`**, no el
balanceador. En el tercer intento guardamos la respuesta entera: 504 a los
60,2 s con la página de error de nginx (`text/html`, 562 bytes, con el
relleno para Internet Explorer), y ese host contesta con `Server: nginx`.
Los 60 s son el `proxy_read_timeout` por defecto de nginx. El nginx que
está delante del front (`qa-synapse.lobueno.co`) probablemente tiene el
mismo valor.

Con las preguntas en paralelo esperábamos bastante menos del minuto. Por
eso preguntamos:

- **¿Pueden subir `proxy_read_timeout` a 180 s en los dos nginx de QA**, el
  de la API y el que está delante del front? El nuestro ya va en 180 s con
  este despliegue.
- **¿Qué commit corre hoy en QA?** No encontramos una ruta que lo diga. Si
  pudieran exponer el commit en alguna ruta sin sesión, nos ahorraría esta
  pregunta cada vez.
- Si es `58533b7`: **¿cuánto tarda cada pregunta** en sus logs? Si Cortex
  las atiende de a una, el paralelo no ayuda.

Mientras validar no pase, no podemos mandar la prueba y ver en QA la
pregunta del NPS fuera del correo.

## 3 · El mes de la fuente: para «el mes pasado» ahora dice el mes en curso

Corrimos `reportPeriodFromSQL` de `58533b7` con una prueba descartable, con
la hora del 2026-12-17 a las 21:00 UTC:

| SQL | Fuente |
|---|---|
| Mes pasado con `DATEADD(month, -1, …)` y arranque `'2026-01-01'` | `2026-12` |
| Mes pasado con `DATEADD(month, -1, …)`, sin literal | `2026-12` |
| Noviembre con `'2026-11-01'` y `'2026-11-30'` | `2026-11` |

La respuesta es de noviembre y la fuente diría diciembre: antes decía enero,
ahora se equivoca por un mes. Es el caso de las preguntas del reporte de
prueba que piden «el mes pasado».

Cuando el filtro es relativo, el mes no está escrito en el SQL, así que
afinar la regla del texto no alcanza. **¿Se puede sacar del resultado?**
Por ejemplo, si la consulta devuelve una columna de mes o de fecha, tomar
el mayor valor de esa columna. Si no la devuelve, preferimos que la fuente
no diga mes antes que uno equivocado.

## Cómo lo comprobamos

1. El `index.html` de QA cambia de fecha y de bundle.
2. Con los nginx en 180 s, validar el reporte de prueba pasa y deja su
   corrida en `runs`. Al volver a «Validar», las respuestas siguen ahí.
3. «Enviarme una prueba» llega sin la pregunta del NPS, y el historial dice
   «Enviado · 1 fuera».
4. Con el arreglo del punto 3, las fuentes de «el mes pasado» dicen
   `2026-11`, o no dicen mes.

Gracias.
