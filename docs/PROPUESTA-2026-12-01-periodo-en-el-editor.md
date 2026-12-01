# Propuesta · el período en el editor · 2026-12-01

**Qué pasó.** El 1 de diciembre el humano no pudo trabajar el dashboard de UA
MX en el editor: el mes en curso no tenía dato y no había forma de mirar
noviembre. Lo reportó así: «debería poder revisar las métricas por fechas en el
editor también».

**Qué se construyó.** Un selector «Período» en la barra del lienzo (B2), junto
a «Deshacer» y «Rehacer», en `src/surfaces/builder/PeriodoDelLienzo.tsx`.

- Ofrece los meses del cliente desde su mes en curso hacia atrás, dos años,
  **nunca uno futuro**, igual que «Cargar meses» de A5. El mes en curso lleva
  «· en curso».
- El mes elegido se le pide al servicio con
  `GET /admin/layouts/{layoutId}/preview?period=`, que lo lee desde antes
  (`PreviewLayout` en `d1922808`). Lo usan el lienzo, la biblioteca y la
  vista previa (B5): componer mirando un mes y previsualizar otro serían dos
  dashboards.
- **Elegir manda sobre la caída** al último mes con cifra (#170): un mes
  elegido vacío se muestra vacío, cada panel dice por qué, y el aviso de la
  caída se va, porque ya no hubo sustitución.
- Se ve también en una versión publicada: mirarla en otro mes no la edita.
- Al cambiar de cliente, lo elegido vuelve a cero.

## Dónde difiere del `.pen`

**B2 no dibuja un control de período.** B5 sí: «Selector de período» en su
navbar, una caja de 32 con el mes en mono y un chevron. Se tomó esa anatomía.

**No va en el navbar del editor**, como en B5, porque ahí el contexto se mira
y no se toca: el rol y el dashboard se eligen en B1, y un control entre textos
de contexto parecería uno más de ellos (ver `BuilderChrome.tsx`). La barra del
lienzo está siempre a la vista mientras se compone.

**Lo que se propone a diseño**: dibujar el selector en B2, y decidir si el
contexto del navbar pasa a incluir el período —el de B5 ya lo tiene— o si se
queda en la barra del lienzo.

## Lo que no hace

- **No sabe qué meses tienen dato antes de pedirlos.** El cable no lo dice, y
  las corridas de `GET /admin/materialize/runs` no alcanzan: el programador
  corre todos los días el mes en curso y el anterior, y las más recientes
  tapan los meses viejos ya cargados. Si un día el servicio ofrece la lista
  de meses con dato por cliente, el selector puede marcar los vacíos.
- **No ofrece semanas ni trimestres**: el editor compone por mes, como la
  caída.
