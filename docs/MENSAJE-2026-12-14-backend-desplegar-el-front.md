# Para el equipo de backend · desplegar el front de `main` en QA · 2026-12-14

**Medido contra `8777e16` el 2026-12-14**, que es `main` hoy: `verify` e `imagen`
pasan en el CI. Del lado de QA, ese mismo día y sólo leyendo: el `index.html` de
`qa-synapse.lobueno.co` tiene `last-modified` del 2026-12-10 a las 19:39 GMT,
y `GET /admin/tenants/{tenantId}/reports/{reportId}/runs` contesta 200 con
fuentes sin `freshness`. Desde lo que sirve QA, el único cambio en `src/` es
`5c583fd`, y la imagen sube BusyBox en el #185.

Hola. Gracias por el despliegue del 10. Al recorrerlo encontramos un defecto
nuestro, ya corregido, y les pedimos **desplegar el front desde `main`
(`8777e16`) en QA**. De su lado no hace falta nada más.

## Qué arregla

En la administración de reportes, tres pantallas caían en «Algo falló en esta
pantalla»:

- **Ver envíos** de un reporte;
- **Generar las respuestas**, al validar;
- el resultado de **Enviarme una prueba**.

El servicio contestaba bien. Desde `79d2e68` una fuente sin feed llega sin
`freshness`, como nos avisaron el 25 de noviembre, y nosotros no lo habíamos
transcripto: la pantalla esperaba el campo vacío, no ausente. Es el PR #183.

## La imagen

También sube BusyBox a `1.37.0-r32` (`busybox`, `busybox-binsh` y
`ssl_client`), por CVE-2026-140044 (HIGH). Es el PR #185: con eso el escaneo
de la imagen vuelve a dar 0 altas y críticas.

## Cómo lo comprobamos

En el reporte de prueba de UA MX:

1. **Ver envíos** muestra las corridas, y `GLD_PRODUCTO_ANALYTICS` dice «sin
   fecha de carga».
2. **Generar las respuestas** dibuja las cuatro preguntas.

Gracias.
