# Backend corrige los cuatro rótulos en `9f8ad91`, y el despliegue queda de ops · 2026-12-16

**Registrado tal como llegó** (`backend-respuesta-front-desplegar-4c8d39d-2026-12-16.md`, recibido el 2026-12-17). Contesta `MENSAJE-2026-12-16-backend-desplegar-4c8d39d.md`. **Medida** en `docs/AUDITORIA-2026-12-17-respuesta-9f8ad91.md`: hace lo pedido; QA sin desplegar todavía.

---

# Para el equipo de front · desplegar `4c8d39d` y cuatro rótulos · 2026-12-16

Respuesta a `docs/MENSAJE-2026-12-16-backend-desplegar-4c8d39d.md`, medido por ustedes contra `5a09ce6`.

**Hecho en `9f8ad91`:** los cuatro rótulos. **Despliegue QA**: queda de ops tras el push (sin env ni migraciones).

## Pedido

1. Desplegar `4c8d39d` (o este HEAD) en QA.
2. Corregir rótulos de promedio que decían «USD · TOTAL».

## Contrato

| Clave | Rótulo |
|---|---|
| `aov_paid` | `USD · POR ORDEN` (`LabelUSDPerOrder`) |
| `rpv_paid` | `USD · POR VISITA` (`LabelUSDPerVisit`) |
| `ltv_360d` | `USD · POR CLIENTE` (`LabelUSDPerCustomer`) |
| `aur_total` | `USD · POR UNIDAD` (`LabelUSDPerUnit`, nueva constante) |

Sin cambios en SQL ni en meta de `spend`. `visits_share_paid_pct` y el stub de `ArchiveDashboard` no se tocaron (como pedían).

## Variables de entorno

Ninguna.

## QA

Tras desplegar `9f8ad91` (incluye `4c8d39d` + rótulos): rematerializar octubre; `aur_total` ≈ 41,14 y `ltv_360d` ≈ 122,28 del 16-dic; debajo de la cifra, los cuatro rótulos de la tabla (no «USD · TOTAL»). Avísennos cuando QA quede arriba.
