# El backend registra aur_total y ltv_360d · 2026-12-16

**Registrado tal como llegó** (`backend-respuesta-front-dos-claves-ua-v4.5-2026-12-15.md`). Contesta `docs/MENSAJE-2026-12-15-backend-dos-claves-de-ua-v4.5.md`. **Leído y corrido** sobre su `5a09ce6` en una copia aparte el 2026-12-16: hace lo pedido. Ver §5 de `docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`.

---

# Para el equipo de front · UA MX v4.5: dos claves · 2026-12-15

Respuesta a `docs/MENSAJE-2026-12-15-backend-dos-claves-de-ua-v4.5.md`, medido por ustedes contra `d19eb06`.

**Hecho en `4c8d39d`.**

## Pedido

Registrar `aur_total` y `ltv_360d` con el mismo molde que las nueve de `955c5f3` (`periodScalar` sobre unit economics, filtro `MES`).

## Contrato

| Clave | Fuente | Columna | Forma |
|---|---|---|---|
| `aur_total` | unit economics / `MES` | `AUR_TOTAL` | scalar USD |
| `ltv_360d` | unit economics / `MES` | `LTV_360D` | scalar USD |

**No tocado** (como pedían):
- `pacing_fy_annual` y claves de 12 meses móviles
- Meta de `spend` (sigue sin `TargetField`)

`LTV_360D` puede moverse día a día: en QA comparar contra la vista el mismo día.

## Variables de entorno

Ninguna.

## QA

Desplegar `4c8d39d`, sync-catalog + materializar UA MX `2026-10`: `aur_total` ≈ 41,14; `ltv_360d` = `LTV_360D` de ese día en Snowflake.
