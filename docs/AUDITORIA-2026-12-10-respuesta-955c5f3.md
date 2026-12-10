# La respuesta del backend en 955c5f3, leída y corrida · 2026-12-10

**Qué se revisó:** las cuatro respuestas que llegaron juntas —
`docs/RESPUESTA-2026-11-30-backend-logo-del-correo.md`,
`docs/RESPUESTA-2026-11-30-backend-catalogo-ua-mx-v4.3.md`,
`docs/RESPUESTA-2026-12-01-backend-esperar-la-meta-de-inversion.md` y
`docs/RESPUESTA-2026-11-27-backend-meta-de-inversion-dup.md`— y el código de
`955c5f3` en `feature/dynamic-dashboard-backend` (cabeza `d19eb06`).

**Medido el 2026-12-10**, sobre un worktree descartable de su repositorio, sin
escribir nada en él:

- `git log d192280..origin/feature/dynamic-dashboard-backend`: entraron dos
  commits, `955c5f3` (el código) y `d19eb06` (sólo las cuatro respuestas, que
  son **idénticas byte a byte** a las que nos llegaron);
- se leyó el diff completo de `955c5f3`;
- `go build ./...`, `go vet` de los paquetes tocados y `go test ./...`;
- se armó un correo de punta a punta con su código, como el 2026-11-30:
  `NewDDReportMailer` con un remitente que captura y un buscador de usuarios
  falso, `SendReport` y `buildRawMIME`, para un usuario y para un externo;
- se llamó a `reportPeriodFromSQL` con cuatro formas de filtrar un mes.

Las pruebas que se agregaron para medir se borraron antes de quitar el
worktree.

**QA no se midió**: no se sabe si `955c5f3` está desplegado.

## 1 · El correo · `docs/MENSAJE-2026-11-30-backend-logo-del-correo.md`

| Pedido | Medido |
|---|---|
| El logo | `LogoSrc` va como `htmltmpl.URL("cid:…")` (`htmltmpl` es `html/template`). El HTML armado trae `<img src="cid:synapse-wordmark">` y la imagen viaja adjunta con su `Content-ID`. Ya no sale `#ZgotmplZ` |
| La prueba vieja | Sacaron `SPEND_TARGET` de `TestMaterializer_ProsaUsaLaMonedaDeLaMetricaNoLaDelTenant`, que ahora pasa |
| El mes del enlace | `reportConsoleURL` toma el `YYYY-MM` más reciente de `Sources[].Period`, y si no hay ninguno cae al mes del envío. Con fuentes de noviembre y octubre, un envío del 1 de diciembre enlaza `?period=2026-11`. Los externos siguen sin enlace |
| El pie | Literal al pedido, en el HTML y en el texto plano: «Recibes este correo porque eres usuario de UA MX en Synapse y Ana Planner te incluyó en este reporte» y «… porque Ana Planner te agregó al reporte Cierre mensual de UA MX». Sin quien lo creó, la frase se acorta en vez de quedar con un hueco |

**El nombre de quien creó el reporte llega de verdad**, no sólo en la prueba:
`internal/bootstrap/app.go` le pasa al mailer el repositorio de usuarios, y el
reporte guarda `CreatedBy` al crearse (`dd_report_service.go`).

### Lo que falta mirar en QA, y no se pide todavía

El período de las fuentes lo deduce `reportPeriodFromSQL` de las fechas
literales del SQL del agente, y se queda con la más alta. Su arreglo de lo
pedido el 2026-11-25 —tomaba la primera— está, pero la más alta no siempre es
el mes de la cifra:

| SQL del agente | Período |
|---|---|
| `DATE >= '2026-11-01' AND DATE < '2026-12-01'` | **2026-12** |
| `DATE BETWEEN '2026-11-01' AND '2026-11-30'` | 2026-11 |
| `MES = '2026-11'` | 2026-11 |
| Fecha relativa, sin literales (`DATEADD(month, -1, … CURRENT_DATE())`) | **2026-12**, el mes del envío |

**No es una regresión**: antes el enlace caía siempre en el mes del envío.
Ahora acierta en dos de las cuatro formas. **Qué forma escribe el agente real
no lo sabemos**, así que no se pide nada: en QA se mira el `period` de las
fuentes de un envío de verdad, y si dice `2026-12` con cifras de noviembre, se
pide con esa consulta como prueba.

## 2 · Las nueve claves · `docs/MENSAJE-2026-11-30-backend-catalogo-ua-mx-v4.3.md`

Las nueve están en `MetricRegistry` y en `MetricColumnUsage` con las columnas
pedidas, y con el mismo molde que `rev_share_paid_pct`, que ya da cifra en QA:
`periodScalar` sobre `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` filtrando por
`MES` para las ocho primeras, y `ROUND(SUM(GROSS_SPEND), 2)` de
`GLD_ECOMM_DAILY_PERFORMANCE` por `DATE` para `perf_spend_platforms`.

**La cifra esperada de `bounce_rate_total` cambió, y no por el backend**: el
mensaje dice 24,92 en octubre, y desde la v4.4 de datos `BOUNCE_RATE_TOTAL_PCT`
da **30,37** (`docs/AUDITORIA-2026-12-01-catalogo-ua-mx-v4.4.md`, y lo repite
`docs/RESPUESTA-2026-12-01-datos-catalogo-ua-mx-v4.5.md`). Las otras ocho se
comparan contra la tabla del mensaje.

## 3 · La meta de «Inversión»

`spend` sigue sin `TargetField`, con un comentario que dice por qué, que es lo
que pidió `docs/MENSAJE-2026-12-01-backend-esperar-la-meta-de-inversion.md`.
Fuera del mailer y de las nueve claves `955c5f3` no toca código:
`budget_status`, `goal_attainment` y la meta de «Ingresos» quedan como
estaban. Avisan cuando datos confirme la columna de la meta.

**La respuesta «duplicada» del 27 no es un pedido nuestro repetido**: contesta
`MENSAJE-2026-11-27-backend-meta-de-inversion-dup.md`, una copia que el
backend agregó a su repositorio en `955c5f3`. No trae trabajo nuevo.

## 4 · Las pruebas del backend

`go build ./...` y `go vet` limpios. `go test ./...` falla en dos lugares, los
dos anteriores a `955c5f3`:

- `TestSchemaCheck_FaltantesAfectanMetricasYClavesSinQuery`, que ya fallaba
  en `8435296` (lo dijo el mensaje del 30 y lo repite su respuesta);
- `tests/handler` no compila: `stubDDDashboardService` no implementa
  `ArchiveDashboard`. Igual en `d192280` y en `8435296`. **No se les pide**:
  es su suite, no cambia nada del servicio.

## 5 · Lo que sigue

**Del backend no queda nada por pedir.** Cuando despliegue `955c5f3` en QA:

1. Un envío de prueba: el logo, el pie con el nombre de quien lo creó, y el
   `period` de las fuentes y del enlace (§1).
2. Materializar octubre de UA MX: las nueve claves contra la tabla del
   mensaje, con `bounce_rate_total` en 30,37.
3. «Inversión» sin «% DE LA META».
