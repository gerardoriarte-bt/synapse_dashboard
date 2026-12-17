# La respuesta del backend con `9f8ad91`, leída · 2026-12-17

Contesta `MENSAJE-2026-12-16-backend-desplegar-4c8d39d.md`; está registrada en
`RESPUESTA-2026-12-16-backend-desplegar-4c8d39d.md`.

**Cómo se midió.** `origin/feature/dynamic-dashboard-backend` en `3745393`,
que sólo suma el hash a su copia de la respuesta sobre `9f8ad91`. Leído con
`git show` y compilado en una copia aparte el 2026-12-17: `go build ./...` y
`go vet ./internal/...` limpios. QA no se midió: el despliegue queda de ops.

## §1 · Los rótulos: hace lo pedido

`9f8ad91` cambia cuatro líneas de `queries.go` y suma una constante a
`presentation.go`. Nada más del código:

| Clave | Antes | Ahora |
|---|---|---|
| `aov_paid` | `LabelUSDTotal` | `LabelUSDPerOrder` («USD · POR ORDEN») |
| `rpv_paid` | `LabelUSDTotal` | `LabelUSDPerVisit` («USD · POR VISITA») |
| `ltv_360d` | `LabelUSDTotal` | `LabelUSDPerCustomer` («USD · POR CLIENTE») |
| `aur_total` | `LabelUSDTotal` | `LabelUSDPerUnit` («USD · POR UNIDAD»), nueva |

**Del front no hace falta nada**: `adaptPresentation` (`src/api/adapt.ts`)
lleva el `label` tal como llega, así que la constante nueva se muestra sin
transcribir nada.

Sin variables de entorno ni migraciones, y sin tocar SQL ni la meta de
`spend`, como dicen.

## §2 · El despliegue

**Queda de ops**, sin fecha. `9f8ad91` incluye `4c8d39d`, así que desplegar
la cabeza cubre los dos pedidos. **Lo que sigue es esperar el aviso, no
volver a pedirlo.**

**En QA, cuando esté arriba**, en este orden:

1. «Cargar meses» de octubre en UA MX: es una escritura en QA y la autoriza
   el humano.
2. `aur_total` contra Snowflake del mismo día (el 16 daba 41,14) y
   `ltv_360d` (122,28).
3. Debajo de la cifra de las cuatro claves, su rótulo nuevo.
