# Para el equipo de backend · desplegar el front de `main` en QA · 2026-12-17

> **No se envió · decisión humana del 2026-12-17**: el despliegue se pide cuando `main` traiga cambios de peso; sólo con el embudo no cambia nada visible. Ese día se vuelve a medir y se reescribe con la cabeza de `main`.
>
> **No se envía · lo reemplaza `MENSAJE-2026-12-21-backend-desplegar-el-front-y-reportes.md`** (2026-12-21), que junta este pedido con el otro en espera, medido de nuevo.

**Medido contra `bb731c5` el 2026-12-17**, que es `main` hoy: `npm run verify`
pasa en local y en el CI. Del lado de QA, ese mismo día y sólo leyendo: el
`index.html` de `qa-synapse.lobueno.co` tiene `last-modified` del 2026-12-14
a las 15:33 GMT, que es el front de `8777e16` que pedimos ese día. Desde ahí,
lo que cambia en `src/` es `6207812` (el embudo) y un comentario en
`ReportRuns.tsx`; la imagen no cambia.

Hola. Les pedimos **desplegar el front desde `main` (`bb731c5`) en QA**. De
su lado no hace falta nada más: no hay variables nuevas ni cambios en la
imagen.

## Qué trae

**El gráfico de embudo** (`funnel`), para la pestaña Brand de UA MX. Hoy un
panel con ese gráfico se declara en vez de dibujarse; con este front se
dibuja como en el diseño, con la caída entre cada etapa.

**Todavía no se ve en ninguna pantalla**: ningún panel publicado lo usa. Lo
va a usar el embudo de Brand (desde el carrito hasta la compra) cuando datos
cargue las filas de Brand en el catálogo y ustedes registren su consulta, que
les vamos a pedir aparte. Desplegarlo ahora es para que esté listo y no haya
que esperar un despliegue más ese día.

## Cómo lo comprobamos

1. El `index.html` de QA cambia de fecha y de bundle.
2. La consola y la administración de UA MX se ven como hoy: los 29 paneles
   disponibles y el historial de envíos del reporte de prueba.

Gracias.
