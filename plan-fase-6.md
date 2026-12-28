# Plan de trabajo · Fase 6 · Las métricas de cada cliente y el reporte programado

**Abierta el 2026-11-03 por decisión humana.** Es la continuación de
`plan-de-trabajo.md` y vive aparte para que se lea sola: qué entra, qué se
decidió, en qué orden se hace y quién tiene cada pieza.

**Las reglas son las de `plan-de-trabajo.md`, sin excepción**: los estados
(✅ ⚠️ ⬜ 🕓 ➕ 🔒), que toda tarea lleve criterio de aceptación, que una tarea
`B*` sólo se cierra verificada contra el servicio corriendo, y que lo que se le
pide al backend viva en la tarea que lo espera. **`npm run plan` lee los dos
archivos**: estas tareas salen en `plan-tareas.csv`, en la página, en
`docs/ESTADO.md` y en `docs/PARA-BACKEND.md` igual que las demás.

**Se numera 6 y no 2 porque la Fase 2 ya existe** —materialización en el
backend, estados en pantalla en el front— y el número va dentro del
identificador. Hacia afuera se la puede llamar «Fase 2 del proyecto»; acá es
`B6.x` y `F6.x`. **Ojo con el documento del backend**:
`docs/dynamic-dashboard-backend.md` llama «Fase 6» a la prosa por agente, que
acá es B2.15. Son numeraciones distintas, como ya pasaba con la Fase 1.

## 1 · El objetivo

Dos frentes, independientes entre sí:

1. **Que las métricas que datos entregó se calculen**, para que Terpel muestre
   cifras y UA tenga las que le faltan. Del front no hay código: los cuerpos ya
   dibujan esas formas.
2. **Un reporte por correo, programado**, que contesta de tres a cinco
   preguntas de negocio. Lo programan el admin, para su cliente, y el
   superadmin, para cualquiera.

**La fase está terminada cuando:**

- La consola de Terpel en QA muestra sus métricas con cifra, y cada cifra se
  reproduce con una consulta sobre su vista.
- Las métricas nuevas de UA están igual, o la fase dice por escrito qué falta
  de datos para que lo estén.
- Un admin de un cliente crea un reporte, lee sus respuestas con datos reales,
  lo activa, y el correo llega a la hora del cliente, también a un externo.

## 2 · Qué entra y qué no

| Entra | No entra |
|---|---|
| La tanda A de Terpel, en `MetricRegistry` | Las vistas por métrica (opción B de B1.26) |
| Las métricas nuevas de UA, cuando datos las corrija | Slack como canal |
| El reporte: preguntas, destinatarios, hora, validación, envío, baja | Las alertas fuera de banda: necesitan la línea base con banda, §2.5 de `docs/PROPUESTA-2026-10-29-asistente-de-crecimiento.md` |
| Destinatarios externos, con advertencia al superadmin | Que cada usuario configure su propio brief desde el perfil, como dibuja `Propuesta · Crecimiento · 2` |
| El mapa de UX y el pedido de dibujo | |

## 3 · Las decisiones

**Las cinco se tomaron el 2026-11-03 (humano).** Se planteó cada una con una
propuesta del front; queda lo que se decidió y, donde la decisión cambió la
propuesta, qué cubre el riesgo.

| | Pregunta | Decisión | Qué cambia en el plan |
|---|---|---|---|
| **D6.1** | ¿Cómo se contesta una pregunta escrita por el admin? | **La contesta el generador de prosa, consultando Snowflake**, con respuestas cortas y concisas | La propuesta era contestar sólo con lo materializado, porque un agente que consulta por su cuenta puede contradecir al panel —el ROAS 7,28 contra 2,07 del 2026-10-19—. **Ese riesgo lo cubre D6.4**: nadie activa un reporte sin haber leído sus respuestas. Y cada respuesta declara de dónde salió su cifra |
| **D6.2** | ¿Cómo se calculan las métricas nuevas? | **En código, por ahora**: una entrada en `MetricRegistry` por clave. Es la opción A de B1.26 | B1.26 sigue como estaba. `docs/PROPUESTA-2026-10-29-metricas-como-vistas.md` queda sin presentar |
| **D6.3** | ¿A quién se le puede mandar? | **A usuarios del cliente y también a correos externos**, y un externo **genera una advertencia al superadmin** | B6.3 y B6.6. Dónde y cómo la ve el superadmin lo resuelve el mapa de UX (F6.5) |
| **D6.4** | ¿Qué pasa con una pregunta sin dato, como «¿qué hago?»? | Se declara en el correo, igual que un panel bloqueado, y no se rellena. **Además, las respuestas se validan en el front antes de activar el reporte** | B6.3 suma el estado de borrador y B6.4 la ruta que genera las respuestas sin enviar. F6.10 es la pantalla |
| **D6.5** | Las pantallas no están dibujadas | **Primero un plan de diseño que mapee la UX** de punta a punta; después el dibujo | F6.5 es ese mapa. F6.6, F6.7 y F6.10 esperan el dibujo |

**Las preguntas de producto, decididas el 2026-11-04 (humano)**: se aceptaron
las propuestas del mapa de UX (F6.5), con P6.1 y P6.5 cerradas en la misma
respuesta. **Sólo P6.3 sigue abierta**, y no frena nada.

| | Pregunta | Decisión | Frena |
|---|---|---|---|
| **P6.1** | ¿Cambiar destinatarios u hora devuelve el reporte a borrador? | **No, salvo agregar un externo**, que sí lo devuelve: cambia quién lee las cifras del cliente. Cambiar una pregunta lo devuelve siempre | B6.3 y F6.7 |
| **P6.2** | ¿Qué frecuencias se ofrecen? | **Semanal y mensual.** Diaria no, por ahora: multiplica los correos y las corridas contra Snowflake | B6.3 y F6.7 |
| **P6.3** | ¿Cuáles son las tres preguntas que se proponen al crear un reporte? | **Abierta.** Hasta que producto las defina, el editor arranca vacío | Nada |
| **P6.4** | ¿Dónde ve el superadmin la advertencia por un externo? | **En los dos lugares**: un correo en el momento y una lista en Clientes (A1) | B6.3 y F6.5 |
| **P6.5** | ¿Hay un tope de destinatarios por reporte? | **Sí, 20**, entre usuarios y externos | B6.3 y F6.7 |
| **P6.6** | ¿Un correo del dominio del cliente sin usuario cuenta como externo? | **Sí.** Externo es quien no tiene usuario en la plataforma, sea de la empresa que sea | B6.3 |
| **P6.7** | ¿Un externo ve enlaces a la consola? | **No**: le pedirían iniciar sesión con una cuenta que no tiene | B6.5 |

**Revisadas el 2026-11-18 (humano), al medir `49ebb26`**: donde el backend
construyó distinto, **se acepta lo construido** porque son ajustes menores.
Reemplazan a P6.1, P6.2 y P6.5, y suman dos. Medido en
`docs/AUDITORIA-2026-11-18-respuesta-reportes-por-correo.md`.

| | Decisión del 2026-11-18 | Reemplaza |
|---|---|---|
| **P6.1** | Sólo cambiar las preguntas o el rol vuelve a borrador. **Agregar un externo no** | La del 2026-11-04 |
| **P6.2** | **Diaria, semanal y mensual** | Semanal y mensual |
| **P6.5** | **Tope de 50** destinatarios | 20 |
| **P6.8** | **Cada envío le vuelve a preguntar al agente.** Lo que llega no es lo que se validó; lo atenúa que cada respuesta diga de dónde sale su cifra (B6.5) | Nueva |
| **P6.9** | **No se borra un reporte: pausar es la baja** | El «borrar» de B6.4 |

**Decididas el 2026-11-27 (humano), al darle forma al correo**, con el
reporte ya llegando por correo. El prototipo se miró en dos fondos antes de
decidir; la plantilla que sale de acá es `correo/reporte.html` (F6.11).

| | Decisión del 2026-11-27 | Reemplaza |
|---|---|---|
| **P6.10** | **El logo es el de la plataforma**: la palabra con su degradado, sin la bajada (`src/assets/images/wordmark-marca.png`). El que usa hoy el backend trae «BY … GROUP» con la parte del medio en blanco, que sobre fondo blanco desaparece | Nueva |
| **P6.11** | **Los títulos los pone quien configura el reporte**: el del correo es el nombre del reporte, y cada sección es la pregunta tal como se escribió. El correo no agrega rótulos propios —período, frecuencia, numeración— | Nueva |
| **P6.12** | **Quien recibe ve sólo las preguntas con respuesta.** Una pregunta sin dato o con la fuente vencida **no aparece en el correo: se le informa al admin que configuró el reporte**, no a quien lo lee | La mitad de D6.4 que decía «se declara en el correo», y la regla del `.pen` de decir en el correo que la fuente venció. **La validación antes de activar sigue**: ahí el admin sí ve la pregunta sin dato (F6.10) |
| **P6.13** | **Si ninguna pregunta tiene respuesta, el correo no sale**: se salta el envío y se alerta al admin | Nueva |
| **P6.14** | **La alerta al admin va por correo y dentro de la plataforma**: un correo a quien creó el reporte con qué preguntas quedaron fuera y por qué, y lo mismo en el historial de envíos del reporte | Nueva |
| **P6.15** | **El correo no pinta colores**: ni fondo ni color de texto, así que toma los del cliente de correo, claro u oscuro. La jerarquía sale del tamaño y el peso; lo secundario va atenuado, y las líneas son un gris semitransparente que se ve en los dos fondos | F6.8: los colores del producto en el correo dejan de hacer falta |

## 4 · Lo que ya existe

**Medido contra `db91b5d` el 2026-11-03** en `AntPack-dev/synapse-api-go`, rama
`feature/dynamic-dashboard-backend`:

- **Correo:** `internal/adapters/ses/` y `internal/adapters/email/`, con un
  renderizador y plantillas. Las que hay son de solicitud de acceso y de cambio
  de contraseña.
- **Programador:** la materialización corre sola, a la hora de
  `DD_MATERIALIZE_AT`. Es una variable de entorno: una hora para el proceso, no
  una por reporte. **Programar por reporte es trabajo nuevo.**
- **Redacción:** el generador de prosa ya escribe el resumen del período, detrás
  de `DD_MATERIALIZE_PROSE_ENABLED` · B2.15.
- **Terpel:** ninguna de las claves que nombra la entrega (`atl_*`, `media_*`)
  está en `internal/core/dashboard/snowflake/queries.go`.

**Medido en Snowflake el 2026-11-03**, con el rol de Synapse: las vistas de ATL
de Terpel responden con 85 y 259 filas, y `PERIODO` viene nulo en las 85. De UA,
lo medido está en `docs/MENSAJE-2026-11-03-datos-entrega-de-ua-medida.md`,
enviado a datos ese día.

## 5 · El orden

```
MÉTRICAS
  Terpel   F6.1 pedido ──▶ B6.1 registro ──▶ F6.3 verificar en QA
  UA       datos corrige ──▶ F6.2 pedido ──▶ B6.2 registro ──▶ F6.3

REPORTE
  diseño   F6.5 mapa de UX ──▶ dibujo en el .pen ──┐
  backend  B6.3 objeto ──▶ B6.4 rutas ──▶ F6.4 cable ──┴─▶ F6.6 lista · F6.7 editor · F6.10 validar
           B6.5 respuestas ──▶ B6.6 envío ──▶ F6.9 mirar un correo real
  correo   F6.11 plantilla ──▶ B6.7 el correo y la alerta al admin ──▶ F6.12 la alerta en la plataforma
```

**Las dos columnas avanzan en paralelo.** F6.8 se cerró sin hacerse por
P6.15. El resto espera algo con nombre.

**Los hitos**, en el orden en que se espera verlos:

| | Hito | Se cumple con |
|---|---|---|
| **H1** | Terpel muestra cifras en QA | B6.1 desplegada y F6.3 |
| **H2** | La UX del reporte está mapeada y dibujada | F6.5 y el dibujo |
| **H3** | Las rutas del reporte están en QA | B6.3, B6.4 y F6.4 |
| **H4** | El primer reporte validado y activo llega por correo | F6.10, B6.6 y F6.9 |
| **H5** | UA tiene sus métricas nuevas | Datos, B6.2 y F6.3 |

## 6 · Quién tiene qué

| Equipo | Qué |
|---|---|
| **Front** | Los dos pedidos al backend, el mapa de UX, el cable, las tres pantallas, la plantilla del correo y la verificación en QA |
| **Backend** | El registro de las métricas, el reporte como objeto, sus rutas, las respuestas, el programador y el envío |
| **Datos** | Corregir la entrega de UA, y el período de ATL de Terpel |
| **Diseño** | Dibujar las pantallas a partir del mapa de UX |
| **Producto** | P6.3: las tres preguntas que se proponen |

## 7 · Los pedidos al backend desde el 2026-11-24

**Medido el 2026-12-03** contra la cabeza de `feature/dynamic-dashboard-backend`,
que seguía en `d1922808`, y contra cada `RESPUESTA-*`. **Remedido el
2026-12-10**: la cabeza es `d19eb06`, con `955c5f3`, que contesta los tres
mensajes del 30 y el 1 (`docs/AUDITORIA-2026-12-10-respuesta-955c5f3.md`), y QA
sigue sirviendo el front del 2026-11-26. **QA no se mide desde el 2026-11-27**: lo que está en código y
no se vio en QA dice «sin medir en QA». Todos los mensajes los mandó el
humano.

| Mensaje | Qué pide | Estado |
|---|---|---|
| `MENSAJE-2026-11-24-backend-1d3013d-no-esta-en-qa.md` | Publicar el commit citado | ✅ Publicado como `db48310` (`RESPUESTA-2026-11-24-backend-1d3013d-publicado.md`) |
| `MENSAJE-2026-11-24-backend-qa-desplegado.md` | Correr las migraciones en QA | ✅ QA migrado, medido el 2026-11-25 |
| `MENSAJE-2026-11-24-backend-umbrales-en-kpi-y-gauge.md` | `thresholds` en `kpi` y `gauge` | ✅ En `/config/blocks` de QA, 2026-11-25 |
| `MENSAJE-2026-11-24-backend-consultas-de-rentabilidad-ua.md` | 16 consultas de rentabilidad y el hueco de los avisos por externos | ✅ Las 16 con cifra en QA, 2026-11-25 |
| `MENSAJE-2026-11-25-backend-qa-con-db48310.md` | §1 `DD_REPORTS_ENABLED`, §2 el mes de las fuentes, §3 desplegar el front | ✅ §2 en `79d2e68`; §3 el bundle del 2026-11-26; §1 encendida según `RESPUESTA-2026-11-27-backend-plantilla-del-correo.md`. **Nuestro**: reactivar el reporte de prueba, pausado desde el 2026-11-25 (escritura en QA, la autoriza el humano) |
| `MENSAJE-2026-11-25-backend-pauta-atribuida-ua.md` | Las 8 de pauta atribuida | ✅ `79d2e68`, en QA con `6543547` |
| `MENSAJE-2026-11-25-backend-79d2e68-y-gasto.md` | Publicar `79d2e68`; `spend` y `roas_paid` desde las columnas de datos | ✅ `6543547`, en QA y cuadrado con Snowflake el 2026-11-27 |
| `MENSAJE-2026-11-27-backend-meta-de-inversion.md` | Sacar la meta de `spend` en otra base | ⚠️ En código (`ccef94f`), **sin medir en QA** |
| `MENSAJE-2026-11-27-backend-plantilla-del-correo.md` | El correo con la plantilla y la alerta al admin (B6.7) | ⚠️ En código (`ccef94f`) salvo el logo; **sin medir en QA** |
| `MENSAJE-2026-11-30-backend-logo-del-correo.md` | El logo (`#ZgotmplZ`), una prueba vieja, el mes del enlace y el pie (B6.7) | ⚠️ En código (`955c5f3`), corrido con su código el 2026-12-10; **sin medir en QA**. El mes del enlace falla si el agente filtra con límite exclusivo: se mira en QA antes de pedirlo (`RESPUESTA-2026-11-30-backend-logo-del-correo.md`) |
| `MENSAJE-2026-11-30-backend-catalogo-ua-mx-v4.3.md` | §1 reponer la meta de «Inversión»; §2 nueve claves con el dato listo (B6.2) | §1 **retirado** el 2026-12-01; §2 ⚠️ en código (`955c5f3`), **sin medir en QA** (`RESPUESTA-2026-11-30-backend-catalogo-ua-mx-v4.3.md`) |
| `MENSAJE-2026-12-01-backend-esperar-la-meta-de-inversion.md` | No reponer la meta todavía; aviso del rebote de pauta | ✅ Confirmado en `955c5f3`: `spend` sigue sin meta (`RESPUESTA-2026-12-01-backend-esperar-la-meta-de-inversion.md`) |
| `MENSAJE-2026-12-01-backend-desplegar-el-front.md` | Desplegar `a4f00fd` en QA | ✅ Lo absorbió el pedido del 10 |
| `MENSAJE-2026-12-10-backend-desplegar-955c5f3-y-el-front.md` | Desplegar `955c5f3` y el front de `main` en QA | ✅ Desplegado: el humano lo confirmó el 2026-12-14, y QA sirve el front del 2026-12-10 a las 19:39 GMT |
| `MENSAJE-2026-12-14-backend-desplegar-el-front.md` | Desplegar el front de `main` (`8777e16`): el arreglo de `freshness` ausente (#183) y BusyBox (#185) | ✅ **Desplegado**: el front del 2026-12-14 a las 15:33 GMT, medido en QA el 2026-12-15 («Ver envíos» y la validación abren) |
| `MENSAJE-2026-12-15-backend-dos-claves-de-ua-v4.5.md` | Registrar `aur_total` y `ltv_360d`, de la vista mensual (B6.2) | ✅ **Hecho en `4c8d39d`**, leído el 2026-12-16 (§5 de `docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`). Falta desplegarlo en QA |
| `MENSAJE-2026-12-16-backend-desplegar-4c8d39d.md` | Desplegar `4c8d39d` en QA y corregir cuatro rótulos «USD · TOTAL» | ✅ **Rótulos hechos en `9f8ad91`**, leídos el 2026-12-17 (`docs/AUDITORIA-2026-12-17-respuesta-9f8ad91.md`). **Desplegado y medido en QA el 2026-12-17** (`docs/AUDITORIA-2026-12-17-qa-con-9f8ad91.md`): «USD · POR ORDEN» llega, y con «Cargar meses» de diciembre de 2025 a noviembre de 2026 (autorizado por el humano) los 29 paneles de UA MX quedan disponibles en los 13 meses |

**Lo abierto con el backend es desplegar `4c8d39d`** (`aur_total` y
`ltv_360d`). Lo pide `docs/MENSAJE-2026-12-16-backend-desplegar-4c8d39d.md`,
con los rótulos de `aov_paid`, `rpv_paid`, `ltv_360d` y `aur_total`, que hoy
dicen «USD · TOTAL»; **enviado el 2026-12-16, lo mandó el humano.** **Contestado
el 2026-12-17 con `9f8ad91`**: los cuatro rótulos, leídos y compilados
(`docs/AUDITORIA-2026-12-17-respuesta-9f8ad91.md`). **Desplegado el 2026-12-17** y medido en QA: el rótulo nuevo llega, y los meses de diciembre de 2025 a noviembre de 2026 se cargaron (`docs/AUDITORIA-2026-12-17-qa-con-9f8ad91.md`). El front de `main` (`8777e16`) ya está en QA.
**En QA, medido el 2026-12-15:** octubre sigue materializado con el backend
anterior (falta «Cargar meses», que es una escritura en QA y la autoriza el
humano), `visits_share_paid_pct` da error porque datos quitó la columna, y
las fuentes de una respuesta del reporte citan un mes que no es el de la
pregunta. **La cifra de visitas pagadas quedó fijada el 2026-12-16**: octubre
39,06 % y noviembre 57,63 %, confirmada por datos
(`RESPUESTA-2026-12-16-datos-visitas-pagadas-y-catalogo.md`). La columna sigue
fuera de la vista mensual; datos avisa cuando la agregue.

**El despliegue del 10 se recorrió el 2026-12-14 y encontró un defecto
nuestro**: «Ver envíos», «Generar las respuestas» y «Enviarme una prueba»
caían porque desde `79d2e68` una fuente sin feed llega sin `freshness`. Estaba
avisado el 2026-11-25 y no se transcribió; lo arregla el #183. **Con el front
nuevo se termina de medir en QA** lo que sigue sin verse: el logo, el pie, el
mes del enlace y las nueve claves (§5 de `docs/AUDITORIA-2026-12-10-respuesta-955c5f3.md`).

---

# Backend

### ➕ B6.1 ⚠️ Calcular la tanda A de Terpel
**Contestado el 2026-11-04** · `docs/RESPUESTA-2026-11-03-backend-metricas-de-terpel.md`, medido en `docs/AUDITORIA-2026-11-04-respuesta-del-backend-terpel.md`. Siete claves registradas y las dos `atl_*` bloqueadas en `f78d700`, leído contra `dc58ef5`: las consultas son las del mensaje, y compila con sus pruebas. **Falta desplegarlo en QA.** `media_by_campaign` falta, y el error es nuestro: el pedido no traía el `SELECT`, y la vista no tiene una fila por campaña (30 `CAMPANA`, 86 `NOMBRE_CAMPANA` en 90 filas). **Datos y producto contestaron el 2026-11-09**: la campaña es `CAMPANA`, con su familia y su cuenta (`docs/AUDITORIA-2026-11-09-campanas-de-terpel.md`). El `SELECT` va en `docs/MENSAJE-2026-11-09-backend-tabla-por-campana-de-terpel.md`, **enviado el 2026-11-09** por el humano. **Enviado el 2026-11-04**, por el humano: `docs/MENSAJE-2026-11-04-backend-desplegar-metricas-de-terpel.md` y `docs/MENSAJE-2026-11-04-datos-campanas-de-terpel.md`. **Lo que sigue es esperar, no volver a pedirlo.**
**Descripción.** Las métricas del catálogo de Terpel que datos entregó el
2026-10-29 · `docs/ENTREGA-2026-10-29-synapse-metricas-terpel.md`. Una entrada
en `MetricRegistry` por clave (D6.2).
**Criterio de aceptación.**
- En QA, los paneles de Terpel de esas métricas salen `AVAILABLE` con su
  gobierno y su procedencia.
- **Las `atl_*` no se calculan por período.** `PERIODO` viene nulo en las 85
  filas de ATL y `MES` no trae año; medido el 2026-11-03. Hasta que datos lo
  resuelva, o van sin período con la ventana declarada en la BASE, o quedan
  `BLOCKED` con esa razón.
- La cifra de cada métrica se puede reproducir con una consulta de agregados
  sobre la vista. La consulta va en el cierre de la tarea.

### ➕ B6.2 ⚠️ Calcular las métricas de UA que faltan
**Al 2026-12-01: las nueve primeras, en QA** —verificadas contra Snowflake el 2026-11-18, ver F6.3—. **El catálogo creció** con las versiones v4.1–v4.5 de datos: con la v4.4 son 65 claves y el backend calcula 43 (`docs/AUDITORIA-2026-12-01-catalogo-ua-mx-v4.4.md` §5). Nueve con el dato listo se pidieron en `docs/MENSAJE-2026-11-30-backend-catalogo-ua-mx-v4.3.md`, **enviado el 2026-11-30**; la meta de «Inversión» quedó en espera por `docs/MENSAJE-2026-12-01-backend-esperar-la-meta-de-inversion.md`, **enviado el 2026-12-01**. Los dos los mandó el humano. **Contestados en `955c5f3`** (`docs/AUDITORIA-2026-12-10-respuesta-955c5f3.md` §2): las nueve están en código, sin medir en QA; ahí `bounce_rate_total` de octubre tiene que dar 30,37, la cifra de la v4.4, y no la del mensaje. Las cinco claves nuevas de la v4.4 no se pidieron. **La v4.5 se midió el 2026-12-15** (`docs/AUDITORIA-2026-12-15-catalogo-ua-mx-v4.5.md`): el catálogo tiene 65 filas y no las 66 que dice, sin `pacing_fy_annual` ni las de 12 meses móviles, y el período del MMM no coincide. Se piden al backend `aur_total` y `ltv_360d` en `docs/MENSAJE-2026-12-15-backend-dos-claves-de-ua-v4.5.md`, y a datos los cuatro puntos del catálogo en `docs/MENSAJE-2026-12-15-datos-catalogo-ua-mx-v4.5.md`. **Los dos se enviaron el 2026-12-15, los mandó el humano. Lo que sigue es esperar, no volver a pedirlo.** **Datos contestó el 2026-12-16** (`docs/RESPUESTA-2026-12-16-datos-catalogo-ua-mx-v4.5.md`), y medido ese día el catálogo sigue en 65 filas, sin ninguno de los cambios que anuncia (`docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`). Se le pidió aplicarlos en `docs/MENSAJE-2026-12-16-datos-aplicar-la-v4.5.md`, **enviado el 2026-12-16 por chat a José, lo mandó el humano. Lo que sigue es esperar, no volver a pedirlo.** El backend registró `aur_total` y `ltv_360d` en `4c8d39d`. **Datos contestó dos veces más el 2026-12-16**: confirma el MMM y el pronóstico, mantiene `media_efficiency_12m`, y dice aplicado lo que el catálogo todavía no tiene; además entregó un inventario de métricas Brand, que es una decisión de producto (§6 y §7 de la auditoría del día).
**Descripción.** Las once filas nuevas del catálogo de UA, con las claves que
propuso datos, en `MetricRegistry` igual que B6.1.
**Datos contestó el 2026-11-09** · `docs/RESPUESTA-2026-11-09-datos-metricas-de-ua.md`,
medido en `docs/AUDITORIA-2026-11-09-respuesta-de-datos-ua.md`: las columnas
existen, las cifras de septiembre se reproducen y la vista de control quedó en
10 filas, todas `CLAVE DESCONOCIDA`. **Nueve se piden** en
`docs/MENSAJE-2026-11-09-backend-metricas-de-ua.md` (F6.2); `category_mix`
espera a que datos decida qué hacer con la división nula.
**Criterio de aceptación.**
- Se toma cuando `SYNAPSE_METRIC_CATALOG_ISSUES` de UA no devuelva para esas
  claves nada más que `CLAVE DESCONOCIDA`, que sólo se va al registrarlas.
  Decidido el 2026-11-09 (humano): el criterio decía «cero filas», y eso no
  puede pasar antes de que el backend las registre.
- `mer_total` no se calcula mientras sea la misma cuenta que `roas`.
- Igual que B6.1: `AVAILABLE` en QA y la cifra reproducible.

### ➕ B6.3 ⚠️ El reporte programado como objeto
**Hecho en `49ebb26`, no en QA** · `docs/RESPUESTA-2026-11-17-backend-reportes-por-correo.md`, medido en `docs/AUDITORIA-2026-11-18-respuesta-reportes-por-correo.md`. Con P6.1, P6.2 y P6.5 revisadas el 2026-11-18, falta que un correo de un usuario no entre como externo (P6.6) y la lista de avisos (P6.4): pedidos en `docs/MENSAJE-2026-11-18-backend-ajustes-de-reportes.md`.
**Descripción.** Un reporte pertenece a un cliente y lleva: nombre; de tres a
cinco preguntas; destinatarios, usuarios del cliente o correos externos;
frecuencia, día y hora; su estado; y quién lo creó y lo cambió por última vez.
**Los estados son cuatro**: borrador, validado, activo y pausado (D6.4).
**Criterio de aceptación.**
- Menos de tres o más de cinco preguntas, o una pregunta vacía, se rechaza con
  400.
- **Un reporte no se activa sin estar validado**: activar un borrador se
  rechaza. La validación queda registrada con quién la hizo y qué respuestas
  leyó.
- **Cambiar una pregunta lo devuelve a borrador**, porque las respuestas
  validadas ya no son las que va a recibir nadie. Cambiar el rol también;
  los destinatarios y la hora, no (P6.1, revisada el 2026-11-18).
- **Frecuencia diaria, semanal o mensual**; otra se rechaza con 400 (P6.2,
  revisada el 2026-11-18).
- **Más de 50 destinatarios** entre usuarios y externos se rechaza con 400
  (P6.5, revisada el 2026-11-18).
- **Externo es todo correo sin usuario en la plataforma**, aunque sea del
  dominio del cliente (P6.6).
- **La hora es del cliente**, en su zona horaria: la misma que usa la consola
  para cortar el día. Un reporte de las 08:00 sale a las 08:00 de
  `America/Mexico_City` para UA, sin importar dónde corra el servidor.
- **Un destinatario externo genera una advertencia a los superadmins** (D6.3):
  quién lo agregó, a qué reporte y a qué correo. Queda registrada, **le llega
  por correo y se lista en Clientes** (P6.4).
- Un usuario suspendido deja de recibir.

### ➕ B6.4 ⚠️ Rutas para administrar reportes
**Hecho en `49ebb26`, no en QA**: ocho rutas bajo `/admin/tenants/{tenantId}/reports`, con el alcance por cliente de las demás rutas de admin. Falta desplegarlo.
**Descripción.** Listar, crear, editar, validar, activar y pausar los
reportes de un cliente —no se borran: pausar es la baja (P6.9)—, y **generar sus respuestas sin enviarlas**, que es lo
que se lee para validar. Las rutas las propone el backend, y el front las
transcribe al cable de administración.
**Criterio de aceptación.**
- **Un admin sólo ve y toca los reportes de su cliente**: pedir los de otro se
  rechaza, igual que en las dos rutas que cerró `7324b26`.
- Un `superadmin` opera sobre cualquier cliente.
- Ningún otro rol puede crear ni editar.
- Generar las respuestas no envía nada ni cambia el estado.

### ➕ B6.5 ⬜ Contestar las preguntas
**En parte en `49ebb26`**: contesta el agente Cortex del rol, en cinco oraciones como máximo. **Falta lo central**: fuente, período y frescura en cada respuesta, y el aviso de dato vencido. Pedido en `docs/MENSAJE-2026-11-18-backend-ajustes-de-reportes.md`.
**Descripción.** El generador de prosa contesta cada pregunta consultando
Snowflake, en respuestas cortas y concisas (D6.1).
**Criterio de aceptación.**
- **Cada respuesta declara de dónde sale su cifra**: la fuente, el período y la
  frescura, igual que un panel. Ninguna cifra sin BASE.
- Una pregunta que no se puede contestar con datos se declara: qué falta y qué
  la desbloquea. **No se rellena** (D6.4). **Desde el 2026-11-27 se le declara
  al admin, no a quien recibe** (P6.12): en la validación y en la alerta de
  B6.7.
- Si el feed de una fuente está vencido, no se manda el número viejo. **Desde
  el 2026-11-27 esa pregunta sale del correo y va a la alerta del admin**
  (P6.12), en vez de decirlo en el correo.
- El largo de la respuesta tiene un tope declarado.
- Los enlaces del correo abren la consola del cliente en el período del
  reporte. **El correo de un externo no lleva enlaces a la consola** (P6.7).

### ➕ B6.6 ⬜ Programar y enviar
**En parte en `49ebb26`**: salen sólo los activos, a la hora del cliente, y cada envío queda en `runs`. **Faltan la prueba y la baja**, pedidas en `docs/MENSAJE-2026-11-18-backend-ajustes-de-reportes.md`.
**Descripción.** El envío por correo, a la hora de cada reporte, con el adaptador
de SES que ya existe.
**Criterio de aceptación.**
- Sólo salen los reportes activos.
- Queda registrado cada envío: reporte, destinatario, hora y resultado (enviado,
  rebotado o fallido).
- **«Enviar una prueba ahora»**: sólo a quien lo pide, sin esperar la hora, y
  marcado como prueba en el registro.
- Cada correo trae cómo darse de baja, también para un externo, y la baja vale
  para ese reporte.

### ➕ B6.7 ⬜ El correo con la plantilla, y la alerta al admin
**Pedido el 2026-11-27** en `docs/MENSAJE-2026-11-27-backend-plantilla-del-correo.md`, con la plantilla de F6.11. **Enviado el 2026-11-27**, por el humano. **Lo que sigue es esperar, no volver a pedirlo.** **Contestado en `ccef94f`** y corrido el 2026-11-30 (`docs/AUDITORIA-2026-11-30-respuesta-ccef94f.md`): todo está salvo el logo, que sale `#ZgotmplZ`, el mes del enlace y el pie. Lo pide `docs/MENSAJE-2026-11-30-backend-logo-del-correo.md`, **enviado el 2026-11-30**, por el humano. **Lo que sigue es esperar, no volver a pedirlo.** **Contestado en `955c5f3`** y corrido con su código el 2026-12-10 (`docs/AUDITORIA-2026-12-10-respuesta-955c5f3.md` §1): el logo, la prueba, el mes del enlace y el pie están. Falta verlo en QA, y ahí mirar el `period` de las fuentes de un envío real: con un filtro `< '2026-12-01'` el enlace abre diciembre. El despliegue lo pide `docs/MENSAJE-2026-12-10-backend-desplegar-955c5f3-y-el-front.md`, **enviado el 2026-12-10**, por el humano. **Lo que sigue es esperar, no volver a pedirlo.**
**Descripción.** Hoy el reporte sale como texto plano en un solo bloque
(`textToHTML` en `dd_report_mailer.go`). Se cambia por la plantilla
`correo/reporte.html`, y las preguntas sin respuesta pasan del correo a una
alerta al admin (P6.10–P6.15).
**Criterio de aceptación.**
- El correo sale con `correo/reporte.html`, el logo de la plataforma embebido
  y la versión en texto plano al lado.
- **Una pregunta sin respuesta, con error o con alguna fuente vencida no va
  en el correo** (P6.12).
- **Si no queda ninguna, el envío se salta** y no le llega nada a nadie
  (P6.13).
- **Cada vez que una pregunta queda fuera, o se salta el envío, le llega un
  correo a quien creó el reporte** con cuáles quedaron fuera y por qué
  (P6.14). Un envío de prueba no genera alerta: quien lo pidió ya lo está
  viendo.
- **El envío registrado en `runs` dice qué preguntas quedaron fuera y por
  qué**, o que se saltó, para que la plataforma lo muestre (F6.12).

---

# Frontend

### ➕ F6.1 ✅ Pedirle al backend el cálculo de Terpel

**Enviado el 2026-11-03**, por el humano: `docs/MENSAJE-2026-11-03-backend-metricas-de-terpel.md`. **Lo que sigue es esperar, no volver a pedirlo**: B6.1, y después F6.3.

**Descripción.** El mensaje que pide B6.1 con la tanda A medida, en
`MetricRegistry` (D6.2).

**Criterio de aceptación.**
- Un `MENSAJE-*` que lleva, por métrica, la clave, la forma, la familia y la
  consulta que comprueba la cifra.
- Dice lo que el backend tiene que saber antes de programar: `atl_*` sin
  período, y que las cifras cambian entre corridas porque la carga sigue.

### ➕ F6.2 ✅ Pedirle al backend las de UA

**Redactado el 2026-11-09**: `docs/MENSAJE-2026-11-09-backend-metricas-de-ua.md`,
con nueve claves, su SQL y la cifra de julio a octubre. **Enviado el
2026-11-09**, por el humano. **Lo que sigue es esperar, no volver a pedirlo**:
B6.2, y después F6.3. `category_mix` queda afuera hasta que datos decida la división nula.

**Descripción.** Lo mismo que F6.1 para B6.2, cuando datos conteste
`docs/MENSAJE-2026-11-03-datos-entrega-de-ua-medida.md`.
**Criterio de aceptación.** Se escribe recién con la vista de control de UA
sin problemas de datos para esas claves, medido: sólo `CLAVE DESCONOCIDA`, que
desaparece cuando el backend las registra. **No antes**: pedirle al backend que
programe sobre columnas que no existen es el pedido sin medir que costó un
viernes el 2026-10-05.

### ➕ F6.3 ⚠️ Verificar en QA las métricas de Terpel y de UA · 🔒 depende de B6.1 y B6.2
**UA, verificada el 2026-11-18** · `docs/AUDITORIA-2026-11-18-metricas-de-ua-y-terpel-en-qa.md`: las nueve de B6.2 coinciden con Snowflake de enero a octubre, y la consola las muestra con sus comparativos. **Dos diferencias, con su causa**: el LTV cambia cada día, y el nCAC llega sin decimales, porque el backend redondea toda `time_series` a entero. **Terpel no**: Snowflake rechaza su llave (`401 · JWT token is invalid`), y lo destraba datos registrándola.
**Descripción.** Cuando B6.1 y B6.2 estén desplegadas, medir panel por panel.

**Espera del backend.** Ninguna métrica de Terpel se calcula · sin una entrada en el registro, el cliente no muestra ninguna cifra aunque el dato esté en Snowflake.

**Lo tiene: BACKEND** · B6.1: desplegar `dc58ef5` en QA. Lo pide F6.1.

**Medido contra `dc58ef5` el 2026-11-04** · las siete claves `media_*` y las dos `atl_*` están en `internal/core/dashboard/snowflake/queries.go`; en QA sigue `db91b5d`, que no las tiene.
**Criterio de aceptación.**
- Cada cifra del panel coincide con la consulta de agregados sobre la vista,
  en el mismo período. Las diferencias se escriben con su causa.
- La BASE, la procedencia y la frescura se leen en pantalla.
- **Se mira la consola de Terpel abierta**, no sólo el cable.

### ➕ F6.4 ⚠️ Transcribir las rutas de reportes al cable de administración
**Transcripto el 2026-11-18 desde `fb3ca0c` (código y OpenAPI); el humo espera a QA.** **Las cuatro lecturas, medidas en QA el 2026-12-17 contra `9f8ad91`** (`docs/AUDITORIA-2026-12-17-fase-6-en-qa.md` §1); las seis de escritura siguen sin medir. **Tres se usaron en QA el 2026-12-17 desde la pantalla** —editar, validar y probar— y contestaron lo que la pantalla lee; falta compararlas campo por campo. Las ocho rutas de `/admin/tenants/{tenantId}/reports` y siete esquemas (`Report`, `ReportRecipient`, `ReportInput`, `ReportUpdateInput`, `ReportAnswer`, `ReportValidation`, `ReportRun`) en `contracts/synapse-admin-wire.yaml`, con `x-origen: fb3ca0c` por operación porque no están medidas. Donde su OpenAPI difiere del código ganó el código: `CONFLICT_REPORT_STATE` y `tenant_id` en la corrida, que el OpenAPI no declara. **El 2026-11-24 se sumó lo de `5b917f7`**, leído de `f1ccbbe`: `POST …/test`, `GET /admin/report-external-notices`, `ReportAnswerSource` y `kind: test`, también con `x-origen`. La baja (`GET /reports/unsubscribe`) no se transcribe: es HTML del servicio y el front no la llama.
**Descripción.** Las rutas de B6.4 en `synapse-admin-wire.yaml`, con su humo.

**Lo tiene: BACKEND** · desplegar `49ebb26` en QA, con sus tablas y `DD_REPORTS_ENABLED`. Pedido en `docs/MENSAJE-2026-11-18-backend-ajustes-de-reportes.md`.

**Medido contra `fb3ca0c` el 2026-11-18** · las rutas existen en `router.go` y en su código; en QA todavía no.
**Criterio de aceptación.** `npm run humo` pasa las rutas nuevas campo por
campo, y cada una lleva `x-verificado-en`.

### ➕ F6.5 ✅ El plan de diseño: el mapa de UX del reporte programado

**Escrito el 2026-11-03**: `docs/PROPUESTA-2026-11-03-reporte-programado-mapa-de-ux.md`, con doce recorridos, siete pantallas (V1–V7) y los estados de §8 de cada una. **Producto contestó P6.1, P6.2 y P6.4–P6.7 el 2026-11-04**, y el mapa ya las lleva; P6.3 sigue abierta y no lo frena. **Dibujado el 2026-11-04** en `design/Synapse_v2.pen`: las ocho pantallas `A7 · …` (V1–V7 más el vacío de la lista), cada una con su nota, en la fila de administración desde x = 24250. **Ajustado el 2026-11-18** a P6.1, P6.2 y P6.5 revisadas: «Diaria» en la frecuencia, tope de 50, y agregar un externo ya no vuelve a borrador (lista, editor y advertencia). Exportado a PNG y mirado antes de commitear. **Ajustado otra vez el 2026-11-18** a la auditoría de UX (`docs/AUDITORIA-2026-11-18-ux-de-reportes.md`): «Rol» en el editor, el camino a validar al guardar, «Activar» como la acción bloqueada en la validación, el pie de la lista y la nota sin «Borrar». **Y dibujado lo que se había construido sin dibujo**: el paso que sigue destacado y el aviso de lo hecho en la lista, más dos pantallas nuevas, «A7 · Editor · salir sin guardar» y «A7 · Reportes · no cargó». **Cerrada el 2026-11-18**: el diseño se hace en este repositorio (decisión humana de ese día), así que no queda una revisión aparte.

**Descripción.** Antes de dibujar, mapear la experiencia de punta a punta (D6.5).
Lo que se entrega es una `PROPUESTA-*` para diseño, y con ella se pide el dibujo
en el `.pen`.
**Criterio de aceptación.**
- **Los recorridos, uno por uno, con quién los hace**: crear un reporte,
  escribir las preguntas, elegir destinatarios —usuarios y externos—, validar
  las respuestas, activar, pausar, editar un reporte activo, ver los envíos y
  darse de baja desde el correo.
- **Cómo ve el superadmin la advertencia por un externo** (D6.3): dónde aparece,
  qué dice y qué puede hacer con ella.
- **Qué devuelve un reporte a borrador** y cómo se le avisa a quien lo edita
  (B6.3).
- **Los seis estados de §8 en cada pantalla**: cargando, vacío, degradado,
  bloqueado, sin permiso y error. Entre ellos, una respuesta que no se pudo
  generar y una pregunta sin dato (D6.4).
- **La lista de pantallas a dibujar**, con lo que se toma del brief de
  `Propuesta · Crecimiento · 2` —el correo, «lo que el brief no hace», la hora
  del cliente— y lo que cambia: quién programa, quién escribe las preguntas y
  la validación antes de activar.
- Dónde viven las pantallas dentro de la administración, y cómo se llega desde
  la ficha del cliente.

### ➕ F6.6 ✅ Los reportes de un cliente, en administración · 🔒 depende de F6.4 y del dibujo de F6.5
**Construida el 2026-11-18 contra MSW** —las rutas no están en QA—: `src/surfaces/admin/ReportList.tsx` y `ReportRuns.tsx`, con `§PEN:A7`, miradas en `dev:mock`. **El 2026-11-24 suma** las pruebas marcadas en los envíos, la fuente de cada respuesta enviada y la lista de advertencias por externos en Clientes (`AvisosPorExternos.tsx`, P6.4), sólo con alcance de plataforma. Pausar y reanudar disparan su llamada; **no hay borrar** (P6.9). El historial de envíos se abre, **sin rebotes ni resultado por destinatario**, que el servicio no guarda. **Cerrada el 2026-12-21, probada en QA el 2026-12-17 contra `9f8ad91`** (`docs/AUDITORIA-2026-12-17-fase-6-en-qa.md` §1 y §4): la lista y el historial de envíos del reporte de prueba de UA MX, leídos con una sesión de superadmin y con una de `Admin` del cliente, y la lista de advertencias por externos (vacía). **No se probó en QA pausar**: el reporte de prueba no está activo, y activarlo lo manda todos los días. Borrar y los rebotes no están, por P6.9 y porque el servicio no los guarda.
**Descripción.** La lista de reportes del cliente activo: nombre, estado,
destinatarios, cuándo sale, último envío y su resultado.
**Criterio de aceptación.**
- **Un admin ve sólo su cliente. Un superadmin ve el cliente de trabajo**, y
  cambiarlo cambia la lista, igual que el resto de la administración.
- Un destinatario externo se distingue de un usuario.
- Pausar y borrar disparan su llamada; borrar pide confirmación y va con
  `<Accion variante="peligro">`.
- El historial de envíos de un reporte se puede abrir, con rebotes y fallos.
- Se construye mirando el dibujo, con su ancla `§PEN:`.

### ➕ F6.7 ✅ Crear y editar un reporte · 🔒 depende de F6.4 y del dibujo de F6.5
**Construida el 2026-11-18 contra MSW**: `src/surfaces/admin/ReportEditor.tsx`. Los cinco criterios tienen su prueba en `tests/surfaces/admin/reportes.test.tsx`, y el aviso del externo sigue P6.1 revisada: avisa a los superadmins sin volver a borrador. **Suma «Rol»**, que el servicio exige y el dibujo no tiene. **Cerrada el 2026-12-21, probada en QA el 2026-12-17 contra `9f8ad91`** (`docs/AUDITORIA-2026-12-17-fase-6-en-qa.md` §4): se le agregó una quinta pregunta al reporte de prueba y se guardó; volvió a borrador, como la pantalla avisa. **No se probaron en QA** crear un reporte, agregar un externo ni el 400 del servicio: quedan con sus pruebas contra MSW.
**Descripción.** El editor: nombre, de tres a cinco preguntas, destinatarios
—usuarios del cliente o correos externos—, frecuencia, día y hora.
**Criterio de aceptación.**
- No deja guardar con menos de tres preguntas, más de cinco o una vacía. **Y el
  400 del servicio también se muestra**, porque la regla es suya.
- Al agregar un correo externo, dice antes de guardar que los superadmins van a
  recibir una advertencia (D6.3).
- La hora se muestra con la zona del cliente escrita al lado, no la del
  navegador. Es la distinción de las dos zonas de `CLAUDE.md`.
- Editar una pregunta de un reporte activo avisa que vuelve a borrador antes
  de guardar, no después.
- Las tres preguntas que se proponen al crear un reporte las define producto;
  hasta entonces el editor arranca vacío.

### ➕ F6.10 ✅ Validar las respuestas antes de activar · 🔒 depende de F6.4 y del dibujo de F6.5
**Construida el 2026-11-18 contra MSW**: `src/surfaces/admin/ReportValidation.tsx`. Activar no está disponible hasta validar, y la prueba verifica que DISPARE. **Falta lo que el servicio no manda todavía**: la fuente, el período y la frescura de cada cifra, la pregunta sin dato y «Enviar una prueba», pedidos en `docs/MENSAJE-2026-11-18-backend-ajustes-de-reportes.md`. El botón de prueba no se pinta: no hay a qué llamar. **Completada el 2026-11-24 contra MSW**, con `5b917f7` leído de `f1ccbbe`: cada respuesta dice su fuente, su mes y su carga, una fuente vencida se marca «Degradado», una respuesta sin fuentes se marca «Sin dato», y «Enviarme una prueba» dispara `POST …/test` y dice a qué correo llegó (`tests/surfaces/admin/reportesPruebaYFuentes.test.tsx`). **Cerrada el 2026-12-21, probada en QA el 2026-12-17 contra `9f8ad91`** (`docs/AUDITORIA-2026-12-17-fase-6-en-qa.md` §4): validar generó las cinco respuestas y dejó el reporte validado (`validation/ok`), y «Enviarme una prueba» llegó a quien la pidió (`test/ok`). Cada respuesta dice su fuente; el mes que cita está mal, y es del backend (`reportPeriodFromSQL`). **QA encontró un defecto nuestro, arreglado el 2026-12-21**: al volver a la pantalla, las preguntas decían «Todavía no se generó» con la validación guardada. Ahora se muestra la última, con la hora del cliente al lado del estado, como el dibujo (`ultimaValidacion` en `src/surfaces/admin/reporte.ts`), y sólo si contesta todas las preguntas de hoy por su texto. Medido en QA ese día, en lectura: la del 17 a las 21:20 UTC contesta las cinco. **No se probó en QA activar**, a propósito: el reporte de prueba saldría todos los días. Con cinco preguntas, validar y probar a veces cortan a los 60 s, en la infraestructura de QA; está pendiente con el backend.
**Descripción.** La pantalla donde el admin o el superadmin lee las respuestas
que el reporte daría hoy, con datos reales, y recién entonces lo activa (D6.4).
**Criterio de aceptación.**
- Pide las respuestas a la ruta que las genera sin enviar (B6.4) y las muestra
  como saldrían en el correo, con la fuente, el período y la frescura de cada
  cifra.
- **Activar no está disponible hasta validar**, y validar registra quién y
  cuándo.
- Una pregunta sin dato se ve declarada. El admin decide si activa igual o
  cambia la pregunta; la pantalla no la esconde.
- Se puede volver a generar, y «Enviar una prueba» dispara su llamada y dice a
  quién se mandó.
- La prueba verifica que activar DISPARE la llamada, no que el botón exista.

### ➕ F6.8 ✅ Los colores del producto en el correo
**Cerrada sin hacerse el 2026-11-27**, por decisión humana: el correo no pinta
colores (P6.15). Se deja escrita porque la razón para no hacerla también es
información.
**Descripción.** Un correo no lee variables CSS, así que la plantilla necesita
los colores escritos. Se generan desde el `.pen`, igual que `tokens.css`.
**Criterio de aceptación.**
- Un archivo generado con los tokens que la plantilla usa, con su chequeo de
  deriva en la puerta.
- Se respetan las mismas reglas que en pantalla: sin naranja en datos, deltas
  en neutro, sin ámbar.
- Se entrega al backend, que es dueño de la plantilla en
  `internal/adapters/email/templates/`.

### ➕ F6.9 ⬜ Mirar un correo real · 🔒 depende de B6.5 y B6.6
**Descripción.** Recibir el reporte en una casilla de prueba y abrirlo en al
menos dos clientes de correo.
**Criterio de aceptación.**
- Cada cifra declara su fuente, su período y su frescura.
- **Una cifra que también está en un panel se compara con el panel** en el
  mismo período. Si difiere, se escribe con su causa: la respuesta consulta
  Snowflake por su cuenta (D6.1) y esa diferencia es la que hay que ver.
- **Una pregunta sin dato o con la fuente vencida no aparece** en el correo,
  y a quien creó el reporte le llega la alerta (P6.12, P6.14).
- Se ve bien con el cliente de correo en claro y en oscuro (P6.15).
- Un externo recibe el correo y su baja funciona. Después de darse de baja no
  llega el siguiente envío.

### ➕ F6.11 ⚠️ La plantilla del correo del reporte
**Escrita el 2026-11-27**: `correo/reporte.html`, con su vista previa en
`correo/vista-previa.go`. Mirada sobre fondo claro y oscuro. **Falta que el
backend la conecte** (B6.7), pedido en
`docs/MENSAJE-2026-11-27-backend-plantilla-del-correo.md`, **enviado el
2026-11-27** por el humano.
**Descripción.** El correo de A7 con las decisiones del 2026-11-27: el logo
de la plataforma, los títulos de quien configura, sólo las preguntas con
respuesta y sin colores (P6.10–P6.15).
**Criterio de aceptación.**
- Una plantilla `html/template` de Go, la misma sintaxis que ya usa el
  backend, con los datos que necesita escritos en su cabecera.
- **Los estilos van escritos en cada etiqueta**, no en variables:
  `html/template` cambia por `ZgotmplZ` un estilo que llega desde una
  variable, y así salió la primera versión del prototipo.
- Sin colores de fondo ni de texto. La única tinta propia es el gris
  semitransparente de las líneas.
- Debajo de cada respuesta, su fuente, su período y su carga: ninguna cifra
  sin procedencia.
- Mirada en un fondo claro y en uno oscuro antes de entregarla.

### ➕ F6.12 ⚠️ La alerta al admin, dentro de la plataforma · 🔒 depende de B6.7
**Construida el 2026-11-30 contra MSW**, con `ccef94f` transcripto (`skipped` y `ReportSkippedQuestion` en `synapse-admin-wire.yaml`, con `x-origen`). Un envío saltado se rotula «No se envió» y no cuenta destinatarios; uno con preguntas fuera y sin fallas, «Enviado · N fuera», y con un rebote sigue siendo «Con fallas». El detalle suma «Quedaron fuera del correo» después de lo mandado, con el motivo de cada pregunta y la fuente vencida con su última carga en el huso del cliente; «se le avisó» sólo en un envío programado. Pruebas en `tests/api/reportes.test.ts` y `tests/surfaces/admin/enviosConPreguntasFuera.test.tsx`, nueve mutaciones muertas; mirada en `dev:mock`. **En QA desde el front del 2026-12-14.** Probada el 2026-12-17 con una pregunta sin dato: el backend no la saca del correo (sólo marca `no_data` si la respuesta viene vacía), así que ningún envío tiene preguntas fuera. Pedido en `docs/MENSAJE-2026-12-17-backend-reportes-en-qa.md`, **enviado el 2026-12-17, lo mandó el humano. Lo que sigue es esperar, no volver a pedirlo.** **Contestado con `58533b7`, medido el 2026-12-21** (`docs/AUDITORIA-2026-12-21-respuesta-58533b7.md`): la pregunta sin fuentes queda fuera del correo y las preguntas van en paralelo; el mes de la fuente para «el mes pasado» pasa de enero a diciembre, todavía no a noviembre. **En QA, el 2026-12-21, validar dio 504 a los 60 s dos veces** y no se pudo mandar la prueba; pedido en `docs/MENSAJE-2026-12-21-backend-desplegar-el-front-y-reportes.md`, que junta el despliegue del front con esto; **enviado el 2026-12-21, lo mandó el humano. Lo que sigue es esperar, no volver a pedirlo.** El corte es un nginx delante de la API de QA (60 s por defecto), no el código. (`docs/AUDITORIA-2026-12-17-fase-6-en-qa.md` §3). **Falta**: probarla en QA. **El `.pen` quedó ajustado el 2026-12-17**: «A7 · Envíos de un reporte» pasa a V5, con las tres respuestas mandadas y la tarjeta «Quedaron fuera del correo» (la pregunta de decisión, «Sin dato», y el aviso a quien creó el reporte), exportado y mirado. **En `main` desde el 2026-11-30 (#162); QA sirve el front del 2026-11-26 y no la tiene.** El despliegue lo pide `docs/MENSAJE-2026-12-01-backend-desplegar-el-front.md`, que manda el humano; sin `ccef94f` en QA el historial se ve como hoy, sin romperse.
**Se destrabó el 2026-11-30**: `ccef94f` suma el estado `skipped` y el campo `skipped` en `DDReportRun` (`docs/AUDITORIA-2026-11-30-respuesta-ccef94f.md` §3). Hoy un envío saltado se vería «Falló»: `adaptarCorridaDeReporte` traduce a `error` todo lo que no es `ok` ni `partial`.
**Descripción.** En el historial de envíos de un reporte (`ReportRuns.tsx`),
cada envío dice qué preguntas quedaron fuera del correo y por qué, o que el
envío se saltó porque ninguna tenía respuesta (P6.14).
**Criterio de aceptación.**
- Un envío con preguntas fuera se distingue de uno completo sin abrirlo.
- Cada pregunta fuera dice su razón: sin dato, error o fuente vencida con su
  última carga.
- Un envío saltado se ve como saltado, no como fallido.
- Se transcribe el campo nuevo de `runs` al cable antes de construir, y la
  prueba del adaptador va de entrada.

### ➕ F6.13 ✅ La consola abre el período de la dirección
**Hecha el 2026-11-30.** `ConsoleContainer.tsx` toma `?period=` como elección inicial, sólo si el cliente tiene ese período, y lo saca de la dirección al elegir a mano o al cambiar de cliente. **Al medirla apareció que el enlace no sobrevivía al login**, por los dos caminos: el guardia guardaba sólo `pathname`, y con un token vencido el `401` iba a `/login` sin guardar nada. Lo arreglan `AuthGuard` (con la consulta), `app/auth/volverA.ts` (el destino en `sessionStorage`, sólo rutas propias) y `Login`. Pruebas en `tests/surfaces/console/periodoEnLaDireccion.test.tsx` y `tests/app/volverA.test.tsx`, cada una vista fallar con su mutación (ocho). **Mirada en `dev:mock`**: `?ir=/?period=2026-08` pasó por el login y abrió agosto. **En `main` (#161); QA no la tiene todavía**: va en el despliegue que pide `docs/MENSAJE-2026-12-01-backend-desplegar-el-front.md`. **El 2026-12-01 se sumó la caída de varios meses** (F5.64): `?period=` le sigue ganando.
**Descripción.** «Abrir en Synapse» del correo enlaza `?period=AAAA-MM`, y la
consola no lo lee: el período vive en el estado de `ConsoleContainer.tsx`.
Medido el 2026-11-30 (`docs/AUDITORIA-2026-11-30-respuesta-ccef94f.md` §3).
**Criterio de aceptación.**
- Al abrir `/?period=2026-10`, la consola arranca en octubre de 2026 si ese
  período está entre los disponibles del cliente.
- Un período que no existe se ignora y abre el de siempre, sin error.
- Cambiar de período en la consola no deja la dirección con un período viejo
  que, al recargar, vuelva a otro mes.
- La prueba abre la ruta con el parámetro y verifica el período pintado, no
  que el parámetro se lea.
