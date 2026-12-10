# Para el equipo de backend · desplegar `955c5f3` y el front en QA · 2026-12-10

**Medido contra `d19eb06` el 2026-12-10**, cabeza de
`feature/dynamic-dashboard-backend`: se leyó el diff de `955c5f3`, se corrió
`go test ./...` y se armó un correo de punta a punta con su código
(`docs/AUDITORIA-2026-12-10-respuesta-955c5f3.md`). Del front, `main` sigue
en `a4f00fd` para `src/`. En QA, ese día y sólo leyendo: el `index.html` de
`qa-synapse.lobueno.co` tiene `last-modified` del 2026-11-26 a las 19:49 GMT,
así que el front no se desplegó desde entonces.

Hola. Gracias por `955c5f3`: lo corrimos y está todo lo que pedimos el 30 y
el 1. El logo se ve, el pie dice quién incluyó a cada uno, el enlace toma el
mes de las cifras y las nueve claves están.

## Lo que les pedimos

**Desplegar en QA las dos partes**:

1. **El backend en `955c5f3`** (o `d19eb06`, que sólo agrega documentos). No
   trae migraciones ni variables nuevas. Después, `sync-catalog` y
   materializar octubre y noviembre de UA MX, para que las nueve claves
   tengan cifra.
2. **El front desde `main` (`a4f00fd`)**, el mismo que pedimos el 1 de
   diciembre (`docs/MENSAJE-2026-12-01-backend-desplegar-el-front.md`). Si ya
   lo tenían en curso, es el mismo.

## Cómo lo comprobamos

Con los dos en QA:

- **Un envío de prueba** de un reporte de UA MX: el logo, el pie con el
  nombre de quien lo creó, y el enlace a la consola con el mes de las cifras.
- **Las nueve claves en octubre**, contra la tabla del mensaje del 30. Una
  cambió por datos, no por ustedes: `bounce_rate_total` tiene que dar 30,37.
- **«Inversión» sin «% DE LA META»**.
- **El editor y la consola** abren en el último mes con dato, y el editor
  tiene su selector de mes.

Gracias.
