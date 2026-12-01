# Para el equipo de backend · desplegar el front de `main` en QA · 2026-12-01

**Medido contra `a4f00fd` el 2026-12-01**, que es `main` hoy: `verify` y la
imagen pasan en el CI. Del lado de QA, ese mismo día y sólo leyendo: el front
que sirve `qa-synapse.lobueno.co` es del 2026-11-26 a las 19:49 GMT
(`last-modified` de su `index.html`), y su JavaScript no trae el selector de
mes del editor («Período del dato»). Sus rutas: el editor pide
`GET /admin/layouts/{layoutId}/preview?period=YYYY-MM`, que su servicio lee
desde antes (`PreviewLayout` en `d1922808`).

Hola. Les pedimos **desplegar el front desde `main` (`a4f00fd`) en QA.** De
su lado no hace falta nada más: la API de QA ya sirve lo que este front usa.

## Por qué

Hoy, día 1, el mes en curso no tiene datos, y en QA:

- **El editor no deja trabajar**: abre en diciembre, todos los paneles dicen
  «No hay datos calculados» y no hay forma de mirar noviembre.
- **La consola cae un solo mes**: si el anterior tampoco tiene dato, queda
  igual de vacía.

## Lo que entra

| PR | Qué |
|---|---|
| #172 | El editor tiene un selector de mes, arriba del lienzo y en la vista previa |
| #170 | El editor abre en el último mes con dato, y lo dice |
| #173 | La consola retrocede hasta el primer mes con dato, y nombra los meses en el aviso |
| #161 | El enlace a la consola con `?period=` se respeta también después del login |
| #162 | El historial de envíos dice qué preguntas quedaron fuera del correo. Usa `status: skipped` y `skipped[]` de su `ccef94f`; si QA todavía no lo tiene, el historial se ve como hoy |
| #168 | La imagen: nginx 1.30.8, y OpenSSL y `libxml2` corregidos. El escaneo da 0 altas y críticas |
| #169, #174 | Dependencias de desarrollo y de las pruebas. No cambian la aplicación |

## Cómo lo comprobamos

En el editor de UA MX:

1. Abre en el último mes con cifra —noviembre, si ya está materializado—, y
   arriba del lienzo dice «Dato de» ese mes, con el aviso de que diciembre
   todavía no tiene datos.
2. Elegir otro mes en ese selector cambia los paneles, la biblioteca y la
   vista previa.

En la consola, lo mismo: abre en el último mes con dato y lo dice.

Gracias.
