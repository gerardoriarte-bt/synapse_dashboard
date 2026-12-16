# Para el equipo de backend · desplegar `4c8d39d`, y cuatro rótulos · 2026-12-16

**Medido contra `5a09ce6` el 2026-12-16**, cabeza de
`feature/dynamic-dashboard-backend`: `4c8d39d` registra `aur_total` y
`ltv_360d`, y `5a09ce6` sólo suma su hash a la respuesta. Corrido en una copia
aparte: `go build` y `go vet` limpios. Los rótulos se leyeron en
`queries.go` y `presentation.go`. En QA, medido el 2026-12-15: el front del
2026-12-14 está desplegado y octubre sigue materializado con el backend
anterior. El detalle está en §5 de
`docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`.

Hola. Gracias por `4c8d39d`: hace lo que pedimos, con el mismo molde que las
nueve de `955c5f3`.

## 1 · Desplegar `4c8d39d` en QA

Es lo único que bloquea. No suma variables de entorno ni migraciones. Cuando
esté, nosotros volvemos a cargar octubre y comparamos con Snowflake del mismo
día (el 16 daba `AUR_TOTAL` 41,14 y `LTV_360D` 122,28). Avísennos cuando
quede.

## 2 · Cuatro rótulos que dicen «USD · TOTAL» y no son totales

El rótulo sale debajo de la cifra, en el panel. Estas cuatro claves son un
promedio por algo, y hoy usan `LabelUSDTotal`:

| Clave | Qué es | Rótulo que corresponde |
|---|---|---|
| `aov_paid` | Ticket por orden | `LabelUSDPerOrder` («USD · POR ORDEN»), ya existe |
| `rpv_paid` | Ingreso por visita | `LabelUSDPerVisit` («USD · POR VISITA»), ya existe |
| `ltv_360d` | Valor por cliente | `LabelUSDPerCustomer` («USD · POR CLIENTE»), ya existe; es el de `ltv_registrados` |
| `aur_total` | Precio por unidad | No hay; proponemos `LabelUSDPerUnit` = «USD · POR UNIDAD» |

Es un cambio de una línea por clave en `queries.go` (más la constante nueva
en `presentation.go`). Si entra antes del despliegue, mejor: va junto.

## 3 · Para que lo sepan, sin pedido

- **`visits_share_paid_pct` da error en QA** porque la columna no está en la
  vista mensual. Es de datos: ya confirmaron la cifra y avisan cuando la
  agreguen. Del lado de ustedes no hay que hacer nada.
- **`go test ./...` no compila `tests/handler`**: falta `ArchiveDashboard` en
  un stub. Ya fallaba antes de `4c8d39d`.

Gracias.
