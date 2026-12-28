# CLAUDE.md

Guía para Claude Code (claude.ai/code) al trabajar en este repositorio.

## Qué es esto

El **front dinámico de Synapse**: un renderizador puro de React que no tiene
ninguna pantalla escrita. El backend manda el layout, el catálogo y los datos; el
front los dibuja. Synapse es la consola de inteligencia de negocio para tenants
de retail; el primer cliente es UA MX.

**Fase actual: traslado de `render/`.** La Fase 0 está cerrada salvo el login; la
Fase 1 es portar el motor de panel desde el repositorio archivado.

## Cadena de autoridad

| Fuente | Define | Autoridad |
|---|---|---|
| `nuevo-desarrollo.md` | Arquitectura del front dinámico | **Normativo** |
| `plan-de-trabajo.md` | Las tareas con fase, estado y criterio · **el conteo sale de `docs/ESTADO.md`** | **Fuente del plan** |
| `plan-fase-6.md` | **La Fase 6**: las métricas de cada cliente y el reporte programado · desde el 2026-11-03 | **Fuente del plan** · `npm run plan` lee los tres |
| `plan-fase-7.md` | **La Fase 7**: la pestaña Brand de UA MX y el embudo · desde el 2026-12-16 | **Fuente del plan** |
| `contracts/synapse-api.yaml` | Forma de las respuestas del backend | **El contrato**, y su casa |
| `.cursorrules` | Idioma, estructura, convenciones de componente | Normativo |
| `tareas-front-back.md` | El desglose original del backend | Histórico · lo extiende `plan-de-trabajo.md` |

**`design/` vive acá desde el 2026-09-03**, que es el mismo camino que ya había
hecho `contracts/`. Son las dos fuentes que la puerta necesita, y tenerlas dentro
es lo que hace que un clone limpio o un runner de CI puedan correr `verify`:
antes `token-drift` y `spec-anclas` salían ⊘ BLOQUEADO, que es honesto pero no
verifica nada.

| Archivo | Qué manda |
|---|---|
| `design/design.md` | Reglas duras de producto. **Normativa** |
| `design/Synapse_v2.pen` | Los tokens **y las pantallas dibujadas**. Ver abajo |

**El `.pen` NO es solo los tokens, y creerlo costó trabajo.** Hasta el 2026-09-15
esta tabla decía «los tokens, la fuente de `tokens.css`», y con eso se
construyeron diez pantallas de admin y builder **sin abrirlo**. Adentro estaban
las quince diseñadas —B1–B6, A1–A6—, cada una con una nota de racional, más los
tres tipos de estado vacío y el de carga.

**Se lee como JSON plano**, igual que hace `tools/gen-tokens.py`:

```python
import json, pathlib
d = json.loads(pathlib.Path('design/Synapse_v2.pen').read_text())
[c['name'] for c in d['children']]          # las pantallas y sus notas
```

Los nodos `note` llevan el porqué de cada pantalla y son lo que hay que leer
**antes** de construirla: qué se deriva y qué se copia, qué es dato mock, qué S3
la originó. Los `frame` llevan el texto literal de la UI, que es más específico
que `design.md` — ahí está «SE SOLAPA CON "DOCE MESES"» donde la spec solo decía
«el panel en conflicto se marca».

**Y `pen-pantallas` lo hace cumplir desde el 2026-09-21**: no se construye una
pantalla dibujada sin declarar que se miró el dibujo.

**Donde el `.pen` y `design.md` difieran, gana el `.pen` para lo visual y el
literal de la UI**; `design.md` sigue mandando en las reglas duras.

**El `.pen` se diseña acá** · decisión humana del 2026-11-18: «los diseños del
`.pen` se hacen aquí». No hay un equipo de diseño aparte que revise, así que no
se le pide revisión a nadie: el agente dibuja en el `.pen`, lo exporta a PNG y lo
mira antes de commitear, y el humano decide. **`design.md` sigue intocable.**
Con Pencil desconectado, el `.pen` se edita como JSON —se reescribe idéntico con
`json.dumps(indent=2, ensure_ascii=False)`— y se exporta con
`pen interactive --in <copia> --out <otra>` y `export_nodes`, siempre sobre una
copia: guardar desde la CLI o Pen.app migra el formato.

Los otros dos normativos siguen en el repositorio hermano
`~/Documents/GitHub/synapse_v2` (`gerardoriarte-bt/Synapse-v2`), archivado:

| Archivo | Qué manda |
|---|---|
| `handoff/parametros-front.md` | Tokens, grilla, anatomía de panel |
| `handoff/design-lint.md` | Las 15 reglas verificables L1–L15 |
| `src/render/` | El motor de panel del que se porta (F1.13a–j) |

Donde dos fuentes difieran, gana la más específica para lo que se está
implementando **y se abre una propuesta de spec**. No se resuelve en silencio, y
el agente no modifica `design.md`.

## Estructura · §4 de `nuevo-desarrollo.md`

```
src/
├── app/         Router, providers, auth guard
├── api/         client · hooks (TanStack) · types · generated.ts
├── tokens/      los tokens del .pen, tema, fuentes
├── catalog/     SOLO tipos y validadores. La tabla llega por API
├── render/      PURO · Panel, bodies, plots, states, primitives, grid
└── surfaces/    console · admin · builder

tests/           TODAS las pruebas, espejando src/. Los mocks de MSW viven acá
```

**Dos fronteras que no se cruzan:**

1. **`render/` no importa VALORES de `api/`.** Los componentes reciben datos por
   props. Es lo que permite que el mismo panel sirva en la consola, en el builder
   y en la vista previa por rol.

   **`import type` sí está permitido, y no es una excepción tolerada: es la
   regla.** El panel recibe el payload por props y la forma de esas props es
   `Payload`, que vive en `api/types.ts`; sin importar ese tipo no hay manera de
   tiparlo. Lo que la frontera impide es la dependencia **en tiempo de
   ejecución** —el cliente, el fetch, el cache—, y un `import type` se borra al
   compilar: con `verbatimModuleSyntax` ni siquiera llega al bundle. Así lo
   implementa `L14` del lint en el repositorio archivado.

   Un grep que busque `from '../api'` a secas marca falsos positivos. El que
   vale excluye `import type`.
2. **`src/api/generated.ts` y `src/tokens/` se generan** —con `npm run gen:api` y
   `npm run gen:tokens`. Editarlos a mano se pierde en la próxima corrida y
   produce deriva silenciosa. Desde F0.12 `token-drift` lo verifica regenerando
   y comparando byte a byte, así que un comentario cambiado también se ve: es
   donde viven `§ANCLA:RADIO-1` y `§ANCLA:TIPO-2`.

## Idioma

- **Identificadores en inglés** — archivos, carpetas, componentes, funciones,
  tipos: `Console.tsx`, `panelStyle()`, `usePanelsBatch`, `BodyProps`.
- **Comentarios y documentación en español.** Es la lengua del equipo, y
  `.cursorrules` cuenta los comentarios como documentación.
- **Textos de UI en español**, que es la lengua del producto.
- **Las claves del contrato NO se traducen.** `payload.valor`, `metric.familia`,
  `panel.tipo`, `estado: 'DISPONIBLE'` llegan como los declara el yaml.
  Traducirlas obligaría a una capa de mapeo en cada frontera, y el contrato es
  compartido con el backend. Se lee `metric.familia` y `panel.colSpan` en la
  misma línea: el lado izquierdo es nuestro, el derecho es del contrato.

**EL PRODUCTO HABLA ESPAÑOL · decidido el 2026-09-25 (humano).** Se levantó la
pregunta al ver la pantalla mezclando los dos idiomas, y **la premisa era al
revés de lo que parecía**. Medido ese día contra las cuatro fuentes:

| Fuente | Idioma | Quién la controla |
|---|---|---|
| **El `.pen`** · normativo para el literal de UI | **Español** · `Resumen ejecutivo`, `TODOS LOS CANALES`, `PERÍODO` | Diseño · no lo modificamos |
| **El catálogo de Snowflake** · el real, firmado | **Español** · `Ingresos`, «Venta total del sitio medida por Adobe Analytics…» | Datos |
| Nuestro chrome | Español | Nosotros |
| La semilla del backend | **Inglés** · `Executive summary`, `ALL CHANNELS` | Backend |
| El copy de estados · `reason`, `unlocks_with` | ~~Inglés~~ · **ESPAÑOL desde `f70cec2`** · medido el 2026-09-28, y no lo pedimos | Backend |

**El inglés que se ve en pantalla no es el producto: es la semilla, y está
derivada del dibujo.** El `.pen` dice `Resumen ejecutivo` donde la semilla dice
`Executive summary`, y `TODOS LOS CANALES` donde dice `ALL CHANNELS` — alguien
tradujo el mockup al escribirla. Cuando los dos paneles de prosa dejen de
servirse desde la semilla, el inglés se va casi solo.

Pasar todo a inglés costaría que **datos recure las diez métricas que acaba de
firmar**, que **el `.pen` se retraduzca** —y es normativo, no lo tocamos—, ~189
cadenas en 63 archivos nuestros con sus pruebas, y 43 documentos —**medido el
2026-09-25; hoy son más**—. A cambio
arreglaría **dos cosas que son del backend** y que ya están pedidas en
`docs/MENSAJE-2026-09-25-backend-chat-y-rebase.md`.

**El dueño del copy que describe datos es el CATÁLOGO**, y por eso el adaptador
no escribe copy de producto: si tradujéramos acá, el día que cambie el texto de
origen tendríamos una tabla de traducción que nadie mantiene. Un texto en inglés
en pantalla es un pedido a quien lo emite, no un arreglo nuestro.

**Lo que queda en inglés pase lo que pase**, y está bien: los identificadores,
las claves del cable —`status`, `value`, `reason`— y las capas Medallion
—`GOLD`, `SILVER`—, que son nombres propios de la arquitectura.

**El multi-idioma es una fase posterior, y su forma ya está decidida: el idioma
es del TENANT y viaja en el catálogo**, que es de donde sale todo el copy que
describe datos. Cablear inglés «por si acaso» no resuelve eso y tira el trabajo
de datos. Lo que faltaría es una capa de i18n para nuestro chrome, que hoy no
existe — ese sí sería trabajo nuestro, y no se toma hasta que haya un tenant que
lo pida.

## Tokens bajo Tailwind v4

Los tokens viven en `src/tokens/tokens.css` con el espacio de nombres que
Tailwind exige: `--color-panel` genera `bg-panel`, `--radius-xl` genera
`rounded-xl`, `--spacing: 4px` hace que `p-6` sean los 24px de padding de panel.

**`@theme static` — el `static` no es opcional.** Sin él Tailwind poda del
`:root` toda variable que ninguna utilidad mencione **por escrito**, y las rampas
de familia se arman en runtime: `var(--color-fam-${family}-1)`, con la familia
que vino del catálogo, que el escáner no ve nunca. Medido el 2026-08-31:
sobrevivían **6 de 43**, y el tema oscuro se quedaba sin colores de datos
mientras el claro los conservaba, porque el bloque de tema claro es CSS plano
fuera de `@theme`.

**La escala tipográfica también es token, desde F1.28.** Ni `text-[13px]` ni
`text-sm`: las dos se saltan el sistema, y la segunda es más fácil de escribir.
Nueve tamaños, tres trackings y cuatro alturas de línea, con dos procedencias
distintas que conviene no mezclar: **los cuatro mono —nota 9, label 10, cifra 11,
celda 12— los declara §2.3 y los cierra** («Ningún otro tamaño mono»), mientras
que los cinco que no son mono salen del censo de nodos del `.pen`, porque
`design.md` no declara ni un tamaño de `font-body` ni de `font-display`. La regla
`tipografia` de `design-lint` persigue las dos formas y `TIPO-2` ancla la cita.

**El tracking va en `em`.** El `.pen` guarda 1.2px sobre el label de 10 y 1.08px
sobre la nota de 9: son el mismo 0.12em. En px harían falta dos variables y una
de las dos se olvidaría el día que alguien cambie un tamaño.

**Y una utilidad que nombra un token inexistente no es un error, es silencio.**
`text-labell` compila, pasa el lint, se pinta sin tamaño y se ve casi igual —el
mismo modo de falla que el spread condicional con una prop mal escrita. Lo cubre
`tests/tokens/escala.test.ts`, que cruza cada utilidad de `src/` contra las
variables declaradas.

**`render/` no acepta `className` desde afuera.** §4 regla 9 pide que todo color,
radio y espaciado salga de tokens, y una clase inyectada por el llamador es el
agujero por donde entra un valor que no lo es — **y uno que el lint no puede
tapar de otra forma**, porque mira el archivo donde la clase se escribe y no
donde se aplica. El componente es dueño de su apariencia. Decidido el 2026-09-02;
con eso se borró `lib/cn.ts` y sus dos dependencias, que no tenían qué fusionar.

**Dos zonas horarias, y confundirlas es el bug.** Decidido el 2026-09-04: el
corte del día del negocio es **del tenant, uno solo, aunque el tenant tenga
tiendas en varios países** — todo se alinea con el tenant de la consulta. Si la
zona del dato saliera del navegador, «ventas de hoy» sería un número en Ciudad
de México y otro en Baltimore, y una cifra que cambia según quién la mira no es
auditable. La **presentación** —«HACE 3 H», el agrupado HOY/ESTA SEMANA del riel
de hilos— sí sale del huso del navegador, y el contrato lo sanciona
explícitamente para el riel. Que se llamen distinto en el contrato: un solo campo
«timezone» es cómo alguien, en seis meses, calcula un período con el huso
equivocado.

**Reglas duras de color** (de `design.md`, y no son negociables):

- **Un hex literal es un bug.** Todo color sale de un token.
- **El naranja `--color-acc` no es color de datos.** Nunca en una serie, barra,
  celda o nodo. Solo CTAs, estado activo, enlaces y cifras resaltadas en prosa.
- **Ámbar y amarillo: prohibidos.**
- **Deltas en color neutro.** El signo comunica dirección; prohibido verde/rojo
  semántico.
- **El rojo `--color-peligro` es de ACCIÓN, nunca de dato** · decisión humana del
  2026-10-06 (D4 de `docs/AUDITORIA-2026-10-06-builder-contexto-y-canvas.md`).
  Sólo para lo que borra —quitar una pestaña, un panel, un rol—, vía
  `<Accion variante="peligro">`. Vive en `src/tokens/decisiones.css`, escrito a
  mano porque el `.pen` todavía no lo emite: es una propuesta de spec para
  diseño, y el día que el `.pen` lo declare se borra de ahí.

**Cuatro registros de texto en builder y administración** · 2026-10-06. Rótulo
(`Label`, mono mayúsculas) nombra algo; ayuda (`Ayuda`, frase en Inter) explica;
acción (`Accion`, siempre con caja) ejecuta; opción (`Opcion`, `aria-pressed`)
se elige. **Un botón con el traje del rótulo es el defecto que esto corrige**:
medido ese día, 18 de 21 botones del builder se veían como texto. La consola
queda como está: ahí casi todo es dato con su rótulo.
- La familia cromática **se lee del catálogo, nunca se elige en el componente**.

## Reglas de panel que el código tiene que sostener

- **Ningún número desnudo:** todo valor lleva label en mayúsculas, mono 10px,
  `0.12em`, gris. Por eso existe el primitivo `Label`.
- **Toda métrica declara su BASE** (denominador + ventana) y su **PROCEDENCIA**
  (capa Medallion, fuente, frescura).
- **Un estado reemplaza el cuerpo, nunca el shell.** Título, BASE y procedencia
  siguen visibles mientras el panel carga, falla o está bloqueado.
- **Toda altura de panel es un `rowSpan`:** `px = 96·N − 16`. Ninguna altura en
  píxeles sueltos — sale de `render/grid.ts` y de ningún otro lado.
- **Un panel se ancla a un `metricId`**, jamás a un SQL ni a un nombre de tabla.
- **Prohibida la estimación puntual sin intervalo.** Un pronóstico sin banda no
  se publica.
- **Degradación declarada:** si un feed está vencido, el panel no muestra un
  número aproximado — muestra estado, razón, qué lo desbloquea y CTA.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Vite en :5173 · contra el servicio real |
| `npm run dev:mock` | Vite contra un servicio FALSO · abre `/index.dev.html` |
| `npm run typecheck` | `tsc` strict, sin excepciones |
| `npm run build` | typecheck + build de producción |
| `npm run lint` | oxlint |
| `npm test` | vitest · las pruebas viven en `tests/`, agrupadas |
| `npm run verify` | **la puerta** · `tools/gate.py` · typecheck, lint, los cuatro chequeos de diseño, test y build |
| `npm run pen-pantallas` | cada pantalla dibujada en el `.pen` tiene quien la declare |
| `npm run design-lint` | las 15 reglas duras sobre `src/`, en utilidades de Tailwind |
| `npm run spec-anclas` | cada regla de `design.md` atada a su código y su aserción |
| `npm run contract-drift` | `src/api/generated.ts` == `contracts/synapse-api.yaml` |
| `npm run auth-drift` | `src/api/auth-generated.ts` == `contracts/synapse-auth.yaml` |
| `npm run console-drift` | `src/api/console-generated.ts` == `contracts/synapse-console-wire.yaml` |
| `npm run gen:auth` | regenera los tipos del servicio de acceso |
| `npm run gen:console-wire` | regenera los tipos del **cable** de la consola |
| `npm run token-drift` | `src/tokens/` == lo que el `.pen` emite, **byte a byte** |
| `npm run contraste` | contraste WCAG de los pares que el producto pinta, en los dos temas |
| `npm run carga-diferida` | un chunk por cuerpo en `dist/` · **corre después del build** |
| `npm run gen:tokens` | regenera `src/tokens/tokens.css` y `tokens.ts` desde el `.pen` |
| `npm run gen:api` | regenera `src/api/generated.ts` desde `contracts/synapse-api.yaml` |
| `npm run plan` | regenera `plan-tareas.csv` y la página desde `plan-de-trabajo.md` |
| `npm run plan:diff <export.csv>` | compara un export de la plataforma de seguimiento contra el plan |
| `npm run mocks-fuera` | ningún archivo de `src/` importa un mock · F0.8 |
| `npm run guardia` | la guardia de comandos destructivos sigue frenando · **la guardia corre como hook, esto la prueba** |
| `npm run afirmaciones` | lo citable de `docs/` se verifica · método+ruta, commits, tareas **y que un mensaje no prometa adjuntos** |
| `SYNAPSE_EMAIL=… SYNAPSE_PASSWORD=… npm run humo` | el servicio real == los dos yaml transcriptos |
| `docker compose -f dev/postgres/docker-compose.yml up -d` | **la base local** · desde el 2026-09-22 · ver `dev/postgres/README.md` |

## El plan de trabajo

**`plan-de-trabajo.md` es la fuente. Todo lo demás se genera.** El CSV y la
página se pisan enteros en cada corrida; editarlos a mano es trabajo que se
pierde. Un solo parser produce los dos, para que no puedan desincronizarse.

`npm run plan` **falla** si una tarea quedó sin criterio de aceptación.

Los identificadores llevan la fase adentro: `B1.6` es **backend, fase 1, tarea
6**; `F1.13a` es **front, fase 1, tarea 13, parte a**.

**La plataforma de seguimiento refleja; no manda.** Decisión del 2026-09-01: el
markdown sigue siendo la fuente después del import, y `plan:diff` verifica que no
hayan derivado.

## Trampas verificadas

- **TypeScript queda en 5.9.** `openapi-typescript@7` declara peer `^5.x`; con TS
  6 `npm install` lo rechaza y `gen:api` no corre. Por eso también se quitó
  `ignoreDeprecations: "6.0"` del `tsconfig.app.json`.
- **El colapso responsive no lo puede hacer solo el CSS.** Cambiar
  `grid-template-columns` a menos columnas no achica nada: un panel con
  `grid-column: 1 / span 12` crea columnas implícitas y la grilla se **ensancha**.
  Medido: a «seis columnas» un panel de colSpan 12 seguía midiendo 1.852px. El
  span se resuelve en JS. Ver `render/grid.ts`.
- **Y el span se DIVIDE, no se recorta.** §4 pide «los spans se dividen a la
  mitad, redondeando hacia arriba», y `Math.min(colSpan, columns)` coincide solo
  cuando el span excede las columnas: a seis columnas un `colSpan` 4 quedaba en 4
  donde va 2. Estuvo mal desde el port hasta el 2026-09-02 y lo detectó
  `spec-anclas`, no una prueba. Sale de `spanFor`.
- **El mínimo de la consola son 360px, no 768** (PS-12, 2026-08-21). El escalón
  de una columna a 767 **sí se soporta**: lo que sobraba era el mínimo, no el
  escalón.
- **Sin `gridAutoRows` la fórmula `96·N − 16` queda escrita y no aplicada.**
- **El spread condicional de JSX apaga el chequeo de props en exceso.** El idioma
  `{...(x === undefined ? {} : { x })}` es obligatorio con
  `exactOptionalPropertyTypes` —no se puede pasar `undefined` a una prop
  opcional—, y tiene un costo: **una prop mal nombrada compila.** Pasó tres veces
  el 2026-09-02: `onChat` a un cuerpo que no lo declara, `onRetry` donde `Exit`
  espera `onClick`, y un CTA que se pintaba sin llamar a nada.

  El síntoma es siempre el mismo —un callback que no se dispara— y no lo ve el
  compilador ni el lint. **La regla de prueba es: verificar que el callback
  DISPARE, no que el botón exista.** Un botón muerto se ve igual que uno que
  funciona. Vale para toda cadena de callbacks, y cuanto más larga, más:
  `Console → PanelInGrid → Panel → ErrorState` son cuatro saltos y cada uno usa
  el spread.
- **Un CTA sin manejador no se pinta.** Misma razón que `puedeResponder` en
  `RecoBody`: «un botón que se aprieta y devuelve 403 es peor que un botón
  ausente». El estado no queda sin salida —el detalle sigue diciendo qué
  hacer—, pero no promete una acción que no existe.
- **Una validación que pasa en local puede fallar en la IMAGEN, y callar.** El
  2026-10-02 el `PUT` del huso del tenant devolvía 400 en QA —«`America/Mexico_City`
  no es una zona IANA válida»— sobre un backend cuyo código estaba bien y que su
  equipo había validado. **Lo cerró probar con el valor que el servicio ya tenía
  guardado**: `America/Bogota` también se rechazaba, así que no era la zona. La
  causa era `FROM alpine:latest` sin `tzdata` y sin `import _ "time/tzdata"`:
  `time.LoadLocation` falla con **todas**. En local Go usa el zoneinfo del
  sistema operativo y no se nota.

  **Y lo peor no era el 400, que al menos se ve.** Su `tenantNow` cae a UTC
  cuando `LoadLocation` falla —un fallback correcto— así que el cálculo del mes
  en curso quedaba en el reloj del servidor **sin avisar**. Un fallback sensato
  puede tapar un defecto de despliegue.

  **Nuestra imagen no tiene el problema** —`nginx:alpine` sirviendo estáticos, y
  todo el `Intl` corre en el navegador— pero se comprobó en vez de suponerlo.

- **El cliente de la consola es el del TOKEN.** `JWTMiddleware` pone
  `claims.TenantID` y ninguna ruta de `/config/*` acepta otro — leído el
  2026-10-06. **Cambiarlo es cambiar el token**: desde `d794a3e` un
  `superadmin` lo pide con `POST /auth/switch-tenant`, y la consola salta sola
  cuando el cliente de trabajo (`surfaces/useClienteDeTrabajo.ts`) no es el de
  la sesión · F5.50. **Al saltar, nada del cliente anterior se vuelve a pedir**:
  vaciar todo de una vez pedía la pestaña vieja con el token nuevo.
- **`params` de layout llega como `Record<string, unknown>`.** Un param mal
  escrito hoy se ignora en silencio; F1.29 lo resuelve validando en el adaptador
  de `api/`, no en `render/`.

## Antes de dar algo por terminado

```
npm run verify
```

Corre `tools/gate.py`: typecheck, lint, los cuatro chequeos de diseño, test y
build. Cada uno sigue existiendo suelto para iterar.

**Dos convenciones de salida, y mezclarlas ya dejó pasar errores.** Las
herramientas NUESTRAS salen con 0 conforme, 1 violación y **2 BLOQUEADO** —«no
hay contra qué comparar todavía»—, y un bloqueado **se cuenta aparte**: un
chequeo que pasa por falta de fuente miente sobre su cobertura. Las AJENAS no
siguen esa convención: `tsc` sale con 2 cuando hay errores de tipo, y leerlo como
BLOQUEADO dejó pasar dos errores con la puerta en verde. Para ellas, cualquier
código distinto de cero es rojo.

**Un wash no es un fondo: es una capa sobre uno.** `contraste.py` compone la
pila —`ink` sobre `w2` sobre `dock`— porque medir contra la superficie a secas
mide un fondo que nadie ve. No es teórico: en su primera corrida encontró que
`DegradedBadge` queda en **4.17 contra el umbral de 4.5** en tema oscuro, y
sobre `panel` sin el wash da 5.04 y pasa. El chequeo de v2 medía sin la capa y
habría dicho «conforme». Está registrada como pendiente de diseño —pregunta 13
de B0.9— y el chequeo **falla si el número se mueve**.

**Desde el 2026-09-02 la puerta sale verde sin bloqueados**: `design-lint` corre
las 15 reglas y `spec-anclas` ancla las suyas. Si vuelve a aparecer un ⊘, es que una
regla se quedó sin ámbito o una cita de `design.md` dejó de tener quien la
verifique — no es ruido.

### `npm run dev:mock` · para MIRAR, no para verificar

**Nació porque media Fase 4 no se podía ver corriendo**, y esa razón se achicó
el **2026-09-16**: `gerardo.riarte@buentipo.com` pasó a rol `Admin` —lo hizo el
backend, no nosotros— y `/admin/*` dejó de dar 403. El claim se compara contra
`roles.name` **normalizando la mayúscula**, así que `Admin` entra.

**NINGUNA DE LAS DOS RUTAS DEL FORK SIGUE EN 404** · remedido el 2026-09-28
contra upstream `f70cec2`, levantado acá. **B4.8** la tomaron en la ruta que
propusimos —`GET /admin/tenants/{tenantId}/roles/composition` → 200— y **B4.9
TAMBIÉN**: `GET /admin/layouts/{layoutId}/preview?role_id=…&period=…` contesta
200 con `tabs[]`, y cada pestaña trae sus `panels[]` ya filtrados por el rol.

Acá decía «B4.9 sigue en 404, así que para la vista previa por rol el modo mock
sigue siendo la única forma de recorrerla». **Dejó de ser cierto** y lo encontró
`npm run humo`, no una lectura: el humo marcó deriva en esa ruta —campos que el
servicio manda y el yaml no declaraba— y para que marque deriva tiene que haber
contestado.

**Y el humo de `/admin/*` ya corrió** · 2026-09-16, las ocho rutas contra
`synapse-admin-wire.yaml`, campo por campo. **El PascalCase quedó confirmado y no
deducido**: `ID`, `TenantID`, `Status`, `VersionID`, `PublishedAt`.

**Entrás con cualquier correo y contraseña**, y el usuario que devuelve es
`admin`. El estado vive en memoria: guardar, publicar y el CRUD de roles
funcionan, y recargar vuelve todo a cero.

**Lo que este modo NO demuestra, y la consola lo dice al arrancar:** que la app
ande contra los mocks no dice nada del servicio real. Los mocks responden lo que
*nosotros creemos* del cable. Eso lo cierra `npm run humo`.

**Vive en `dev/`, fuera de `src/`, con su propia entrada** —`dev/main.tsx` y
`index.dev.html`—. Un `if (import.meta.env.DEV)` dentro de `main.tsx` habría sido
más corto y habría cambiado una garantía por una confianza en el tree-shaking:
F0.8 dice que los mocks no entran al bundle, y la garantía **es que no exista
ruta de import desde `src/`**. Desde que hay dos directorios de mocks eso lo
verifica `mocks-fuera`, en la puerta.

**Las pruebas se agrupan en `tests/`, fuera de `src/`.** Espeja la estructura del
código, y la carpeta separada no es preferencia: los handlers de MSW son datos
falsos, y con ellos afuera **no existe ruta de import desde una superficie hasta
un mock** —F0.8 sostenida por la estructura y no por la revisión. El entorno por
defecto es `node`; el archivo que renderiza pide jsdom con
`// @vitest-environment jsdom` en la primera línea. Ver `tests/README.md`.

**Una prueba nueva se verifica rompiendo el código a propósito.** Si no la viste
fallar, no demostró nada.

**Y la mutación se corre sobre una línea de base VERDE.** Las dos mitades fallan
distinto y las dos ya ocurrieron acá: una mutación que **no se aplicó** —por
indentación o por comillas— se lee igual que una prueba débil, y una mutación que
corre sobre un árbol **ya roto** se lee igual que una prueba fuerte, porque mata
algo que ya estaba muerto. El 2026-09-15 las ocho mutaciones de F4.7 salieron en
verde sin demostrar nada: el arnés corría toda la carpeta y ahí adentro había una
prueba rota por otra razón. El arnés corre la base primero, sale 1 si el texto a
mutar no está, y sale 2 si la base no está verde.

**ANTES DE CONSTRUIR UNA PANTALLA SE ABRE EL `.pen`. ES CONDICIONANTE.**

No es una recomendación y no se decide por caso: **si la pantalla está dibujada,
se mira el dibujo antes de escribir la primera línea.** Y si no se sabe si está
dibujada, se comprueba — son tres líneas de Python y están más arriba.

**La regla estaba escrita y falló dos veces.** La primera hasta el 2026-09-15:
`CLAUDE.md` decía que el `.pen` eran «los tokens» y se construyeron diez
pantallas de admin y builder sin abrirlo. Se corrigió la línea. **La segunda fue
el 2026-09-21, con la corrección puesta**: `C3 · Chat expandido`,
`C3 · Chat · historial colapsado` y `A2 · Ficha de cliente` estaban dibujadas, se
construyeron F3.3, F3.7, F3.13 y F4.4 encima, y no se abrió ninguna. La hoja del
chat mide 480 donde el `.pen` dibuja 940, con riel lateral y estado colapsado.

**Una advertencia que no se puede comprobar no es una regla**, así que desde el
2026-09-21 hay un chequeo: `npm run pen-pantallas`, en la puerta. Lista las
pantallas del `.pen` y **falla con cualquiera que no esté declarada** en el
registro del plan, con el archivo que la implementa o la razón por la que
todavía no. El archivo lleva el ancla `§PEN:<id>`, que se escribe mirando el
dibujo — ese es el punto.

**Lo que el chequeo NO hace es comparar el dibujo con la pantalla.** Eso no se
automatiza: que la hoja midiera 480 lo encontró un humano. Lo que garantiza es
que la comparación se haya hecho y que su resultado esté escrito. El inventario
de lo que quedó distinto está en
`docs/AUDITORIA-2026-09-21-pen-vs-chat-y-ficha.md`.

**LO QUE EXISTE PARA MIRARSE, SE ABRE.** Es la otra mitad de la regla de abajo,
y no se automatiza. El 2026-09-16 y 17 aparecieron **ocho defectos y los ocho
salieron de usar la aplicación**: el modo mock nunca se había abierto —pantalla
en negro, React Router avisando por consola—, sus payloads estaban inventados, y
el dashboard publicado se veía apilado **con doce paneles bien compuestos
detrás**, porque `readingOrder` reordenaba el DOM y CSS grid coloca en ese orden.

**Ninguno lo encontró una prueba, ninguno la puerta, y ninguno `afirmaciones`**
—que mira prosa, no pantallas—. Las pruebas cubren lo que se les pide; lo que no
se les ocurre pedirles aparece al abrirlo. Antes de dar por construida una
pantalla, **hay que verla**. Ver `docs/BITACORA-2026-09-17.md`.

**NADA SE ESCRIBE DE MEMORIA — y eso ya no es solo para los fixtures.**

La regla de abajo estaba acotada a las pruebas y se cumplía ahí. El 2026-09-16
esa misma falla apareció **cinco veces fuera** de las pruebas, y una de ellas
estuvo a punto de irse al equipo de backend: la tabla de quince bloques del modo
mock con las quince filas mal, «cero churn» sobre un commit con 62 borrados,
«ocho mocks» cuando eran tres, y `PUT /admin/tenants/{id}/roles` cuando el propio
yaml ya decía `/admin/roles/{roleId}`.

**No son cinco descuidos: es uno, cinco veces.** Vale para todo lo que se
afirma — un comentario, una tabla, un commit, un documento que sale del
repositorio. **Si se puede leer de la fuente, se lee.** Y si la fuente es un
endpoint, **se captura y se anota de dónde salió con qué fecha**, en vez de
transcribirla.

Lo sostiene `afirmaciones`, en la puerta desde el 2026-09-16: método+ruta contra
los contratos, commits alcanzables desde una rama, identificadores contra el
plan. **No verifica que algo sea verdadero, solo que sea citable** — lo que cubre
es citar mal lo que está a dos archivos de distancia, que es la clase barata y
frecuente.

**ANTES DE PEDIRLE ALGO A OTRO EQUIPO, SE MIDE LO NUESTRO.**

**Agregado el 2026-10-05, y lo pagó el equipo de backend.** Les pedimos los
períodos semanales como si destrabaran seis métricas. **No las destraban**, y la
prueba era nuestra: `coarsestRequired` toma el grano más grueso de la pestaña,
así que una métrica semanal nunca apaga los meses. Trabajaron un viernes sobre un
pedido que se caía leyendo `src/surfaces/console/periodGrain.ts`.

**No fue aislado, y eso es lo que importa.** El mismo mes pedimos `MXN` cuando
`/config/catalog` ya servía `unit: USD`, y `UNIT = 'x'` sobre dos métricas que son
correctamente sin unidad. **Tres pedidos, y las tres respuestas estaban de este
lado.**

**La regla ya existía y no cubría el caso.** `para-backend` exige
«**Medido contra `<sha>` el `<fecha>`**» desde el 2026-09-28 — pero **sólo sobre
`plan-de-trabajo.md`**. Un pedido escrito directo como `MENSAJE-*` no pasaba por
ningún chequeo, y los tres se escribieron así. Medido ese día: **cero de catorce**
mensajes de octubre llevaban la marca.

**Desde el 2026-10-05 la pide `afirmaciones`**, en la puerta: todo `MENSAJE-*`
declara qué se midió de nuestro lado, o dice
«**Sin medición previa:** `<por qué>`» con la razón en la misma línea. Los
anteriores quedan afuera a propósito — llevan «Histórico · no se actualiza», y
exigirles la marca sería escribir hoy qué se midió entonces, o sea **de memoria**,
que es la falla que la regla ataja.

**Lo que el chequeo NO hace es verificar que la medición sea buena**, igual que
`pen-pantallas` no compara el dibujo con la pantalla. Obliga a que la frase
exista; hacerla es el trabajo.

**UN BLOQUEO ESCRITO NO SE RAZONA POR ENCIMA.** El 2026-09-16 se tomaron
F4.17–F4.20 con el plan diciendo «se construyen cuando el backend envíe esas
formas, no antes» y la instrucción diciendo «no tomar». Había un argumento —que
la razón citada había vencido— y era cierto **a medias**: de las dos razones, una
había vencido y la otra no, y era la que mandaba.

Lo grave no es la conclusión equivocada. Es haber tratado una decisión escrita
como una opinión a revisar. **Si el bloqueo parece vencido, se dice y se
pregunta; no se resuelve solo y se empieza a construir.**

**Y el fixture se escribe desde el contrato, no de memoria.** El 2026-09-04, al
escribir las pruebas que faltaban, se escribieron de memoria tres fixtures y el
yaml corrigió los tres: `columnas` pide `titulo` y `numerica` —no `etiqueta`—, y
los pilares de `prosa` piden `label`. El tercero es el que enseña: el rótulo
salía vacío y **la prueba pasaba igual**, porque solo miraba el `valor`. Una
prueba escrita desde un fixture inventado verifica el fixture.

**Las dos fuentes normativas son requisito de la puerta**, y desde el
2026-09-03 están en `design/`, adentro. `spec-anclas` necesita `design.md` y
`token-drift` necesita el `.pen`. Los dos resuelven en el mismo orden: la
variable de entorno —`SYNAPSE_DESIGN`, `SYNAPSE_PEN`— gana sobre todo; después
`design/`; y si acá no está, se mira el hermano archivado, para que un checkout
viejo no se rompa. Sin ninguna de las tres el chequeo sale BLOQUEADO en vez de
mentir.

**Una regla nueva se verifica rompiendo el código a propósito**, igual que una
prueba. El antecedente es concreto:
el 2026-08-20, en el repositorio archivado, el colapso responsive violaba §3.1 de
tres formas distintas **con 184 pruebas en verde**, porque estaban escritas
mirando el código. Una prueba escrita desde la implementación no puede fallar
nunca, ni cuando el código está mal.

## Lo que no se borra · la guardia, desde el 2026-11-26

**El 2026-11-26 el agente borró con `--force` 13 worktrees de agentes**, 10 de
sesiones anteriores, al limpiar después de mergear #148. Las ramas quedaron;
lo que no estuviera commiteado se perdió, y **no se sabe si había algo**.
Git tenía su protección —sin `--force` se niega a borrar un worktree con
cambios— y la bandera la apagó.

**Desde ese día lo frena `tools/guardia.py`**, un hook `PreToolUse` de Bash en
`.claude/settings.json`, que vale para esta sesión, las demás y los
subagentes. Frena:

- **trabajo sin commitear**: `worktree remove --force`, y `reset --hard`,
  `checkout -- .`, `restore` y `clean -f` **cuando de verdad hay cambios**;
- **commits**: `branch -D`, `branch -f`, `push --force` sin `--with-lease`,
  `stash drop|clear`;
- **lo que git no guarda o es la memoria del proyecto**: `rm` sobre `docs/`,
  `design/`, `contracts/`, `CLAUDE.md`, los planes, los worktrees y la memoria
  del agente. Lo versionado se borra con `git rm`, que deja el historial.

**La salida es el humano, con `! <comando>`**, y es a propósito: una guardia
que el agente puede apagar es la bandera `--force` otra vez. Donde git ya se
protege solo —`worktree remove` y `branch -d` sin forzar— la guardia sólo
prohíbe apagar esa protección.

**Si frena, no se busca otra forma de hacer lo mismo.** Se mira qué se
perdería, se le cuenta al humano y decide él. `npm run guardia` —en la
puerta— comprueba que siga frenando.

## Dónde retomar

### ⇩ ACÁ SE PARÓ · 2026-12-28 · Brand sigue sin cargar, y el pedido a datos enviado

**Datos no avisó la carga: mandó una guía de métricas Brand**, fechada el
2026-12-23 (`RESPUESTA-2026-12-23-datos-guia-metricas-brand.md`), medida en
`docs/AUDITORIA-2026-12-28-guia-brand-de-datos.md`. El catálogo sigue en 65
filas con `brand_spend_total` como única clave Brand, no existe ninguna de las
tres columnas prometidas el 17, y el backend sigue en `4854b98`. **La guía
contradice lo acordado el 17 en seis puntos** (una sola clave de share, embudo
desde las visitas, influencia en 32,2 % sobre la vista, pacing sin ajustar);
**seguimos con lo acordado** salvo que datos diga lo contrario.

**El mensaje se envió el 2026-12-28, lo mandó el humano**:
`MENSAJE-2026-12-28-datos-la-guia-y-la-carga.md`. **Lo que sigue es esperar
el aviso de la carga, no volver a pedirlo.** Es la lista de lo que falta
para cerrar la Fase 7: 22 filas con su cifra de octubre, tres columnas con su
vista, dos filas que salen y el pacing de una campaña que cruza el fin de mes.
Entró a `main` con el #215 (`21777a5`). **Cuando avisen**: medir las 22 filas
contra esa tabla y escribir F7.2. Las 25 claves nuevas de la guía y el año
fiscal quedan fuera de la fase.

**El original con nombre de descarga** sigue sin trackear en `docs/` de
`Gerardo`, y hay 16 `docs/` modificados ahí con reindentaciones que no son de
esta sesión: no se tocaron.

### ⇩ ACÁ SE PARÓ · 2026-12-21 · el despliegue del front, pedido con los reportes

**El backend contestó con `58533b7`** (`RESPUESTA-2026-12-17-backend-reportes-en-qa.md`),
medido en `docs/AUDITORIA-2026-12-21-respuesta-58533b7.md`. En QA, validar
el reporte de prueba **corta a los 60 s en un nginx delante de la API**, no
en el código ni en un balanceador (§6): 504 con la página de error de nginx,
pasando por el nuestro. Y el mes de la fuente de «el mes pasado» ahora sale
un mes adelantado.

**F6.6, F6.7 y F6.10 cerradas** con lo probado en QA el 2026-12-17 (#211),
que además arregla «Validar»: al volver muestra la última validación
guardada. **El proxy del front espera 180 s** (#212).

**Un solo mensaje pide todo**:
`MENSAJE-2026-12-21-backend-desplegar-el-front-y-reportes.md` —desplegar el
front, subir los nginx de QA a 180 s, el commit de QA y el mes de la
fuente—. Reemplaza a los dos que estaban en espera. **Enviado el
2026-12-21, lo mandó el humano. Lo que sigue es esperar, no volver a
pedirlo.** `main` quedó en `5e92edf`; el front a desplegar es `785c7f1` (lo
que sigue es documentación). Cuando avisen: mirar el bundle de QA, y con la
sesión del humano validar, «Enviarme una prueba» y el mes de las fuentes.

### ⇩ ACÁ SE PARÓ · 2026-12-17 · Brand dibujada, QA medido, esperando a datos y al backend

**El día entero está en `docs/BITACORA-2026-12-17.md`**, con por dónde
retomar en su §1. **Esperamos dos cosas, y no se vuelven a pedir**: que
datos cargue las filas de Brand en el catálogo
(`MENSAJE-2026-12-17-datos-cargar-brand.md`, F7.1) y que el backend saque
del correo la pregunta sin dato (`MENSAJE-2026-12-17-backend-reportes-en-qa.md`,
F6.12). Los dos los mandó el humano el 2026-12-17.

**QA corre `9f8ad91`** y UA MX tiene los 13 meses con los 29 paneles
disponibles. **La Fase 7 vive en `plan-fase-7.md`**: la pestaña Brand está
dibujada en el `.pen` y armada en `dev:mock`; falta el dato.

**`main` está en `bb731c5`**, con toda la cadena del día. **El despliegue
del front no se pide todavía** (decisión humana del 2026-12-17): sólo trae el
embudo, que ningún panel usa. Se pide con cambios de peso; el mensaje está
escrito y sin enviar en el PR #202.

**Antes de escribir en QA, se mira de quién es la sesión del navegador**
(`/config/me`). El 2026-12-17 la carga de meses quedó a nombre de José porque
su sesión era la que estaba abierta.

### ⇩ ACÁ SE PARÓ · 2026-12-01 (cierre) · llegó la v4.5, sin medir

**El día entero está en `docs/BITACORA-2026-12-01.md`**, con por dónde
retomar en su §1. **Lo primero es medir la v4.5 de datos**
(`RESPUESTA-2026-12-01-datos-catalogo-ua-mx-v4.5.md`): contesta el mensaje
de la v4.4, y varias respuestas contradicen lo medido esa mañana —el rebote
de pauta «populado», `TOTAL_AD_SPEND` en 213 404,98, el filtro del
duplicado—. **No se le cree ninguna sin la consulta.** Lo segundo, recorrer
QA cuando el humano avise que el front está desplegado.

### ⇩ ACÁ SE PARÓ · 2026-12-01 (tarde) · el último mes con dato, y las dependencias

**El editor y la consola abren en el último mes con dato** (#170 y #173): si
el mes en curso no tiene cifra, retroceden por los meses disponibles hasta el
primero que tenga, y lo dicen («diciembre 2026 todavía no tiene datos
calculados · se muestra octubre 2026»). La regla es una sola,
`src/surfaces/mesSinDato.ts`. **Un selector de mes en el editor lo trabaja
otra sesión**; elegir a mano tiene que ganarle a la caída, como en la consola.

**La imagen**: nginx 1.30.8, y OpenSSL y `libxml2` subidos a mano (#168).
**Las dependencias**: react-router 7.18.7 y `@testing-library/dom` 10.4.2
(#169); los tipos de Node alineados con la 22 que corre, y Dependabot ya no
propone saltos mayores de ese paquete (cerrado el #159).

**El #158 (jsdom 29 → 31) queda abierto, decisión humana del 2026-12-01: se
toma cuando sea necesario.** Rompe cinco pruebas porque cambia cómo jsdom
calcula los estilos —`66.6667%` donde daba `66.66666666666666%`— y las grillas
de la consola y el editor salen vacías en `filaDelEditor`, `KpiBody`,
`huecos`, `preview` y `tab`. La app no se rompe: es el navegador simulado de
las pruebas. Se toma si una versión de seguridad lo pide o si otra
dependencia lo exige.

**Los documentos de octubre (#53–#58) entraron a `main`** con el #171.

**El selector de mes del editor está en `main`** (#172, `a4f00fd`), aprobado
por el humano con una condición: «debe estar bien visible». Va primero, arriba
del lienzo, y en la vista previa junto al rol. **QA no lo tiene**: sirve el
front del 2026-11-26. El despliegue lo pide
`docs/MENSAJE-2026-12-01-backend-desplegar-el-front.md`, **lo manda el
humano**.

### ⇩ ACÁ SE PARÓ · 2026-12-01 · UA MX v4.4, y tres columnas que cambiaron

**Datos entregó la v4.4** (`RESPUESTA-2026-12-01-datos-catalogo-ua-mx-v4.4.md`),
medida en `docs/AUDITORIA-2026-12-01-catalogo-ua-mx-v4.4.md`. **Entre el 30 y
el 1 cambiaron tres columnas** y el documento describe las de antes:

- `BUDGET_ADS_FY27_USD` pasó a la base de plataformas: octubre 75 974 y
  295 %. **Rompe nuestro pedido del 30 al backend** (reponer la meta de
  «Inversión» con esa columna).
- `TARGET_REVENUE_FY27_USD` ahora es `REV_TARGET`: las dos metas de venta
  coinciden, y «Ingresos» no cambia.
- `BOUNCE_RATE_PAID_PCT` quedó en `NULL` en la vista mensual, que es la que
  lee el backend.

**Dos mensajes, enviados el 2026-12-01, los mandó el humano**:
`MENSAJE-2026-12-01-backend-esperar-la-meta-de-inversion.md` y
`MENSAJE-2026-12-01-datos-catalogo-ua-mx-v4.4.md`. **Lo que sigue es
esperar, no volver a pedirlo.** **Los umbrales que se
cargan en QA son los de la v4.4** (§4 de la auditoría): cambian `cvr_total` y
`bounce_rate_paid`, y se suma `aur_total`.

**Lo que llega de otro equipo se registra como `RESPUESTA-<fecha>-<equipo>-<tema>.md`**,
con una cabecera que dice el nombre original y qué contesta, y el texto sin
tocar debajo. Los originales con nombre de descarga (`CATALOGO_… (7).md`,
`backend-respuesta-…`) no se commitean: el 2026-12-01 los doce que había en
`docs/` ya estaban registrados así y se sacaron de la carpeta.

### ⇩ ACÁ SE PARÓ · 2026-11-30 (tarde) · datos entregó UA MX v4.3

**Lo que costó descubrir y la lista de pendientes del día están en
`docs/BITACORA-2026-11-30.md`**, con la receta para levantar la app en local
contra el backend al día.

**Por dónde retomar** (§4 de la bitácora): los PRs de Dependabot #155–#159,
con nginx primero y la línea de `libxslt` del `Dockerfile`; después, que el
editor abra el último mes con dato como la consola. **Los mensajes del día
—los dos de la v4.3 y el del logo del correo— se enviaron el 2026-11-30, los
mandó el humano. Lo que sigue es esperar, no volver a pedirlo.**

**Medida en Snowflake** (`docs/AUDITORIA-2026-11-30-catalogo-ua-mx-v4.3.md`):
contesta las tres preguntas de la v4.2. **La base del presupuesto quedó
clara**: la consolidada es `BUDGET_ADS_FY27_USD` (225 000 en octubre, 99,7 %
con `TOTAL_AD_SPEND`), y la de plataformas `BUDGET_TARGET` (73,6 % con
`GROSS_SPEND`).

**Dos cosas de fondo**:
- `GLD_PAID_MEDIA` **cuenta dos veces 52 946,58** en octubre: la inversión por
  plataforma sale 24 % alta, con nombres de campaña como plataformas.
- **Hay dos metas de venta que no coinciden**: `REV_TARGET` diario, que usa
  «Ingresos», da 397 553 en octubre, y `TARGET_REVENUE_FY27_USD` 1 050 000.

**Dos mensajes**: `MENSAJE-2026-11-30-datos-catalogo-ua-mx-v4.3.md` (el
duplicado, las metas y tres detalles), **enviado el 2026-11-30**, y
`MENSAJE-2026-11-30-backend-catalogo-ua-mx-v4.3.md` (reponer la meta de
«Inversión» con `BUDGET_ADS_FY27_USD` y nueve claves sin consulta), **enviado
el 2026-11-30, lo mandó el humano. Lo que sigue es esperar, no volver a
pedirlo.**
**De las 60 claves del catálogo, el backend calcula 43**; de las 17 restantes,
nueve tienen el dato listo, dos esperan una decisión y seis no tienen fuente.
**Producto decide** el nombre de la venta sin división en `category_mix`, y si
el estado del presupuesto pasa a la base consolidada.

### ⇩ ACÁ SE PARÓ · 2026-11-30 · el backend contestó con ccef94f

**`ccef94f` contesta los dos mensajes del 27**, leído y corrido sobre una
copia de su código (`docs/AUDITORIA-2026-11-30-respuesta-ccef94f.md`): la
plantilla es la nuestra byte a byte, el filtro, la alerta al admin, el texto
plano, `quoted-printable` y la meta de «Inversión» están bien. **El logo no
se ve**: `LogoSrc` va como `string` y `html/template` escribe
`src="#ZgotmplZ"`. Lo pide, con el mes del enlace y el pie del correo,
`docs/MENSAJE-2026-11-30-backend-logo-del-correo.md`, **enviado el
2026-11-30, lo mandó el humano**. **QA sin medir**: la sesión venció; no se sabe si está desplegado.

**F6.13 y F6.12, hechas el mismo día** (#161 y #162). La consola abre el
`?period=` del enlace **también después del login**, que era donde se perdía,
por los dos caminos: sin token y con uno vencido (`app/auth/volverA.ts`). El
historial rotula «No se envió» y «Enviado · N fuera», y dice qué quedó fuera
y por qué. **Pendiente**: ajustar en el `.pen` la cuarta respuesta de «A7 ·
Envíos de un reporte», que todavía declara la pregunta sin dato dentro de lo
mandado. El CLI de pen.dev no dejó exportar (límite del plan gratuito), y el
`.pen` no se commitea sin mirar el render.

### ⇩ ACÁ SE PARÓ · 2026-11-27 (tarde) · esperando el despliegue del backend

**Los dos mensajes del día se enviaron el 2026-11-27, los mandó el humano**:
`MENSAJE-2026-11-27-backend-plantilla-del-correo.md` y
`MENSAJE-2026-11-27-backend-meta-de-inversion.md`. **El humano avisa cuando
el backend despliegue. Lo que sigue es esperar, no volver a pedirlo.** Del front no falta nada: `main` está en `a17edf0` con la
CI verde, y `src/` no cambió desde #148, que es lo que QA ya sirve (bundle
del 2026-11-26 a las 19:49 GMT, chunk principal de 455 KB). **El front no
necesita otro despliegue.**

**En QA, `6543547` ya corre**: «Inversión» de noviembre da 219K con «% DE LA
META 161 %», el defecto que pide arreglar
`MENSAJE-2026-11-27-backend-meta-de-inversion.md`.

**La v18 de UA MX está publicada** (la armó el agente, autorizado por el
humano, y la publicó el humano: el permiso de la sesión bloqueó el clic). En
«Resumen del mes» suma el MER (`mer_total`) y el ROAS de pauta (`roas_paid`)
bajo CVR y AOV, y la tendencia diaria pasa a 5 filas. **Mirada en la consola
el 2026-11-27**: octubre da MER 2,89x, ROAS de pauta 5,73x e «Inversión»
224K, iguales a Snowflake; la meta de «Inversión» marca 295 %, el defecto ya
pedido. `dev/dashboards/ua-mx.json` quedó atrás de QA y no es la
fuente de lo publicado.

**Cuando el backend despliegue, en este orden:**

1. **La meta de «Inversión»**: octubre y noviembre sin «% DE LA META», o con
   la base que diga datos (B6.7 no lo cubre: es el mensaje de la meta).
2. **El correo** (B6.7): «Enviarme una prueba» desde la validación de un
   reporte. Mirar el logo, que no haya colores, el texto plano al lado, y
   que el enlace a la consola llegue con `?period=` entero. Con una pregunta
   sin dato, que no salga en el correo y llegue la alerta al admin.
3. **El historial de envíos**: si `runs` trae las preguntas fuera, se
   transcribe al cable y se toma F6.12.
4. **Los umbrales de UA** (`AUDITORIA-2026-11-25-catalogo-ua-mx-v4.1.md` §5)
   ya se pueden cargar: el front de `main` está en QA. Incluyen `mer_total`
   y `roas_paid`. Es una escritura en QA: la autoriza el humano.
5. **El texto de «Decisiones»** cita un «ROAS total 11.75X» y un gasto «60 %
   sobre el presupuesto»: mezcla las bases. Se vuelve a leer cuando datos
   conteste la base de `BUDGET_TARGET`.

### ⇩ ACÁ SE PARÓ · 2026-11-27 · el correo del reporte, con forma

**El reporte ya llega por correo**, como texto plano en un solo bloque. El
humano decidió cómo tiene que verse (P6.10–P6.15 de `plan-fase-6.md`):

- el logo de la plataforma;
- los títulos de quien configura;
- **quien recibe ve sólo las preguntas con respuesta**: lo que no tiene dato
  o tiene la fuente vencida se le informa al admin, por correo y en el
  historial de envíos, y si no queda ninguna el correo no sale;
- **sin colores**, con el fondo del cliente de correo.

**La plantilla la escribimos acá**: `correo/reporte.html` (F6.11), con su
vista previa en `correo/vista-previa.go`. El dibujo A7 del `.pen` quedó en V7.
F6.8 se cerró sin hacerse. Lo pide
`docs/MENSAJE-2026-11-27-backend-plantilla-del-correo.md` (B6.7), **enviado
el 2026-11-27, lo mandó el humano**. Trae dos defectos de su `mime.go`: se pierde el texto plano y el
HTML va como `quoted-printable` sin codificar. La alerta dentro de la
plataforma es F6.12 y espera el campo nuevo de `runs`.

**El backend publicó lo que esperábamos**, medido el 2026-11-27: `79d2e68` y
`6543547` (`spend` y `roas_paid` desde las columnas de datos) están en el
remoto, y **las cifras cuadran con Snowflake**
(`docs/AUDITORIA-2026-11-27-gasto-con-6543547.md`). **Pero la meta de `spend`
quedó en otra base**: «% DE LA META» pasaría de 73,6 % a 295 % en octubre. Lo
pide `docs/MENSAJE-2026-11-27-backend-meta-de-inversion.md`, **enviado el
2026-11-27, lo mandó el humano**. Y `roas` (11,59, sobre `GROSS_SPEND`) ya no se lee con la
inversión (venta / inversión da 2,89): qué panel de retorno va en el
dashboard de UA lo decide el humano. **QA sin medir**: no había sesión.

### ⇩ ACÁ SE PARÓ · 2026-11-25 (noche) · UA v4.2, y otro commit sin publicar

**Datos contestó con la v4.2** y está medido en
`docs/AUDITORIA-2026-11-25-catalogo-ua-mx-v4.2.md`: `spend` es
`TOTAL_AD_SPEND` y `roas_paid` es `ROAS_PAID` (5,73), el rebote de pauta da
cifra, `SEMANTIC_DIRECTION` quedó limpio, `cm3_margin_pct` tiene fila, y su
regla de bordes es la nuestra: **los umbrales de la v4.1 se cargan tal
cual.** Quedan detalles del documento (`SPEND_PERF_PLATFORMS` no existe) y
la base de `BUDGET_TARGET`.

**El backend contestó con 79d2e68, que no está en el remoto** (sigue en
`db48310`): las 8 de pauta atribuida y el período de las fuentes. Para el
reporte falta `DD_REPORTS_ENABLED=true` en QA, que no es código.

**Dos mensajes, enviados el 2026-11-26, los mandó el humano**:
`MENSAJE-2026-11-25-backend-79d2e68-y-gasto.md` (publicar y desplegar, y
pasar `spend` y `roas_paid` a las columnas de datos) y
`MENSAJE-2026-11-25-datos-catalogo-ua-mx-v4.2.md`. **Lo que sigue es
esperar, no volver a pedirlo.** Medido el 2026-11-26 a la mañana: el remoto
sigue en `db48310`.

### ⇩ ACÁ SE PARÓ · 2026-11-25 (tarde) · el catálogo de UA v4.1

**Datos contestó con la v4.1** (`RESPUESTA-2026-11-25-datos-catalogo-ua-mx-v4.1.md`):
**la venta ya cuadra** entre fuentes (648 106 en octubre), los supuestos están
en la BASE, las cinco filas que faltaban están en QA con cifra, y trae los
umbrales de 17 indicadores, ya traducidos a `thresholds` en
`docs/AUDITORIA-2026-11-25-catalogo-ua-mx-v4.1.md` §5. Se cargan en los
paneles cuando el front de `main` esté en QA.

**El gasto no cuadra todavía**: «Inversión» lee `GROSS_SPEND` (56 K en
octubre) y la BASE dice consolidado (`TOTAL_AD_SPEND`, 224 K); `roas_paid`,
6,85 contra 5,73. **No se publican juntos `spend` y el MER** hasta que datos
conteste. Dos mensajes, **los manda el humano**:
`MENSAJE-2026-11-25-datos-catalogo-ua-mx-v4.1.md` y
`MENSAJE-2026-11-25-backend-pauta-atribuida-ua.md` (las 8 de pauta
atribuida), **enviados el 2026-11-25, los mandó el humano**. **Lo que sigue es
esperar, no volver a pedirlo.**

**Decisión humana del 2026-11-25: «la hora lo decide el usuario».** La zona
horaria de un cliente es configuración suya; el front no la cambia.

### ⇩ ACÁ SE PARÓ · 2026-11-25 · QA con `db48310`, migrado

**El backend desplegó y migró QA.** Medido: umbrales en `/config/blocks`,
títulos en español, las 16 de rentabilidad con cifra —iguales a Snowflake de
ese día; datos regeneró las vistas el 24 por la tarde— y crear reportes ya no
da 500. **Overview quedó archivado en UA MX y en Terpel Combustibles** (agente,
autorizado por el humano).

**El reporte de prueba a `gerardo.riarte@buentipo.com` no salió**: se creó,
validó y activó, y el programador no lo envió —`DD_REPORTS_ENABLED`, apagado
por defecto—. Quedó **pausado**, para activarlo cuando lo enciendan. Las
fuentes de sus respuestas citan «2026-01» en una respuesta de octubre:
`reportPeriodFromSQL` toma el primer mes literal del SQL. Lo pide
`docs/MENSAJE-2026-11-25-backend-qa-con-db48310.md`, con desplegar el front
desde `7e673ba`, **enviado el 2026-11-25, lo mandó el humano**.

**UA MX está en `America/Bogota` en QA**, no en hora de México. Con `tzdata`
ya se puede cambiar; lo decide el humano.

**La venta de la vista de rentabilidad ya parece cuadrar** con la de los
paneles (unos 648 K en octubre); el gasto no (224 K contra 56 K). Lo confirma
datos antes de mezclar.

### ⇩ ACÁ SE PARÓ · 2026-11-24 (noche) · Terpel en dos clientes, como dice datos

**Datos entregó el catálogo de Terpel** (`RESPUESTA-2026-11-24-datos-catalogo-terpel.md`)
en dos clientes, y **el humano decidió seguirlo**: Combustibles agrupa
Combustibles, Conveniencia, Lealtad y ATL; Lubricantes, sus marcas y las
redes. **Reemplaza la decisión del 2026-11-20 de tres clientes**: el
cliente «Terpel Lealtad» de QA queda sin uso, y borrarlo lo decide el humano.

**El semáforo pasa a ser también de dos lados**, por el pacing (malo bajo
90 % y sobre 110 %). Lo construye el PR `front/semaforo-de-dos-lados`; el
dibujo en el `.pen` espera a que Pencil se destrabe, después del 2026-11-29.

**Medido en Snowflake**: falta todo lo social, `DB_BT_TERPEL_LUBS` no se ve,
la vista de pauta sigue mezclando las líneas con 238 M «Sin familia», y el
CPL da 0 sin leads. Está en `docs/AUDITORIA-2026-11-24-catalogo-terpel.md`,
y lo pide `docs/MENSAJE-2026-11-24-datos-catalogo-terpel.md`, **que manda el
humano**. **Al backend no se le pide nada todavía**: las consultas van cuando
datos confirme las claves y la vista de cada cliente.

### ⇩ ACÁ SE PARÓ · 2026-11-24 (tarde) · el backend contestó con un commit que no está

**Tres respuestas del backend**, registradas como
`RESPUESTA-2026-11-24-backend-*.md`: umbrales en `kpi` y `gauge`, las
migraciones y las 16 consultas de rentabilidad, más el cierre del hueco de
los avisos por externos. **Las tres citan el commit 1d3013d, que no está
publicado**: el remoto sigue en `f1ccbbe`.

**Medido en QA a las 18:45 UTC, nada de eso está**: sin `thresholds` en
`/config/blocks`, archivar Overview sigue dando 500 por `archived_at`, los
títulos de la semilla siguen en inglés, las métricas nuevas siguen `BLOCKED`
y el bundle del front sigue siendo el de las 14:36 GMT. Lo pide
`docs/MENSAJE-2026-11-24-backend-1d3013d-no-esta-en-qa.md`, **enviado, lo
mandó el humano**. **Contestaron el mismo día**
(`RESPUESTA-2026-11-24-backend-1d3013d-publicado.md`): faltaba el `git push`, y
ya está publicado, con `db48310` como cabeza. **No cambia ningún JSON**; sólo
`GET /admin/report-external-notices` pasa a exigir operador de plataforma, ya
transcripto. **Falta el despliegue en QA con migraciones**, y lo avisan
ellos: **lo que sigue es esperar, no volver a pedirlo.**

### ⇩ ACÁ SE PARÓ · 2026-11-24 · QA desplegado, faltan las migraciones

**El backend desplegó QA** con el front de `main` y su `5b917f7` o posterior:
funcionan los meses cerrados, las zonas horarias y Reportes. **Pero no corrió
las migraciones**: crear un reporte con destinatario da 500, archivar
Overview da 500 por `archived_at`, y los títulos siguen en inglés. Está medido
en `docs/AUDITORIA-2026-11-24-qa-desplegado.md`.

**Tres mensajes enviados el 2026-11-24, los mandó el humano**:
`MENSAJE-2026-11-24-backend-qa-desplegado.md` (las migraciones),
`MENSAJE-2026-11-24-backend-consultas-de-rentabilidad-ua.md` (16 consultas,
el hueco de los avisos por externos y volver a desplegar el front) y
`MENSAJE-2026-11-24-datos-rentabilidad-ua.md` (cuál venta vale, los supuestos
y los umbrales). **Lo que sigue es esperar, no volver a pedirlo.** Con las
migraciones: probar un reporte a `gerardo.riarte@buentipo.com` (Admin de UA
MX) y archivar Overview en UA MX y Terpel Combustibles.

**La venta no cuadra entre fuentes**: `GLD_ECOMM_DAILY_PERFORMANCE` y
`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` dan 648 K y 383 K en octubre. No se
publican juntas hasta que datos elija.

**Decisión humana del 2026-11-24: se adaptan dos reglas de `design.md`**,
semáforo por umbral y eje doble. Está en
`docs/DECISIONES-2026-11-24-semaforos-y-eje-doble.md`; `design.md` no se
toca.

**La imagen del front ya no tiene CVE altas ni críticas** (#124): nginx 1.30.7
y libxml2. El chequeo «imagen» de la CI estaba rojo en todos los PRs.

### ⇩ ACÁ SE PARÓ · 2026-11-23 · QA listo para desplegar, y alineado con el backend

**El objetivo, decidido por el humano: dejar QA listo para ir a producción.**
**El despliegue de las dos partes lo hace el backend.**

**`main` está en `fd3d239`** (#118): junta #108 y #113 a #117, que salieron de
la validación de UA MX en `docs/AUDITORIA-2026-11-23-ua-mx-funcional-y-ux.md`.

**Alineado con `fb3ca0c`**: `npm run humo` contra su binario levantado en local
dio verde en las rutas de consola y de administración. Las 12 rutas de consola
medidas pasaron a `x-verificado-en: fb3ca0c`; quedan 3 que el humo saltea.

**El pedido de despliegue** es
`docs/MENSAJE-2026-11-23-backend-desplegar-qa.md`, y **lo manda el humano**.
Lo bloqueante es `tzdata` en su imagen. **Lo que sigue es esperar**, y
después recorrer QA con lo que dice su §3.

**En QA ya quedó aplicado** (agente, autorizado por el humano):
- UA MX: Overview fuera, Admin con agente, diciembre de 2025 cargado, y la
  v17 con «Resumen del mes», las preguntas cortas y `smallmult` en las dos
  multiseries.
- Terpel: separado en tres clientes. Ver el PR #109.
### ⇩ ACÁ SE PARÓ · 2026-11-20 · Terpel en tres clientes

**Terpel ya consulta como `SVC_SYNAPSE_TERPEL_COMBS`**: datos registró la
llave y el agente cambió la conexión desde la ficha, autorizado por el humano.
Cada mes de julio a noviembre da 8 disponibles, 2 bloqueadas (ATL) y 12 con
error (la semilla de UA).

**Decisión humana del 2026-11-20: cada línea de Terpel es un cliente.** **Reemplazada el 2026-11-24 por dos clientes, como los arma datos** · ver la entrada de ese día. La
pauta mezclaba Combustibles, Lubricantes y Lealtad en una vista. En QA:

| Cliente | Id | Estado |
|---|---|---|
| Terpel Combustibles | `68d48f6c…` | El de siempre, renombrado. Dashboard «Terpel · Pauta digital», con cifra, que todavía suma las tres líneas |
| Terpel Lubricantes | `1f578650…` | Llave generada, 3 roles y 3 agentes. Espera a datos |
| Terpel Lealtad | `95ac64ae…` | Llave generada, 3 roles. Sin agente: datos dice dónde vive |

**Los dos nuevos están en `UTC`**: QA rechaza toda zona IANA (falta `tzdata`
en la imagen). Cuando el backend lo corrija, se les pone `America/Bogota`.
**Un agente por rol** porque el chat elige así; por eso son tres iguales.

**Los dos mensajes los manda el humano**, y el de datos lleva las públicas,
que se copian de cada ficha: `docs/MENSAJE-2026-11-20-datos-terpel-tres-clientes.md`
y `docs/MENSAJE-2026-11-20-backend-terpel-tres-clientes.md`. Después:
conectar, cargar meses, aplicar `dev/dashboards/terpel.json` en los dos
nuevos y mover usuarios, que hoy no pueden estar en dos clientes.

~~**Nuestro, sin hacer**: la tabla de campañas no entra en 8 columnas y las
celdas se pisan, y el aviso agrupado de errores dice «el resto cargó
normalmente» cuando fallaron todos.~~ **Los dos se arreglaron el 2026-11-23**
(`f28670e` y `bb48339`, en `main` por el #118) y están en el bundle de QA,
medido el 2026-11-24. Esta línea sobrevivió un día a su arreglo y se volvió a
proponer como pendiente: **antes de tomar un pendiente escrito, se busca su
arreglo en `git log`.**

### ⇩ el 2026-11-18 · las métricas de UA, mes por mes, y las cards en escalera

**El front de QA se desplegó el 2026-11-17 a las 22:56 GMT**, con el #89 y el
#92. Acá se dijo «pendiente» durante un día porque el bundle se miró antes de
esa hora y no se volvió a mirar. **Antes de decir que algo no se desplegó, se
vuelve a bajar el bundle y se busca el cambio.**

**Las métricas de UA MX están en
`docs/AUDITORIA-2026-11-18-metricas-disponibles-de-ua.md`** (#96): 41 en el
catálogo de QA, 31 con cifra en octubre y noviembre, ocho repetidas en inglés
por la semilla, y lo que falta por equipo.

**«Cargar meses» de enero a septiembre en UA MX lo corrió el agente** el
2026-11-18, autorizado por el humano. Se vio terminar de enero a junio: enero,
febrero y marzo con 33 métricas al día, abril con 31, mayo con 29 y junio con 30.
**Julio, agosto y septiembre no se llegaron a ver**: la extensión de Chrome se
desconectó a mitad de la carga. Se comprueba en Salud de feeds → Historial de
cargas antes de volver a lanzarlos.

**Las cards en escalera de la consola eran nuestras**, y el #95 las arregla: la
consola dejaba la fila a CSS, y CSS coloca distinto que el editor. **Está en
`main` y no en QA.**

**`docs/MENSAJE-2026-11-18-backend-desplegar-y-meses-cerrados.md` pide
desplegar `main` (`043cddc`) y pregunta si un mes cerrado tiene que pasar a
«dato viejo»**, y **se envió el 2026-11-18, lo mandó el humano**. **Lo que
sigue es esperar, no volver a pedirlo.** Revisado después de enviado: dice que
los meses cerrados «ya no cambian», y el LTV y el nCAC por cohorte sí cambian.
Se le propuso al humano una aclaración; si no sale, se dice al leer la
respuesta.

**Los reportes por correo llegaron en `49ebb26`**, medidos en
`docs/AUDITORIA-2026-11-18-respuesta-reportes-por-correo.md`. **Decisión
humana del 2026-11-18: donde difieren del plan, se acepta lo construido**
(P6.1, P6.2 y P6.5 revisadas; P6.8 y P6.9 nuevas en `plan-fase-6.md`). Los
cinco ajustes que faltan van en
`docs/MENSAJE-2026-11-18-backend-ajustes-de-reportes.md`, y **se envió el
2026-11-18, lo mandó el humano**. **Lo que sigue es esperar, no volver a
pedirlo.** Del front ya se puede tomar F6.4.

### ⇩ el 2026-11-17 · el editor de QA no dibujaba, y el despliegue está pedido

**En el editor de UA MX ningún panel mostraba su gráfico**, y no se podía
cuadrar posición ni tamaño. Eran dos causas, medidas en QA:

- **El dato se pide como lo ve un rol**, y sin rol elegido es `admin`. UA MX
  tiene una sola pestaña, `pestana-nueva`, que `admin` no tenía: el preview
  contestó `tabs: []`. Lo arregla el #92 (`4951558`): con «Todos los roles»
  usa el dato del catálogo de `a80c318`.
- **La ficha sin dato ocupaba una celda.** Lo arregla el #89 (`6381d3b`).

**Mientras tanto se destrabó en QA**, decidido por el humano: `admin` y `user`
de UA MX tienen `pestana-nueva`, con un `PUT` parcial de sólo `tab_keys`.
**Esos dos roles tienen 0 usuarios**; los 13 están en `Admin`, `Planner` y
`superadmin`, que ven todo. Antes de decir que la consola le esconde algo a
alguien, se cuentan los usuarios del rol.

**`docs/MENSAJE-2026-11-17-backend-desplegar-el-front.md` pide desplegar
`main` (`8523981`) en QA**, y **se envió el 2026-11-17, lo mandó el humano**.
**Lo que sigue es esperar, no volver a pedirlo.** Después: abrir el editor de
UA MX y ver cada panel con su cifra.

**Visto al abrirlo, sin tocar**: el resumen ejecutivo desborda su panel de
12 × 4, y el borrador v9 tiene un problema de composición que impide publicar.

**A datos, enviado, lo mandó el humano**:
`docs/MENSAJE-2026-11-11-datos-ua-por-dia-y-por-mes.md` (PR #90), las series
diarias y de doce meses de UA. Su §5 trae lo más serio: `GLD_PAID_MEDIA.COST_USD`
suma 4,16 M en octubre contra 55 936 de `GROSS_SPEND`. **Lo que sigue es
esperar, no volver a pedirlo.** Con su validación se le pide al backend.

**También enviado**: `docs/MENSAJE-2026-11-09-backend-clientes-de-qa.md`
(PR #68), y el backend ya contestó en
`docs/RESPUESTA-2026-11-09-backend-clientes-de-qa.md`.

### ⇩ el 2026-11-09 · datos cerró UA, y el pedido al backend está redactado

**Datos contestó el H1–H10**, y medido en Snowflake está cerrado: la vista de
control de UA quedó en 10 filas, las 10 `CLAVE DESCONOCIDA`. Está en
`docs/AUDITORIA-2026-11-09-respuesta-de-datos-ua.md`.

**`docs/MENSAJE-2026-11-09-backend-metricas-de-ua.md` pide nueve claves**, y
**se envió el 2026-11-09, lo mandó el humano**. **Lo que sigue es esperar, no
volver a pedirlo.** Cinco van a `KPISQL` para que traigan comparativos.
`category_mix` espera a datos: el 9 % de la venta llega con la división nula.

**Terpel también**: datos definió la campaña (`CAMPANA`, con familia y
cuenta) y producto lo aceptó. `docs/MENSAJE-2026-11-09-backend-tabla-por-campana-de-terpel.md`
pide `media_by_campaign` con su `SELECT`, y **se envió el 2026-11-09, lo mandó
el humano**. **Lo que sigue es esperar, no volver a pedirlo.**

**Pendiente con datos, sin pedir todavía**: la división nula, de dónde sale
477 123 en el H8 y la firma de `roas`, que dice «Nombre Apellido».

**`periodBindings` liga los `?` según el texto del SQL**: con
`DATEADD(month, -12` van todos al fin del período. Una serie de doce meses
escrita de otra forma pierde un punto sin dar error.

### ⇩ el 2026-11-04 · el backend programó Terpel, y falta desplegar

**El backend contestó con `f78d700`**, leído contra `dc58ef5`: las siete
métricas de pauta con las consultas que mandamos, y las dos de ATL bloqueadas.
Medido en `docs/AUDITORIA-2026-11-04-respuesta-del-backend-terpel.md`.

**`media_by_campaign` no se registró, y el error fue nuestro**: la vista no
trae una fila por campaña (30 `CAMPANA`, 86 `NOMBRE_CAMPANA` en 90 filas).

**Los dos mensajes se enviaron el 2026-11-04, y los mandó el humano**:
`docs/MENSAJE-2026-11-04-backend-desplegar-metricas-de-terpel.md` —desplegar
`dc58ef5` en QA— y `docs/MENSAJE-2026-11-04-datos-campanas-de-terpel.md` —qué
es una campaña, y las filas repetidas—. Después del despliegue, «Cargar meses»
de julio a octubre en Terpel, y F6.3. **Lo que sigue es esperar, no volver a pedirlo.** **Producto decide** si la tabla por
campaña muestra líneas de pauta o campañas agrupadas.

**Cuando un commit citado no aparece, se vuelve a medir antes de escribirlo**:
a la mañana el remoto daba `db91b5d` y horas después estaba publicado.

### ⇩ el 2026-11-03 · la Fase 6, y los dos pedidos enviados

**La Fase 6 vive en `plan-fase-6.md`**, aparte del plan, por decisión humana:
las métricas de cada cliente y un reporte por correo que programan el admin y
el superadmin. Las cinco decisiones del día están en su §3; las cuatro que
siguen abiertas (P6.1–P6.4) son de producto. `npm run plan` lee los dos
archivos.

**Los dos mensajes se enviaron el 2026-11-03, y los mandó el humano**:
`docs/MENSAJE-2026-11-03-datos-entrega-de-ua-medida.md` —la entrega de UA no
se puede cargar todavía: cifras que no se reproducen, columnas que no existen
y 42 problemas en su vista de control— y
`docs/MENSAJE-2026-11-03-backend-metricas-de-terpel.md` —las métricas de
Terpel en `MetricRegistry`, con el SQL y la cifra de cada una—. **Lo que sigue
es esperar, no volver a pedirlo.**

**Lo tomable del front**: F6.5, el mapa de UX del reporte, que tiene que estar
antes del dibujo; y F6.8, los colores del correo.

**Pendiente con datos, sin pedir todavía**: el alcance de Terpel se suma entre
campañas, y eso cuenta dos veces a quien vio dos.
### ⇩ ACÁ SE PARÓ · 2026-10-29 · las métricas de UA y Terpel, medidas y pedidas a datos

**Lo que costó descubrir está en `docs/BITACORA-2026-10-29.md`.** Snowflake
se mide desde acá con Cortex Code, en sólo lectura, y cada punto de un pedido
lleva la consulta que lo comprueba.

**Los dos pedidos a datos se enviaron el 2026-10-29**, y los mandó el humano:
`docs/MENSAJE-2026-10-29-datos-metricas-de-ua.md` (PR #54) y
`docs/MENSAJE-2026-10-29-datos-metricas-de-terpel.md` (PR #55). **Lo que
sigue es esperar, no volver a pedirlo.** Los dos piden entregables con su
comprobación, en dos tandas, y la A no depende de ninguna corrección.

- **UA:** el nCAC devuelve el gasto del mes, el estado del presupuesto dice
  «ON TRACK» en todas las filas, y hay dos inversiones: el MER da 5,18 y el
  `roas` del catálogo 11,11. Las mediciones están en
  `docs/AUDITORIA-2026-10-29-metricas-de-ua-tabla-resumen.md`.
- **Terpel:** las vistas de ATL fallan para cualquier rol, `MES` no sirve como
  período, y promediar más que duplica el CTR. Está en §0 de
  `docs/AUDITORIA-2026-10-29-metricas-de-terpel-notebook.md`.

**Pendiente, por decisión del humano:** presentarle al backend
`docs/PROPUESTA-2026-10-29-metricas-como-vistas.md` (PR #56). Es la opción B de
B1.26 hecha concreta: el backend ya transforma por forma, así que leer una
vista por métrica cambia una sola rama del materializador.

### ⇩ ACÁ SE PARÓ · 2026-10-23 · los usuarios de servicio, y la llave desde la ficha

**Datos entregó `SVC_SYNAPSE_KERALTY` y `SVC_SYNAPSE_TERPEL_COMBS`**, y un rol
de sólo lectura para Terpel. Para pasar a ellos, la ficha suma «Llave de
servicio» y «Almacén virtual de cada agente» · F5.56, sólo con alcance de plataforma.
**La privada la genera el servicio y no sale de ahí**: no se usa openssl.

**El orden importa**: llave, datos la registra, usuario y rol, warehouse en
cada agente, verificar. Entre la llave y el usuario el cliente queda sin
conexión. Está entero en `docs/AUDITORIA-2026-10-23-usuarios-de-servicio.md`.
**Los dos mensajes los manda el humano**:
`MENSAJE-2026-10-23-backend-usuarios-de-servicio.md` y
`MENSAJE-2026-10-23-datos-registrar-las-llaves.md`. En QA lo hace un
superadmin desde la ficha, cuando el front de `main` esté desplegado.

### ⇩ ACÁ SE PARÓ · 2026-10-22 · el catálogo de Keralty y Terpel llegó, y no se calcula

**Datos entregó la vista `SYNAPSE_METRIC_CATALOG` de los dos clientes**, con sus
métricas de medios, ATL y web: 15 en Keralty y 10 en Terpel. **Ninguna tiene
cálculo**: la vista es gobierno y no consulta, y el cálculo vive sólo en
`MetricRegistry`, que es de UA. Con B1.26 en A, estos clientes no muestran
ninguna cifra. Medido en `docs/AUDITORIA-2026-10-22-catalogo-de-keralty-y-terpel.md`.

**La decisión es del backend y de producto**, y la pide
`docs/MENSAJE-2026-10-22-backend-b126-con-dos-clientes.md`, **enviado el
2026-10-23**. Del front no falta nada, y **lo que sigue es esperar, no volver a
pedirlo**. El usuario de servicio y el rol de Terpel ya llegaron: ver la
entrada del 23.

### ⇩ ACÁ SE PARÓ · 2026-10-21 · el alta de un cliente, de punta a punta

**Keralty y Terpel no muestran datos en QA**: los 12 paneles en `ERROR`, con el
rol de Snowflake de UA (`RL_BT_UA_BI`) buscando las tablas de UA en sus bases.
Medido y leído en `docs/AUDITORIA-2026-10-21-keralty-sin-datos.md`.

**El objetivo, decidido por el humano: que un `superadmin` pueda dar de alta un
cliente y verlo funcionar desde la plataforma.** Lo que falta es del backend
—el rol del cliente no se manda, la conexión no se edita, B1.26— y de datos
—permisos, inventario de tablas, catálogo—. **Lo mandan los dos mensajes del
21, y lo manda el humano**: `MENSAJE-2026-10-21-backend-alta-de-cliente.md` y
`MENSAJE-2026-10-21-datos-keralty-y-terpel.md`. Las pantallas del alta no se
construyen hasta saber cómo se consulta un cliente que no es UA.

**El backend contestó el mismo día con `26eae4b`**, medido en local y anotado
en `docs/AUDITORIA-2026-10-21-conexion-por-cliente.md`:

- La consulta manda el rol del cliente.
- El `PUT /admin/tenants/{tenantId}` corrige cuenta, usuario, rol y URL.
- `schema-check` dice con qué rol miró.
- **B1.26: se queda A, B sin fecha.** No se construye un editor de consultas.

**Falta desplegarlo**, y el pedido es
`docs/MENSAJE-2026-10-21-backend-desplegar-la-conexion.md`, **enviado el
2026-10-21**, igual que `MENSAJE-2026-10-21-datos-keralty-y-terpel.md`. **Lo que
sigue es esperar, no volver a pedirlo**: el despliegue del backend y el rol de
cada cliente de datos. Con los dos, se carga el rol desde la ficha y se verifica.

**Desplegado en QA la tarde del 21, y el rol NO era el problema** ·
`docs/AUDITORIA-2026-10-21-keralty-con-su-rol.md`. Keralty ya tenía su rol
(`RL_HNO_KY_BI`) y con él no ve ninguna de las tres tablas; Terpel tampoco, con
`SYSADMIN`. Lo que falta son las tablas y la vista del catálogo, de datos. Y
apareció otra cosa: los dos clientes se conectan con un **usuario personal**,
el mismo, y Terpel con `SYSADMIN`. Pedido en
`docs/MENSAJE-2026-10-21-datos-usuario-y-rol-de-servicio.md`, lo manda el humano.
**La conexión en la ficha ya está construida** · F5.55, rama
`front/conexion-del-cliente`. Es «Conexión · equipo interno», dentro de «Acceso
a datos», y **sólo con alcance de plataforma**: un admin de cliente sigue sin
ver plomería (§7.3). El `.pen` dice «esta pantalla no la modifica», y la
divergencia está en `docs/PROPUESTA-2026-10-21-conexion-del-equipo-interno.md`.
Mirada en local contra `26eae4b`; en QA espera el despliegue.

### ⇩ ACÁ SE PARÓ · 2026-10-20 (tarde) · la consola salta de cliente

**El backend contestó con `d794a3e`**: el rol `superadmin` reemplaza a
`PLATFORM_OPERATOR_USER_IDS` y `POST /auth/switch-tenant` da el token de otro
cliente. Medido en local y anotado en
`docs/AUDITORIA-2026-10-20-consola-por-cliente.md`. La rama es
`front/consola-por-cliente`, con F5.50 y F5.51.

**Decisión humana del 2026-10-20: «superadmin» es de asignación interna, nunca
de un cliente.** El front no lo ofrece; el servicio igual acepta asignarlo, y
se les avisó sin pedido.

**Esperando al backend, y lo manda el humano**:
`docs/MENSAJE-2026-10-20-backend-consola-por-cliente-medida.md` —desplegar
`d794a3e` con el front de `main`, y dos preguntas: el rol en clientes nuevos y
el registro de entradas—. En QA José tiene que volver a iniciar sesión.

### ⇩ ACÁ SE PARÓ · 2026-10-20 · el cliente activo se reconoce en toda la plataforma

**Lo que costó descubrir está en `docs/BITACORA-2026-10-20.md`.** La rama es
`docs/propuesta-identidad-de-cliente`, PR #37, **sin mergear a `main`**, y está
mergeada en `Gerardo` en local.

**F5.43–F5.49 construidas** —F5.48 y F5.49 salieron de
`docs/AUDITORIA-2026-10-20-diseno-de-la-identidad-del-cliente.md`, con las
pantallas y el rol en el navbar—: una barra del cliente activo bajo el navbar de las
tres superficies —monograma, nombre, forma corta y «Cambiar de cliente»—, el
perfil como ícono, la consola en el menú ≡, Clientes en cards, la ficha como
página con su resumen, roles plegados y la forma corta editable. Decisión humana
que gobierna todo: **al cambiar de cliente, todo el entorno es de ese cliente**;
no hay un cliente «de la sesión» marcado aparte.

**Esperando al backend, y lo manda el humano**:
`docs/MENSAJE-2026-10-20-backend-logo-y-consola-por-cliente.md` —el logo, y una
sesión por cliente para que la consola muestre el elegido—. Hasta entonces la
placa lleva el monograma y la consola declara el bloqueo.

**El `.pen` que vale es `synapse_dashboard/design/Synapse_v2.pen`**; el de
`synapse_v2/design/` se ignora. Pen.app guarda solo y migra a 2.21: hay un stash
en `Gerardo` con eso, y está por decidir el formato.

**Todo lo que se le escribe al humano va en español**, también los avisos de
progreso.

### ⇩ ACÁ SE PARÓ · 2026-10-19 · el backend contestó las dos, y falta desplegar

**`main` está en `0a90c25`** (#24, #25, #27, #28). Las mediciones están en
`docs/AUDITORIA-2026-10-16-selector-de-clientes.md`,
`docs/AUDITORIA-2026-10-19-rutas-entre-clientes.md` y
`docs/AUDITORIA-2026-10-19-prosa-por-metrica.md`.

**EL SELECTOR DE CLIENTES ANDA en administración y builder**, contra el
aislamiento de `8272085`: un admin ve sólo su cliente, y un operador de
`PLATFORM_OPERATOR_USER_IDS` ve todos. **En la consola no va**: el cliente es el
del token, y el backend pide no armarlo hasta el super-admin.

**EL BACKEND ESTÁ EN `7324b26`**: cerró las dos rutas que cruzaban clientes y
trajo `prose_instruction` con su `PATCH`. Los dos cables están medidos contra
ese commit y el humo da verde.

**EL DESPLIEGUE ES DEL BACKEND**, pedido en
`docs/MENSAJE-2026-10-19-backend-desplegar-y-fuente-de-la-prosa.md` —**lo manda
el humano**—: `7324b26` **migrado** —sin migrar, el `PATCH` da 500 y todo lo
demás se ve sano—, con `DD_MATERIALIZE_PROSE_ENABLED=true` y
`PLATFORM_OPERATOR_USER_IDS`. Los ids de Lo Bueno los pasa el humano. Después,
«Cargar meses» desde A5.

**LA PANTALLA PARA EDITAR LA INSTRUCCIÓN NO SE CONSTRUYÓ, a propósito.** Con una
instrucción sobre Meta, el agente dio ROAS 7,28 «en alza» donde el panel
`platform_return` de la misma corrida dice 2,07 y en baja, igual las dos veces.
**Consulta otra fuente y la prosa no dice cuál.** Está preguntado en el mismo
mensaje.

**Una trampa que costó un PR:** el `main` local estaba 73 commits atrás y de ahí
salió la rama del #24, que entró a `main` con una prueba rota. **Las ramas salen
de `origin/main`**, y `verify` se corre sobre lo que queda mergeado.

**`Gerardo` diverge de `main`** por `aaadc8c` (#26, de la otra sesión, sin
mergear). Se actualiza con merge, y el conflicto del plan con #28 ya está
resuelto en `Gerardo`.

### ⇩ el 2026-10-14 · la prosa lista, falta desplegar

**Lo que costó descubrir está en `docs/BITACORA-2026-10-14.md`.** **`main` está
en `78660b1`** más esta entrada. Del front no queda nada tomable.

**EL DESPLIEGUE ES DEL BACKEND**: `3651d70` en QA con
`DD_MATERIALIZE_PROSE_ENABLED=true` —**no es `DD_MATERIALIZE_ENABLED`**, ésa
prende el programador— y `PLATFORM_OPERATOR_USER_IDS` cargada; los ids de Lo
Bueno los pasa el humano. **Sin la de prosa, los dos paneles de prosa de UA
quedan bloqueados**, porque `3651d70` bloquea la semilla.

**DESPUÉS DEL DESPLIEGUE, LO NUESTRO: «Cargar meses» desde A5.** El programador
sólo genera el mes en curso y el anterior. En local se cargaron los catorce
restantes y la prosa quedó en 16 de 16 meses.

**«Executive summary» no se traduce en el front**: `dd_panels` no tiene título,
sale del catálogo, y la fila es de la semilla. Renombrarla es del backend y **el
humano lo difirió**.

**Esperando al backend, sin volver a pedirlo**: la prosa por card
(`MENSAJE-2026-10-14-backend-instruccion-de-prosa.md`), permisos 2–6,
`GET /admin/layouts/{layoutId}` abierto entre clientes, el alta sin credenciales
y la invitación directa.

### ⇩ el 2026-10-10 · los gráficos del agente se entienden

**`main` está en `2c79384`** (#11 y #12). Lo que costó y lo que quedó está en
`docs/AUDITORIA-2026-10-10-graficos-del-chat.md`, que tiene al final qué
resolvió el #12.

**El traductor de `chart_spec` es una tabla por PAPEL** —medida, dimensión,
serie—, no por caso: crecer a un gráfico nuevo es agregar una entrada a
`TRADUCCIONES` en `src/api/vegaLite.ts`. **Lo que no se dibuja se muestra como
tabla con su razón**; nada desaparece. Un gráfico sin familia se dibuja en
neutro (`consulta`, en `decisiones.css`).

**Abierto**: el tramo del mes en curso en el trazo (hoy sólo el aviso), los
huecos dibujados —piden `Punto.v` nulo en todo el repertorio de series—, separar
series en neutro (§14, diseño) y la narración del agente en inglés (datos).

**Otra terminal trabaja UX en paralelo**: lo de cada una va en su rama y su PR ·
memoria `sesiones-paralelas-rama-y-pr`.

### ⇩ ACÁ SE PARÓ · 2026-10-09 (tarde) · esperando los dos mensajes del chat

**`main` está en `e87fefb`.** Después de las tablas del chat entraron: el riel
que reabre una consulta y la elimina con confirmación (#6, #7), la puerta que ya
no reescribe `PARA-BACKEND.md` (#8), el cable de consola reverificado entero
contra `9dc481e` (#9) y los pedidos al backend remedidos —de diez quedan tres,
ninguno de código suyo— con B1.34 cerrada (#10).

**ESPERANDO AL BACKEND, y lo que sigue es esperar, no volver a pedirlo**:
`MENSAJE-2026-10-08-backend-procedencia-por-nombre.md` —el cruce por nombre que
firma una tabla de medios con la base de la venta del sitio— y
`MENSAJE-2026-10-09-backend-tablas-del-chat.md` —la columna `label` que se
descarta—. Hasta que lleguen, las tablas del chat de pestaña se declaran en vez
de dibujarse.

**Los meses viejos ya se cargaron en QA** (el humano, desde A5), así que el `t`
de las series llega en ISO también ahí.

**Desplegado en QA, el chat dibuja tablas y ningún otro gráfico.** Dos causas:
el backend no lee el `chart_spec` porque llega como texto —ya pedido, punto 4
del mensaje del 10-08— y **una consulta libre no tiene familia y no la va a
tener**. Lo segundo **se destrabó el mismo día, por decisión humana**: un gráfico
sin familia se dibuja en NEUTRO —la rampa `consulta` de `decisiones.css`— con un
rótulo que lo dice. Diseño puede afinarlo: §14 de
`docs/PROPUESTA-2026-09-22-divergencias-con-el-pen.md`.

### ⇩ ACÁ SE PARÓ · 2026-10-09 · las tablas del chat, y la puerta en clone limpio

**`main` está en `f86f2b4`**, del PR #4 (`chat/tablas-sin-rotulos`). Empezó
porque QA no dibujaba los gráficos del chat, y **QA sirve una imagen anterior a
`920ec8d`**: el texto «no salió de un panel» ya no existe en el código.

**Al medirlo contra `9dc481e` apareció lo de fondo**: las tablas del chat de
pestaña llegan **sin la columna de la dimensión** —`inferTabularColumns`
descarta `label`, y el agente escribe `fuente AS label`—. Del lado nuestro: una
tabla sin rótulos se declara, una con rótulos y sin familia se dibuja sin la
marca, y la capa vacía ya no se firma `GOLD` (`DatoDeRespuesta.capa` es
anulable).

**ESPERANDO AL BACKEND**, en `docs/MENSAJE-2026-10-09-backend-tablas-del-chat.md`,
**enviado el 2026-10-09**: columnas desde `rowType`, por qué una tabla llega dos
veces, y desplegar el front desde `main` en QA. Confirma el pedido del 10-08 sin
repetirlo. **Lo que sigue es esperar, no volver a pedirlo.**

**La puerta no corría en un clone limpio**: `afirmaciones` leía
`tools/plan-tareas.json`, que `.gitignore` excluye, y marcaba 221 tareas «fuera
del plan». Ahora lee el markdown con el parser del plan (`b6cffcb`).

**Sin mirar**: al reabrir desde el riel un hilo creado por `curl`, la
conversación salió vacía. No se sabe si pasa con hilos del front.

### ⇩ el 2026-10-09 · administración: clientes, ficha y usuarios

**`main` está en `9728d3a`**, del PR #3 (`admin/clientes-y-usuarios`).
Clientes y su ficha van lado a lado, los usuarios se organizan por cliente con
cambiar rol y suspender, y está la cola de solicitudes de acceso. Las decisiones
del humano están escritas dentro de
`docs/AUDITORIA-2026-10-08-admin-clientes-y-usuarios.md`.

**ESPERANDO AL BACKEND**, en `docs/MENSAJE-2026-10-09-backend-administracion.md`,
**enviado el 2026-10-09**, y avisado el merge: el alta de cliente sin
credenciales de Snowflake, que el estado de la conexión viaje con el cliente,
la invitación directa, el rol elegido al aprobar, y confirmar en QA el cambio de
rol y la suspensión. **Lo que sigue es esperar, no volver a pedirlo.**

**Lo siguiente nuestro, sin tomar:** la verificación del acceso en la ficha con
`schema-check`, que el `.pen` dibuja como «Última verificación · Verificar
ahora».

**GitGuardian marcó un falso positivo** en el PR #3: un texto inventado en un
fixture. Se sacó en `9728d3a`, y marcar el incidente le queda al humano.

**Otra terminal trabajaba el chat en paralelo** sobre el mismo árbol. Lo de
cada una va en su rama y su PR · ver la memoria `sesiones-paralelas-rama-y-pr`.

### ⇩ el 2026-10-08 · el chat dibuja por la forma

**Lo que costó descubrir está en `docs/BITACORA-2026-10-08.md`.** **`main` está
en `00d40d4`**, fast-forward de `Gerardo`.

**§7 está cerrada**: si el panel de origen no acepta la forma, la cifra del chat
se dibuja con el único tipo que la acepta. **No se busca el panel por la
`metric_key` de la procedencia**: en pestaña la adivina el backend por nombre, y
con el dato real las mismas filas de paid media salieron como `revenue` y como
`platform_return`.

**ESPERANDO AL BACKEND**, en `docs/MENSAJE-2026-10-08-backend-procedencia-por-nombre.md`,
enviado el 2026-10-08: cruce exacto contra su propio `MetricColumnUsage`
(`schema.go`), base vacía cuando la consulta filtra, y `chart_spec` leído como
texto. **Si despliegan `9dc481e` tal como está junto con este front**, la tabla de
paid media del chat se ve con la base de la venta del sitio.

**La familia es de la métrica; la base es de la consulta.** Es la distinción que
decide qué se puede copiar del catálogo a una cifra del agente.

### ⇩ el 2026-10-07 · el chat dibuja y los meses se cargan desde A5

**Lo que costó descubrir está en `docs/BITACORA-2026-10-07.md`.** Esto es dónde
retomar. **`main` está en `bce2e95`**, fast-forward de `Gerardo`, y el backend
ya está avisado para desplegarlo en QA.

**LO PRIMERO DESPUÉS DEL DESPLIEGUE: cargar enero–agosto de 2026 en QA**, desde
Administración → Salud de feeds → «Cargar meses». El scheduler sólo calcula el
mes en curso y el anterior (`DD_MATERIALIZE_PERIODS_BACK`, default 1), así que
**todo cliente que entre con historia necesita este paso**. Está en el runbook.

**Y una trampa que vale para adelante: el local mostraba los meses porque los
cargamos a mano**, no porque el producto los cargue. Antes de concluir «anda»,
mirar quién dejó andando lo que se mira — `dd_materialize_runs.trigger`.

**Esperando al backend**, en `docs/MENSAJE-2026-10-07-backend-respuestas-del-chat.md`:
el bloque de formato del prompt —que le pide al agente «una o dos frases»— y la
familia en los datos del chat de pestaña. Hasta que llegue, en la pestaña el
gráfico del agente se declara sin dibujarse; en el chat de panel ya se dibuja.

### ⇩ ACÁ SE PARÓ · 2026-10-05 · el día que QA dejó de ser una pregunta

**TODO LO QUE FALTA ESTÁ DEL LADO DEL BACKEND, y el mensaje ya se mandó** ·
`docs/MENSAJE-2026-10-05-backend-desplegar-el-front.md`, enviado el 2026-10-05.
Dos pedidos: subir la imagen del front a `qa-synapse.lobueno.co` y redesplegar su
API a `c8b9247`. **Lo que sigue es esperar, no volver a pedirlo.**

**EL DASHBOARD DE UA ESTÁ EN QA Y ES EL DEFAULT.** Quien entra ve **10 paneles,
los 10 `AVAILABLE`**, con frescura del día y la gobernanza en español del catálogo
firmado. Verificado con la preferencia personal **borrada**, que es lo que simula a
un usuario nuevo. `Overview` —la semilla, con sus dos paneles de prosa en inglés—
queda como segundo dashboard para comparar.

**Se publicó SIN los tres gráficos** —`radial` en `goal_attainment`, `smallmult` en
`daily_trend` y `media_efficiency_12m`—, porque QA no sirve `/config/plots` y un
panel que declara un gráfico sin repertorio se pinta nombrando el error.
Reponerlos es correr `tools/aplicar-dashboard.py` sin `--sin-graficos`.

**El front está probado contra la API de QA de verdad**, no contra mocks: la
imagen levantada con `API_ORIGIN=https://qa-synapse-api.lobueno.co`, login y
`/config/me` con token atravesando el proxy, y construida desde un clone limpio de
`main`. **`main` se mergeó** —fast-forward— así que el clone por defecto ya trae el
`Dockerfile`: antes estaba 245 commits atrás y sin él.

**Y el repositorio ya era público**, así que no hubo nada que compartir. Se
verificó que es seguro apuntarlos ahí: ningún valor de `docs/backdocs/` aparece en
el repositorio ni en su historial, y esa carpeta **nunca estuvo trackeada**.

**LO QUE ESTE DÍA ENSEÑÓ, Y NO ES LO CONSTRUIDO:**

**Una solicitud sin medir lo NUESTRO cuesta el día de otro equipo.** Les pedimos
los períodos semanales como si destrabaran seis métricas y no las destrababan — la
prueba era `coarsestRequired`, código nuestro. Fue el tercer caso del mes.
`afirmaciones` ahora exige que todo `MENSAJE-*` declare qué se midió de este lado;
está arriba, en su propia sección.

**Tres cosas anduvieron de casualidad y la medición las separó:**

- **El TLS al upstream iba sin SNI y sin verificar el certificado.** Andaba porque
  el endpoint de QA lo tolera. Puesto y comprobado rompiéndolo: con un
  certificado autofirmado la imagen ahora da **502**.
- **Un `tab_keys` vacío significa TODAS**, y `aplicar-dashboard.py` le agregaba la
  clave nueva a todos los roles activos. `Admin` y `Planner` —los que tienen los
  12 usuarios— pasaron de `[]` a `['resumen']` y **`/config/me` devolvió cero
  pestañas**. Restaurado, y la herramienta ya no toca un rol vacío.
- **Un 404 que parecía del producto era de la medición.**
  `GET /config/tabs/{tabId}` exige que la pestaña pertenezca al layout que
  `resolveLayout` elige; nuestro cliente manda `layoutId` y mi script no.

**Y antes de escribir en QA se leyó SU código, no se supuso:** que el `PUT` de rol
es parcial, y que esa semántica llegó en `1e080ee` — el mismo commit que trajo
`/roles/composition`, que QA sirve. Por eso `layout_overrides` y los `hidden` de
`planner` sobrevivieron.

**El corte medido está en `docs/ESTADO-qa-2026-10-05.md`**, con la priorización y
con su §0 diciendo qué cambió después de la medición de la mañana.

### ⇩ el 2026-09-29 · el día que escribimos lo que veníamos pidiendo

**Lo que costó descubrir está en `docs/BITACORA-2026-09-29.md`.** Lo de acá es
dónde retomar.

**TRES MENSAJES ESCRITOS Y SIN ENVIAR**, los tres medidos, y **los tres los manda
el humano**:

| Archivo | A quién | Qué pide |
|---|---|---|
| `MENSAJE-2026-09-29-backend-el-despliegue.md` | Backend | **Tres preguntas y una entrega** · si existe el servicio, en qué commit, contra qué base · y el empaquetado del front, que es de ellos desplegar |
| `MENSAJE-2026-09-29-datos-formas-sin-metrica.md` | Datos | La fila del catálogo y **el esquema de Gold** · el SQL lo escribimos nosotros |
| `MENSAJE-2026-09-29-backend-tenant-colombiano.md` | Backend | El tenant de México está en `es-CO`/`COP`/`America/Bogota` por un **default de columna** |

**Y una especificación que reemplaza pedir métricas de a una**:
`docs/snowflake/COMO-ENTREGAR-UNA-METRICA.md`. Su tesis es del humano y conviene
no perderla: **casi todas las decisiones de qué se grafica salen de saber qué
hay**, así que el primer entregable no es una métrica sino **el inventario de
Gold** — con el **grano** y la **cardinalidad** de cada dimensión, que son los dos
que no se leen de un `DESCRIBE`.

**LA PREGUNTA QUE DECIDE LO QUE SIGUE NO ES UNA TAREA: ¿hay un backend
desplegado?** Todo lo verificado —la consola, el chat, los trece gráficos,
`/config/plots`, la prosa por agente— está medido contra un binario que
**levantamos nosotros**. Ya está preguntado; lo que sigue es esperar.

**ESCRIBIMOS `GET /config/plots`** · `b6f0e09` en `feature/config-plots` del fork,
sobre `de881e1` limpio. Estuvo pedido **tres veces** y no llegaba; al medir, la
tabla era nuestra entera y lo único que faltaba era la ruta. **Las 49 filas las
genera `tools/gen-plots.py`** desde cuatro fuentes — pedirles transcribir 49 filas
de una tabla markdown era el modo de falla que ya costó quince filas mal.

**LOS TRECE GRÁFICOS CON DATO REAL ESTÁN DIBUJANDO**, y F1.31 y F4.21 cerradas.
Lo que enseñó está en la bitácora; en corto: **los 13 que faltaban eran
exactamente los 13 que se dibujaban como otra cosa**, y dos cosas andaban de
casualidad —el multi-dashboard y el `chart` del builder, que **borraba** al
guardar—.

**LA PROSA POR AGENTE ANDA**, probada acá con el flag prendido: los dos paneles
pasan de `DEGRADED` con el texto de la semilla a `AVAILABLE` en español y con las
cifras del período. B2.15 queda en ⚠️ porque lo que pide es encenderla **en dev**.

**Y DOS PREGUNTAS DEL HUMANO ATAJARON DOS PEDIDOS EQUIVOCADOS EN DOS DÍAS.** El 28
fue «¿validaste contra el repositorio?» y cayeron cinco de doce. El 29 fue «¿no
podemos definirlos nosotros?» y movió medio pedido de datos a nuestra mesa.
**Ninguna herramienta las hizo**, y es la clase de control que conviene pedir
antes de mandar algo.

### ⇩ el 2026-09-28 (noche) · el día que la prosa propia costó cinco pedidos falsos

**Todo lo que costó descubrir está en `docs/BITACORA-2026-09-28.md`.** Lo de abajo
es sólo dónde retomar.

---

## ⇨ POR ACÁ SE SIGUE · ¿HAY UN BACKEND DESPLEGADO?

**Decidido el 2026-09-28 (noche, humano): es lo primero de mañana.**

**PREGUNTADO EL 2026-09-29** · `docs/MENSAJE-2026-09-29-backend-el-despliegue.md`,
con las cuatro preguntas de abajo y el empaquetado del front ya medido. **Lo que
sigue es esperar respuesta, no volver a preguntarlo.**

Es la pregunta que decide si el front puede subir, y **no la podemos contestar
desde acá**: todo lo verificado esta semana vale contra el binario que
**levantamos nosotros** en `:4010` desde un clone de su repositorio.

**Lo que hay que averiguar, en este orden:**

1. **¿Existe un servicio de Synapse corriendo en algún AWS?** Si no existe, el
   front no tiene a dónde apuntar y todo lo demás es teórico.
2. **¿En qué commit está?** Si no es `f70cec2`, **nada de lo medido esta semana
   vale ahí**: hay que correr `SYNAPSE_EMAIL=… SYNAPSE_PASSWORD=… npm run humo`
   contra **ese** servicio, que es exactamente para lo que existe.
3. **¿Contra qué base?** La RDS compartida dejó de responder desde acá el 22, y
   `DB_AUTO_MIGRATE=true` **sigue prohibido** contra una base compartida.
4. **¿Quién lo despliega y con qué?** El front ya tiene su `Dockerfile` y su
   `nginx.conf.template`, probados incluso con raíz de sólo lectura. Lo que falta
   saber es si hay un pipeline donde meterlos o hay que escribirlo.

**Y una trampa registrada que aplica de nuevo acá:** antes de medir cualquier
cosa, **mirar qué binario está corriendo**. El 2026-09-22 medir con el fork
levantado hizo que seis campos nuestros se vieran como avance de ellos.

**La pregunta 1 no es nuestra**: se la hacemos al backend o a quien opere la
cuenta. Las otras tres se contestan solas una vez que haya una URL.

---

**EL FRONT ESTÁ PARA DESPLEGARSE EN PRUEBAS**, y el empaquetado se construyó,
se corrió y se midió: `Dockerfile`, `deploy/nginx.conf.template` y
`.dockerignore` · **77,3 MB**, sin Node adentro · `deploy/README.md`.

`try_files` se comprobó **rompiéndolo**: sin él `/` sigue en 200 y `/admin` da
404 — **por eso no se nota probando desde el login**. Y el SSE del chat se corrió
contra Cortex real a través del proxy.

**Lo que NO va a andar en pruebas está listado con su razón** en
`docs/AUDITORIA-2026-09-28-barrido-y-despliegue.md`: seis candados de backend o
datos, y **ninguno es una pantalla rota** — son pantallas que no existen todavía.

**LOS PEDIDOS AL BACKEND SON ONCE, Y LOS ONCE DICEN CÓMO SE COMPROBARON.**
`docs/PARA-BACKEND.md` se regenera; el mensaje redactado está en
`docs/MENSAJE-2026-09-28-backend-todo-lo-que-falta.md` y **lo manda el humano** —
se decidió así el 28, teniendo el PR del fork disponible.

**El saldo del día en esto, que es lo que conviene no repetir:** el archivo
mostraba 8 pedidos, faltaban 7 escritos sólo en mensajes, y **se cayeron 5 al
validarlos contra su código**. Cinco de doce llevaban entre uno y cuatro días
siendo falsos.

**Y AHORA HAY CHEQUEO PARA ESO.** Cada pedido declara contra qué commit suyo se
midió. `para-backend` **falla** si alguien escribe uno sin decirlo —error de
autoría— y **avisa sin fallar** si envejeció, porque eso se vence cuando ellos
trabajan y un chequeo que se pone rojo cada vez que empujan es uno que alguien
apaga.

**LA PREGUNTA QUE MÁS VALIÓ, Y NO LA HIZO NINGUNA HERRAMIENTA: «¿validaste contra
el repositorio?».** Atajó tres de los cinco. Las otras dos las atajó
`backend-drift` y una mutación que **sobrevivió**.

**Lo que sigue mañana, por si sirve el orden:**

1. **Nada del front está bloqueado por nosotros.** Las 15 tareas abiertas esperan
   backend o datos, cada una con su candado medido el 28.
2. **El responsive quedó diferido por decisión humana** · el `.pen` dibuja **tres
   navbars** y pintamos uno · `docs/AUDITORIA-2026-09-28-pen-vs-responsive.md`.
3. **`B1.26` sigue ⬜** —«decidir cómo escala el registro **antes del segundo
   tenant**»— y es lo que más encarece dar de alta un cliente nuevo. El criterio
   ya lo eligió de hecho —opción A— pero **su propio criterio pide que B quede con
   fecha, y la fecha no la pone el front**.
4. **Tres decisiones de las pantallas de alta** esperan a producto y diseño ·
   `docs/PROPUESTA-2026-09-28-pantallas-de-alta.md`. Una ya se resolvió sola: el
   `.pen` dibujó `B7 · Guardar como plantilla` el mismo 28.

**DOS COSAS DEL ENTORNO LOCAL QUE CAMBIARON HOY:**

- **La llave del `.env` del backend es la que descifra la base**, no la que
  `dev/postgres/README.md` documentaba — ese valor ya no sirve, se lee como
  base64. El síntoma engaña: el login anda, `/config/*` anda, y **lo que se cae es
  `/admin/*`**. Y el puerto es `APP_PORT`, no `PORT`.
- **«Marca» ya NO sirve como dashboard sin componer**: se publicó ahí para cerrar
  B4.2. Cómo recuperarlo está en ese mismo README.

### ⇩ el 2026-09-28 (mañana) · el gráfico ya viaja, y un aviso que no bajó al cable

**`chart` llegó y la cadena está cerrada.** Los cuatro gráficos de esta semana
—`control`, `interval`, `stackarea` y la caída a `UnknownPlotState`— tenían cuerpo
y repertorio y no tenían por dónde llegarles el id. Ahora sale del layout en los
dos cables, lo adapta `adapt.ts` y **hay una prueba que lo sigue por los cuatro
saltos** · `tests/surfaces/console/graficoViaja.test.tsx`.

**Esa prueba es la que faltaba, no una más.** Las nueve que había rinden el cuerpo
directo —`render(<SeriesBody grafico="stackarea" />)`—, así que verificaban el
cuerpo y dejaban sin cubrir lo único que podía romperse: que el id **llegue**. El
camino tiene un spread condicional en cada salto y una prop mal nombrada compila.
Tres mutaciones fieles, tres muertas.

**Y una de las tres mutaciones murió primero por la razón equivocada** —`CONOCIDOS`
no existía, así que fue un `ReferenceError` y no el filtrado que quería probar—.
Se rehízo con una lista blanca de verdad y entonces falló **exactamente una** de
las tres pruebas, la que predecía. Es la misma lección de siempre con una cara
nueva: una mutación que no reproduce el defecto real miente en las dos
direcciones.

**UN CAMBIO ANUNCIADO NO ESTÁ TRANSCRIPTO HASTA QUE ESTÁ EN EL CABLE**, y es el
hallazgo que vale para adelante. `request_from` decía `"administrator"` y el
servicio manda `"admin"`. **No se escribió de memoria**: ellos lo cambiaron y nos
lo avisaron por escrito el 2026-09-25, con el ejemplo de respuesta al lado. El
aviso se archivó en prosa y nunca bajó al yaml, que es de donde sale el tipo.

La regla «nada se escribe de memoria» no cubre esto, porque nadie adivinó. Lo
encontró **`backend-drift` releyendo la ruta**, que es el único que podía: la
prueba del adaptador suministra el literal y lo afirma, así que verifica el
paso-a-través y nunca el valor.

**Los estados pasaron de cuatro a cinco.** `FORBIDDEN` dejó de ser inalcanzable
—el usuario `planner` existe y oculta tres métricas—, y su payload es
`{status, request_from}` **y nada más**: sin `reason` ni `unlocks_with`, que es la
gramática de §8 que los otros cinco traen. Y **`ERROR` cambió de razón**: el
builder ahora rechaza un `gauge` sin `maximum` antes de guardar, así que el
disparador que el criterio declara ya no existe. Preguntado con qué se prueba.

**Lo que sigue es esperar**: el mensaje está en
`docs/MENSAJE-2026-09-28-backend-lo-que-piden.md`, con los tres archivos que nos
piden, el sí a `roles.tab_keys`, y tres pedidos chicos. `backend-drift` ✓ las nueve
contra `f70cec2`.

**Y el entorno local cambió de llave.** `dev/postgres/README.md` documentaba una
`DATA_ENCRYPTION_KEY` que este binario rechaza —se lee como base64—. **La que
descifra la base de acá vive en el `.env` del repositorio del backend**, y eso
importa: las credenciales de Snowflake del tenant son las reales, las del chat del
24. Poner otra no es un inconveniente, es perderlas. El síntoma engaña — el login
anda, `/config/*` anda, y lo que se cae es `/admin/*`.

### ⇩ el 2026-09-25 · el backend contestó todo el mismo día

**Lo que costó descubrir está en las bitácoras**: `docs/BITACORA-2026-09-25.md`
—el día que nuestra propia transcripción nos hizo acusar al backend—,
`docs/BITACORA-2026-09-24-tarde.md` —cuando el dato se volvió real y contradijo
cuatro cierres—, su mañana en `docs/BITACORA-2026-09-24.md`, y antes
`docs/BITACORA-2026-09-22.md` y `docs/BITACORA-2026-09-21.md`. Esto es dónde
retomar.

**EL CONTEO NO SE ESCRIBE ACÁ**: sale de `docs/ESTADO.md`, que se genera. Hoy dice
**0 del front tomables** — no porque no haya trabajo, sino porque todo lo
pendiente espera algo, y cada candado tiene su razón escrita.

**LAS CINCO PANTALLAS DE §7.3 ESTÁN CONSTRUIDAS.** A5 · Salud de feeds (F4.24) y
A3 · Usuarios (F4.3) se construyeron el 2026-09-25, el mismo día que llegaron sus
rutas. `PENDIENTES` de `Admin.tsx` quedó vacío por primera vez.

**Y el backend contestó tres pedidos en el día**, con código:

| Commit | Qué trajo |
|---|---|
| `6e595e3` | `presentation` en los KPI escalares y `DEGRADED` para filas nunca materializadas |
| `1e080ee` | **Salud de feeds por fuente, usuarios por tenant y B4.8** — y tomaron `/roles/composition`, la ruta que propusimos |
| `75b8ecc` | `series_with_band` estricta: `level` por valor y `lo`/`hi` obligatorios |

Con eso `presentation` quedó **verificada de punta a punta** —la IP se habilitó y
los seis KPI traen su medidor y sus comparativos— y `distribucion` y
`serieConBanda` se adaptaron y se pueden mirar en `dev:mock`.

**EL CONSOLIDADO YA SE MANDÓ** · 2026-09-25, junto con `docs/PARA-BACKEND.md`:
`docs/MENSAJE-2026-09-25-backend-estado-de-pedidos.md`. Dice todo lo que
esperamos ordenado por lo que destraba, y admite lo nuestro —que el cable
envejeció ocho días sin que lo leyéramos—. **Lo que sigue es esperar respuesta**,
no volver a pedirlo.

## LO QUE FRENA HOY, y es poco

**⚠️ LAS DOS PRIMERAS FILAS DE ESTA TABLA VENCIERON, remedido el 2026-09-30** ·
`docs/AUDITORIA-2026-09-30-pantallas-faltantes.md`. Se dejan tachadas porque el
modo de falla —una razón escrita cuando era cierta que envejece sin aviso— es más
útil visible que borrado.

| | Qué falta | De quién |
|---|---|---|
| ~~**A1 · las cinco columnas**~~ | ~~`GET /admin/tenants` devuelve `id` y `name`~~ · **LAS TOMARON** en `6e521cc`: devuelve **trece** campos, con `status` y `vertical` declarados «reservados … siempre nil en v1» | Nadie · es nuestra |
| ~~**A3 · alcance de plataforma**~~ | ~~`/admin/users` da 404~~ · **contesta 200** desde `6e521cc`, con `total`, `tenants` y `tenant_name` por usuario | Nadie · es nuestra |
| ~~**F3.15 · el chat presente**~~ | **NO FRENA NADA · LA TAREA ESTÁ ✅** desde el 2026-09-26, verificada contra el servicio corriendo. Esta fila quedó de cuando el candado estaba vigente y **sobrevivió tres días a la tarea que la venció**: el 28 se la volvió a leer como pendiente. Lo único sin mirar son sus dos composiciones responsive | Nadie |
| **F4.17–F4.19** | `Valor` no declara `matriz`, `grafo`, `flujo` ni las otras dos · **y B5.3 pide que el dato exista**, que no existe | Las dos condiciones, verificadas el 2026-09-25 |
| **Seis filas de `SEMANTIC_DIRECTION`** | Traen el código en vez del texto | Datos |

**Y tres decisiones esperando a diseño**, todas con propuesta escrita:
`docs/PROPUESTA-2026-09-25-navegacion-entre-superficies.md` —el `.pen` no dibuja
navegación entre superficies en ninguna de sus quince pantallas—,
`docs/PROPUESTA-2026-09-25-degradado.md` y las del `.pen` en
`docs/PROPUESTA-2026-09-22-divergencias-con-el-pen.md`.

## LA LECCIÓN DEL 2026-09-25, QUE VALE MÁS QUE LO CONSTRUIDO

**Le mandamos un mensaje equivocado al backend.** Dijimos que no emitían dos
formas de valor y las emitían desde hacía cuatro días. El error fue de medición:

```
grep -n "case \"" transform.go     # ← sólo ve los casos con literal
```

Su `switch` tiene quince casos y **siete usan constantes** —`case
ShapeDistribution:`—, que ese patrón no ve. Y hubo una señal que se leyó al
revés: el mismo grep mostró `ErrUnknownShape` diecisiete líneas después del
último `case`, y ese hueco no se preguntó.

**Peor: la corroboración era falsa.** Se citó nuestro propio cable —«las nueve
que `TransformValue` sabe transformar»— como si confirmara la medición. Era una
transcripción NUESTRA, anterior, hecha con la misma lectura vieja. **Una
transcripción que coincide con una medición no es una segunda fuente: es la misma
fuente dos veces.**

Y el supuesto viejo estaba en **cuatro** lugares —el adaptador de valores, su
prueba, el plan y `MATERIALIZABLES`—, escritos cuando era cierto. Los tres
primeros se arreglaron leyéndolos; **el cuarto lo encontró abrir el modo mock**,
porque las pruebas afirmaban el rechazo con esa misma razón escrita.

**De ahí salieron dos arreglos que valen para adelante:**

- **`backend-drift` es por ruta**, no binario. Llevaba **ocho días en rojo** y
  había dejado de leerse: no sabía decir «reverificado en parte», así que la
  única forma de ponerlo en verde era mentir. Ahora dice «8 de 9 rutas sin
  reverificar», las lista, y **el número baja de a una**.
- **`MATERIALIZABLES` pasó a `DIBUJABLES`**, porque el nombre era el problema:
  seguía justificando una lista que ya no describía. Con el nombre correcto se
  lee sola — una forma se dibuja cuando el backend la emite **y** el contrato
  declara su esquema **y** hay cuerpo.

## Y UNA COSA QUE SE REPITIÓ TRES VECES HOY

**La mutación encontró que ninguna prueba tocaba el adaptador**, en A5 y en A3.
Las pruebas de pantalla construyen el tipo a mano, así que la frontera queda sin
cubrir — y ahí vive siempre la misma distinción: `null` es «nunca» y `0` es
«recién». Si se construye otra pantalla con su adaptador, la prueba del
adaptador va de entrada.

**Cuatro decisiones humanas del 2026-09-22, ya ejecutadas**: el contexto del chat
pasa a ser de pestaña —cierra §5 y reemplaza la del 17—, el logotipo a color va
**donde el `.pen` lo manda** y no en el chrome, los radios y el velo son los que
la escala ya tiene, y el punto de miles del `.pen` es un descuido que diseño
retipea. Las abiertas están juntas en
`docs/PROPUESTA-2026-09-22-divergencias-con-el-pen.md`.

**Antes de medir al backend, mirá qué binario está corriendo.** El de `:4010` es
el fork, y sus campos se ven como avance de ellos. La medición sólo cuenta
contra upstream limpio — el corte está en `docs/ESTADO-backend-2026-09-22.md`.

**EL CHAT FUNCIONA · 2026-09-24.** Contra Cortex de verdad, desde la consola:
el agente `SYNAPSE_UA` contesta, el markdown se pinta, el riel guarda el hilo y
la respuesta cita el panel de origen. Datos habilitó la IP y registró la clave;
backend corrigió el host en `61d16da` —con validación, mejor que el parche que
habíamos probado— y de paso el ping real y el cuerpo de los errores de Cortex.

**Y al abrirlo apareció que el chat NUNCA había autenticado.** `askSynapse` usa
`fetch` crudo —lo único que deja leer el cuerpo como stream— y al escribirlo
aparte de `client.ts` se copiaron las dos cabeceras del SSE y **no la
`Authorization`**. El servicio contestaba **401 en 170 µs** —el middleware, no
Snowflake— y el mensaje lo atribuía al agente. **MSW no podía verlo**: sus
handlers no exigen el token, así que responden igual con credencial y sin ella.
Es la familia de F1.38 con otra cara, y **lo encontró abrir la aplicación**, no
la puerta.

**Lo que el chat todavía NO hace es dibujar la cifra.** Ver §7 de
`docs/PROPUESTA-2026-09-22-divergencias-con-el-pen.md`: el agente contesta con la
forma que la pregunta necesita —`tabular`, `raw`— y F3.6 dibuja con el cuerpo del
panel de origen, que casi nunca la acepta. La rama de excepción resultó ser el
caso común.

**LO QUE FRENABA EL CHAT YA NO SON LAS MIGRACIONES · corregido el 2026-09-22.**
Hasta acá decía que lo único que frenaba era B3.11. **Venció**: la base local de
`dev/postgres` las corre con `DB_AUTO_MIGRATE=true`, y con las tablas creadas
`POST /config/chat` deja de dar 500 y devuelve **409 · «no hay agente activo
disponible para este tenant y rol»**.

**Y eso también venció · el 2026-09-24 el chat contestó contra Cortex de
verdad.** Decía que frenaba un agente con credenciales de Snowflake y que las
once tareas de Fase 3 seguían verificadas **sólo contra mocks**. Datos habilitó
la IP y registró la clave, backend corrigió el host en `61d16da`, y el agente
`SYNAPSE_UA` contesta desde la consola.

**Lo que apareció al abrirlo fue nuestro**: el chat **nunca había autenticado**.
`askSynapse` usa `fetch` crudo —lo único que deja leer el cuerpo como stream— y
al escribirlo aparte de `client.ts` se copiaron las dos cabeceras del SSE y no la
`Authorization`. **MSW no podía verlo**: sus handlers no exigen el token.

B3.11 **sigue abierta igual**: su criterio pide las nueve columnas en la base
**compartida**, y esa no responde desde acá.

**Y una trampa que casi nos cuesta caro · 2026-09-22.** Medir el backend con el
**fork corriendo** hace que nuestro propio código se vea como avance de ellos:
`measurement_window`, `open_period`, `user_count`, `last_published_at`,
`PublishedBy` y la ruta `/diff` parecían ser B1.17, B1.25, B1.27, B4.1 y B4.2
llegando, y **las seis las escribimos nosotros** en `2fafe82`. La medición sólo
cuenta contra **upstream limpio**, en un worktree aparte. El corte con la tabla
completa está en `docs/ESTADO-backend-2026-09-22.md`.

**Los pedidos vigentes son dos, y van a equipos distintos** · corregido el
2026-09-22 · **el agente de Cortex lo maneja DATOS, no backend**:
`docs/MENSAJE-2026-09-22-datos-agente-cortex.md` —el par de claves RSA para
`SYNAPSE_SERVICE_USER` y dos grants— y `docs/MENSAJE-2026-09-22-backend-roles-y-hallazgo.md`
—cargar el agente, la colisión de `/roles` y el hallazgo del `Tenant` embebido—. El del 21
quedó como registro: su tarea 1 sigue en pie sólo para la base compartida, y su
tarea 2 la cerró F3.6 con el tipo del panel.

**ANOTADO Y NO TOMADO · `168a761` · la Fase 5 del backend.** Llegó el 22 junto
con `55e8419` y **se decidió no trabajarlo hasta cerrar las fases previas**.
Trae nueve rutas nuevas y 62 archivos:

| Ruta | Qué abre |
|---|---|
| `POST /config/panels/{panelId}/drilldown` y `.../dimensions` | **C2 · el drill-down** · hoy F3.9, diferida por D3 |
| `/admin/tenants/{tenantId}/dashboards` · GET y POST, más `PUT /admin/dashboards/{id}` | **Multi-dashboard** · F5.1 espera justo esto |
| `GET /admin/tenants/{tenantId}/roles` y `PUT /admin/roles/{roleId}/dashboards` | Asignar dashboards por rol · B4.10 |
| `GET /admin/layouts/{layoutId}/publications` y `/admin/dashboards/{id}/publications` | **B6 · historial de versiones**, que el `.pen` dibuja y está sin construir |

**Ninguna se transcribió al cable todavía**, que es la regla: una ruta
transcrita que nadie llama envejece sin que nadie lo note.

**El servicio «real» lo levantamos nosotros** · el proxy de Vite apunta a
`localhost:4010`. Por eso esa clase de pregunta no se manda: se corre. Descubrirlo
convirtió cuatro preguntas al backend en dos tareas.

**Lo que se cerró el 2026-09-21** · dieciséis commits, y el detalle por tarea
está en el plan: el defecto del SSE (F3.12), F3.3, F3.7, F3.13, F3.14, F4.4,
F5.10, y los cuatro de forma que salieron de la auditoría del `.pen` —F5.14 a
F5.17—. **Los conteos salen de `docs/ESTADO.md`, que se genera.**

**Y el `.pen` volvió a cobrar.** `C3` y `A2` estaban dibujadas, se construyeron
cuatro tareas encima y no se abrió ninguna — con la corrección de septiembre ya
escrita. De ahí salió **`pen-pantallas`**, en la puerta: ninguna pantalla
dibujada puede quedar sin declarar quién la implementa o por qué todavía no. El
inventario de lo que quedó distinto está en
`docs/AUDITORIA-2026-09-21-pen-vs-chat-y-ficha.md`.

**La auditoría quedó cerrada el 2026-09-22** con F5.18 —`ROLES Y COMPOSICIÓN`
en A2, su §9—, salvo dos que no son ajustes sino propuestas de spec.

**Y las propuestas de spec abiertas ya no viven sueltas en comentarios.** Las
del `.pen` están juntas en `docs/PROPUESTA-2026-09-22-divergencias-con-el-pen.md`
—el radio y el velo de la hoja, los dos tamaños que la escala no emite, el
logotipo a color, el punto decimal, el contexto pestaña-contra-panel y las
fuentes del evento `auditoria`—, con un índice de dónde vive cada una de las
demás. **Las del contrato NO se copiaron ahí**: siguen en
`docs/B0.9-preguntas-abiertas.md`, que es su casa, y duplicarlas era el error
del 2026-09-14.

**Al leer el `.pen`, el frame antes que la nota.** Las notas cuentan el porqué;
los frames tienen los números y a veces lo que la nota no dice — el velo de la
hoja del chat y las tres superficies aparecieron así.

**El rebase se rehízo sobre `6e595e3` el 2026-09-25 y ESTÁ EMPUJADO**, en
`rebase-6e595e3` de `~/Documents/GitHub/synapse-api-go-fork` —`rebase-a643cfe` y
`rebase-prueba` quedan intactas—. Limpio y sin conflictos: `go build` ✓,
`go vet` ✓, y **+283 −13 en archivos de ellos**, idéntico al rebase anterior, que
es el número que dice que no se coló nada.

**`go test ./...` falla UNA prueba, y no es una regresión**:
`TestPreviewConMetricasOcultasDevuelveMenosPaneles`, por la compuerta de
`dd_config_service.go:415`. Se comprobó que sigue siendo esa línea — la lección
de los dos rebases previos es que **lo que rompe no es lo que conflictúa**, así
que después de un rebase limpio se corre `vet` y la suite entera igual.

**Y el fork se achicó solo, que era el objetivo.** Upstream absorbió dos de las
cinco partes del segundo commit: B4.2 —`168a761` trae auditoría de publicaciones
con acción, actor y rol, **y su propio `diff.go`**— y B4.4. Ese commit **se
reescribió** el 2026-09-24 con las tres que quedan —B1.25, B1.27 y B4.1— y son
dos commits sobre `a643cfe`:

| | |
|---|---|
| Churn total | **1400 inserciones, 13 borrados** |
| En archivos de ELLOS | **+283, −13** · los 13 son los cambios de firma que B4.1 obliga |
| `go build` y `go vet` | limpios |
| `go test` | **una** falla, y es la colisión de diseño de abajo |

**`ListForAdmin` va en `TenantRepository` y no en un repo nuevo**, para no
tocarles la firma del constructor. El costo es que la interfaz se propaga a
cuatro de sus mocks: se les agregó el método devolviendo vacío y nada más.

**Y `gofmt -w` sobre una carpeta suya volvió a morder** —tercera vez—: reformateó
`access_request_mailer_test.go`, 7 líneas que nadie había tocado. Se revirtió. La
regla sigue siendo **no formatear archivos de ellos**, y el modo de falla es
correr el formateador sobre un directorio en vez de sobre los archivos propios.

**La colisión de `/roles` se resolvió como propusimos**: nuestro listado se corrió
a `GET /admin/tenants/{tenantId}/roles/composition` y el suyo no se tocó.

**Y la «segunda colisión» que esta nota anunciaba NO EXISTE** · corregido el
2026-09-28. Decía que `168a761` había agregado en `resolveLayout` una compuerta
—`!isAdminRoleName(role.Name)`— que rompía el preview por rol, porque el preview
pasa el rol SIMULADO.

**Su código dice `sel.CallerRole`**, el rol de quien PREGUNTA —
`dd_config_service.go:498`—, que es exactamente la distinción que la nota decía
que faltaba. Y se midió el caso: previsualizar un **borrador** con lente
`planner` contesta **200** con `status: draft`.

**Cómo llegó acá, que es lo que importa:** se escribió leyendo un diff de rebase,
quedó tres días, y el 28 casi se le manda al backend como pedido **sin volver a
abrir su código**. Es la falla del 2026-09-25 otra vez — **citar una
transcripción nuestra como si fuera una medición**. La atajó una sola pregunta:
«¿validaste contra el repositorio?».

**El rebase viejo sigue en `rebase-prueba`**, sobre `82da946`. Son dos hunks de
adyacencia pura más un rompimiento que el conflicto no muestra: su commit agregó
`FindByID` a `ports.DDPanelRepository` y nuestro mock no lo implementaba —
**`go build` pasaba; lo encontró `go vet`**. La receta está en
`docs/PLAN-INTEGRACION-2026-09-17.md`.

**`backend-drift` está VERDE desde el 2026-09-25**, por primera vez en ocho
días y sin mentir: **las nueve rutas leídas contra `75b8ecc`**, una por una.

Antes salía ✗ «a propósito» porque miraba una sola línea `commit` y no sabía
decir «reverificado en parte», así que la única forma de ponerlo en verde era
mover la línea y afirmar de más. **Ahora la marca es por ruta**
—`x-verificado-en`— y el número baja de a una.

**Reverificarlas encontró cuatro cosas** que llevaban entre cuatro y ocho días
sin transcribirse: `dashboards`, `active_dashboard_id` y `active_layout_id` en
`/config/me`; `preferred_dashboard_id` en las preferencias; `tab_context` en el
chat; y `tab_id` en el riel de hilos. **Dos candados vencieron con eso** —F5.1 y
F3.15— y quedan anotados sin tomar.

---

**Desde el 2026-09-22 la base es LOCAL, en Docker.** La RDS compartida dejó de
responder desde acá y el equipo de backend recomendó el cambio. La receta entera
está en `dev/postgres/README.md`; en corto son cuatro pasos y **no hace falta
bajar ningún dump**: con `DB_AUTO_MIGRATE=true` el binario crea el esquema, corre
las migraciones y siembra los doce paneles.

**Y ahí `DB_AUTO_MIGRATE=true` deja de estar prohibido.** La regla decía «nunca»
y su razón era la RDS compartida —correr migraciones ahí es un cambio de esquema
en producción—. **En un contenedor descartable esa razón no existe**, y es lo que
destrabó un mes de trabajo sin verificar. Contra la RDS la prohibición sigue en
pie; lo que cambió es contra qué base se corre.

**La consola se verificó contra el servicio el 2026-09-14** —doce paneles, cero
en `ERROR`— y de nuevo el 22 contra el local, con `npm run humo` pasando las
cinco rutas de consola y las de admin campo por campo.

**Y DESDE LA TARDE DEL 2026-09-24 EL DATO ES DEL NEGOCIO.** Hasta esa mañana los
doce paneles pintaban **la maqueta del `.pen` sembrada en Postgres** —cero
corridas de materialización, `0 de 72` filas con `last_success_at`, las doce
claves de la semilla y no las diez de la vista— y llevaba diez días sin decirse.
Con el host corregido en `61d16da`, `sync-catalog` corrió —`created=6 updated=4
catalog_version=2`— y detrás los doce períodos, todos `available=16 blocked=2
errors=0`.

**Lo que enseñó, y es lo que conviene no perder:** «verificado contra el servicio
real» y «verificado con datos reales» son dos afirmaciones distintas, **y la
primera se dice sola**. En una tarde el camino real contradijo **cuatro** cosas
dadas por cerradas —`semantic_direction`, `presentation`, las claves del catálogo
y la cabecera del panel—, y dos de esos cierres llevaban la misma fecha: el
2026-09-14, el día en que apareció el backend y todo se verificó contra lo que
ese backend traía puesto.

**De ahí sale una regla de cierre:** una tarea cerrada dice **contra qué** se
cerró. «CERRADA contra el servicio real» se lee como definitivo y era una foto de
la semilla.

**Lo que el dato real todavía no trae** está pedido en
`docs/MENSAJE-2026-09-24-materializador.md`: el materializador no emite
`presentation` **y al correr pisa la que traía la semilla**, así que los seis
paneles `kpi` quedaron como una cifra sola; y las dos filas que Snowflake no
tiene —`executive_summary` y `decisions`— siguen sirviéndose `AVAILABLE` con el
valor viejo, así que el resumen dice «4.28M» en los doce meses mientras las
cifras de al lado cambian todas.

**Es UN servicio, no dos.** `/auth/*`, `/config/*` y `/admin/*` cuelgan del mismo
`/api/v1` del mismo binario, y el proxy de Vite manda `/api/v1` entero a `:4010`.

**El backend no implementó `contracts/synapse-api.yaml`, y la diferencia la
absorbe `src/api/adapt.ts`.** El contrato sigue siendo la forma interna: lleva
`ventana`, `base`, `grano` y `direccionSemantica`, que son los campos sobre los
que se sostienen «ningún número desnudo» y «toda métrica declara su BASE».
`render/` y `catalog/` no cambiaron ni una línea.

**La regla del adaptador: renombra y reformatea; no calcula, no inventa una cifra
y no escribe copy de producto.** Donde el cable no trae el campo, el campo queda
ausente y hay **una prueba que lo atestigua** en vez de una aserción borrada —
una prueba borrada no avisa cuando el campo aparece.

### Hecho

**F1.32–F1.37 y F1.40.** El cable transcripto (`contracts/synapse-console-wire.yaml`,
con `console-drift` en la puerta), el adaptador entero, las rutas y el envelope de
error, una sola base de API, y la presentación llegando al cuerpo.

**El conteo de tareas, pruebas y chequeos no se escribe acá**: sale de
`docs/ESTADO.md`, que se genera. Un número citado en prosa se vence sin que nadie
lo note — lo encontró la auditoría del 2026-09-14 con «once chequeos» cuando ya
eran quince.

**F1.39 está hecha de hecho aunque figure pendiente**: el humo contra el servicio
real se corrió y encontró **una sola diferencia** con el yaml —
`semantic_direction` es texto ya redactado (`HIGHER = BETTER`) y no un código—,
ya corregida. Falta escribir su cierre.

### Lo que sigue

**La Fase 4 está en 13 de 23**, cerrada el 2026-09-15 hasta donde el cable y el
diseño alcanzan. Las cuentas exactas salen de `docs/ESTADO.md`, que se genera —
no se escriben acá, que es como se vencen sin que nadie lo note.

**Lo que queda y qué lo frena, que no es lo mismo en cada una:**

| | Espera |
|---|---|
| **F4.9 · canvas** | Una **decisión de diseño**. Hay propuesta escrita: `docs/PROPUESTA-CANVAS-2026-09-15.md` |
| F4.4 · agente Snowflake | B3.9 · existe `POST /admin/agents` y nada más. Lo que falta no es el CRUD sino **el estado del acceso**: vigente, cuándo se verificó, qué hacer si no |
| F4.17–F4.21 | Formas que el backend no materializa, y `/config/plots` |

**F4.3 y F4.12 están construidas y en ⚠️**, contra el cable del fork y con MSW.
Lo que les falta para ✅ es distinto en cada una: F4.3 no tiene la lista de
usuarios de A3 —**ninguna ruta lista usuarios**, solo existe `POST /admin/users`—
y F4.12 no trae cifras, que es una decisión de B4.9 con su razón escrita, no un
olvido.

**Siete tareas de backend están escritas en un fork, y las siete en ⚠️.** El
código vive en `gerardoriarte-bt/synapse-api-go`, rama `feature/roles-y-preview`:

| Commit | Qué |
|---|---|
| `d326ebf` | B4.8 · CRUD de roles · y B4.9 · preview por rol |
| `6f10b8e` | B1.25, B1.27, B4.1, B4.2 y B4.4 |

**El commit cambió de hash el 2026-09-16 · era `b13fccd`.** Se reescribió para
sacarle 44 líneas de reindentación: `gofmt` alinea bloques de campos
**contiguos**, así que un comentario metido en medio de un struct parte el bloque
y realinea líneas que nadie tocó. Los campos nuevos ahora van al final del
struct, con su comentario, formando su propio grupo. **De 63 borrados a 19**, y
los 19 que quedan son cambios de firma que se propagan a los mocks de ellos.

**Y se aprendió algo que vale para la próxima:** su repositorio **no está
`gofmt`-limpio** —hay varios archivos que `go fmt ./...` cambiaría hoy—, así que
correr el formateador sobre archivos suyos mete ruido ajeno al cambio. Es la
segunda vez que pasa: la primera se revirtieron tres archivos enteros. **La regla
es no formatear archivos de ellos**, aunque el editor lo ofrezca.

**Quedan en ⚠️ y no en ✅** porque la regla de este repositorio es que una `B*`
solo pasa a ✅ **verificada contra el servicio corriendo**, y el fork no está
desplegado.

**La segunda tanda agrega cinco columnas, y las migraciones NO se corrieron.** Las
aplica `AutoMigrate` y **la base es la RDS compartida de producción**: escribir el
campo es código, correrlo es un cambio de esquema en producción y esa decisión no
es nuestra. Las cinco son aditivas y con default.

**No hay PR contra su repositorio ni lo va a haber**: decidido el 2026-09-15,
**el código vuelve DESDE nuestro repositorio** y ellos lo toman cuando quieran.

**Sí hay un PR, y vive en NUESTRO fork** · 2026-09-16 ·
<https://github.com/gerardoriarte-bt/synapse-api-go/pull/1>. Va de
`feature/roles-y-preview` contra nuestra copia de su rama, y **desde el
2026-09-25 las dos están al día**: la base avanzó por fast-forward a `6e595e3` y
la cabeza se reescribió con el rebase. El PR muestra **30 archivos, +1400 −13**,
que es exactamente lo medido local.

**Ese force-push es parte del mecanismo, no un accidente**: mantener la rama
rebasada es lo que la regla pide, y el costo es que un comentario anclado a un
commit viejo se desprende. Se hace con `--force-with-lease`, y la base se mueve
aparte porque **avanzarla no reescribe nada**.

**Existe para que lo lean y comenten, no para mergear**, y no escribe una línea
en `AntPack-dev/synapse-api-go`. Es la forma de darles una revisión cómoda sin
romper la regla. Eso nos obliga a mantener
la rama rebasada (`backend-drift` antes de tocarla), a commits que se expliquen
solos, y a **cero churn en su código**.

**Y paramos acá hasta que tomen lo que hay.** «Un fork que nunca vuelve es un
segundo backend»: con dos endpoints era una excepción, con siete es una
implementación paralela que alguien va a tener que reconciliar.

**Las cinco rutas del fork SÍ están en el cable**, marcadas `x-origen: fork` y
con el aviso de que el servicio desplegado devuelve 404. Es lo que deja construir
F4.3 y F4.12 contra MSW, igual que se construyó la consola entera.

**Lo que NO conviene tomar todavía:** F1.13b, F1.31 y F4.21 esperan campos o
rutas que siguen en `docs/PARA-BACKEND.md`.
### Lo que se ve mal y es del backend

La línea de BASE sale `Base · COMPLETED · MONTH ·` con el separador colgando
porque falta `ventana` (B1.25). Los períodos salen como ids crudos —`2026-09`—
porque no hay locale ni etiqueta. Y **lo de `presentacion` era nuestro
error**: la lee solo `KpiBody`, y los demás cuerpos sacan sus rótulos del propio
valor —`BarsBody` usa `i.etiqueta` de cada ítem—. «Ningún número desnudo» lo
cumple la estructura del dato. Corregido el 2026-09-15 · ver B1.13.

**El estado de B1.13–B1.19 está en `docs/ESTADO-B1.13-B1.19-2026-09-14.md`**,
verificado contra el servicio corriendo y con la tabla que mapea nuestra
numeración contra la de ellos, que **no coincide**.

### Del lado de datos

**Snowflake está hecho y el sync YA CORRIÓ** · 2026-09-24. El equipo de datos
entregó B1.22–B1.24 el 2026-09-15 —`docs/snowflake/synapse-catalogo-metricas.md`—:
la vista `SYNAPSE_METRIC_CATALOG` existe en `DB_BT_UA.BT_UA_MART_ANALYTICS`, con
sus textos de gobierno firmados, la vista de validación en cero filas y el grant
para `SYNAPSE_APP_ROLE`.

**`/config/catalog` devuelve las diez de Snowflake** —`revenue`, `spend`,
`platform_return`…— y ya no las doce de la semilla. Las dos que no están en la
vista son `executive_summary` y `decisions`, y **eso no es un hueco de datos**:
no son métricas sino interpretación del agente, y su fila se cura **sin
expresión** porque un panel se ancla a un `metricId` y `dd_panels.metric_id` es
`NOT NULL`. Está escrito en el SQL que datos corre.

**Lo único que queda del lado de datos son seis filas**: las que traen
`SEMANTIC_DIRECTION` como código —`HIGHER_IS_BETTER`— donde va el texto
redactado. Sale en pantalla con guiones bajos. La séptima regla de
`SYNAPSE_METRIC_CATALOG_ISSUES` las detecta sola, así que no depende de que
alguien mire la consola.

**`MEASUREMENT_WINDOW` existe en la vista con valor en las diez**, así que B1.25
ya no espera a Snowflake: espera dos líneas de Go. Y el nombre del campo JSON lo
acordamos nosotros — **que sea `measurement_window`**, igual que la columna: al
adaptador le da lo mismo y un tercer nombre es una traducción más que mantener.

**Nosotros no corremos nada en Snowflake.**

### Pendiente que no es código · diferido a propósito

**Rotar las credenciales de `docs/backdocs/environments.txt`** — contraseña de la
RDS de producción, `JWT_SECRET`, `DATA_ENCRYPTION_KEY` y llaves de AWS activas.
**Nunca llegaron al historial de git**, verificado con `git log -S`, y el archivo
está ignorado desde el 2026-09-14. Pero circularon por un archivo compartido.

**Decidido el 2026-09-15 (humano): se hace más adelante.** Queda escrito acá y no
en el plan porque no es una tarea del front — es operación. **Está diferido, no
olvidado**: si alguien lo vuelve a levantar, ya se decidió.

**Y se sumó una el 2026-09-28**: la contraseña de producción de
`gerardo.riarte@buentipo.com` se pegó en una conversación con el agente. **No se
usó** —para medir el servicio local alcanzan los dos usuarios sembrados, que
están documentados en `dev/postgres/README.md`— pero quedó en un historial.

**Conviene rotarla antes que las otras**, porque a diferencia de las de
`environments.txt` ésta es de una persona y da acceso a la consola. Y vale la
regla para adelante: **para medir cualquier cosa contra `:4010` no hace falta una
credencial real** — `dev@synapse.local` tiene rol `admin` en la base descartable.

**Para el contexto de cómo se llegó hasta acá**, las bitácoras cuentan lo que
costó descubrir y no está en el log: `docs/BITACORA-2026-09-02.md` la jornada que
cerró la Fase 1, `docs/BITACORA-2026-09-04.md` los dos días que dejaron el front
esperando al contrato, y **`docs/BITACORA-2026-09-14.md` los días en que apareció
el backend y resultó hablar otro idioma** — ahí están los aprendizajes de la
integración, incluido el que más sirve: **un mock que habla el idioma de tu capa
interna no prueba la frontera, la esconde.**
