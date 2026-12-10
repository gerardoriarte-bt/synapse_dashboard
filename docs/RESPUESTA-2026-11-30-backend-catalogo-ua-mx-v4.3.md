# Catálogo UA MX v4.3 · respuesta del backend · 2026-11-30

**Registrado tal como llegó** (`backend-respuesta-front-catalogo-ua-mx-v4.3-2026-11-30.md`, también en su repositorio desde `d19eb06`). Contesta `docs/MENSAJE-2026-11-30-backend-catalogo-ua-mx-v4.3.md`. Lo medido contra él está en `docs/AUDITORIA-2026-12-10-respuesta-955c5f3.md`.

---

# Para el equipo de front · catálogo UA MX v4.3 · 2026-11-30

Respuesta a `docs/MENSAJE-2026-11-30-backend-catalogo-ua-mx-v4.3.md`, corregido por `docs/MENSAJE-2026-12-01-backend-esperar-la-meta-de-inversion.md`.

**Hecho en `955c5f3`:** las nueve claves. **No hecho**: reponer meta de `spend` (el 1-dic pidió esperar).

## Pedido

- Nueve claves con SQL en `MetricRegistry` + columnas en `MetricColumnUsage`.
- Meta de `spend` desde `BUDGET_ADS_FY27_USD`: **no** (columna cambió 225 000 → 75 974; ver respuesta del 1-dic).
- Sin tocar `budget_status` / `goal_attainment` (Inversión), meta de ingresos, `category_mix` ni inversión por plataforma.

## Contrato

| Clave | Fuente | Expresión |
|---|---|---|
| `aov_paid` | unit economics / `MES` | `AOV_PAID` |
| `atc_paid` | idem | `ATC_PAID` |
| `atc_rate_paid` | idem | `ATC_RATE_PAID_PCT` |
| `rpv_paid` | idem | `RPV_PAID` |
| `visits_share_paid_pct` | idem | `VISITS_SHARE_PAID_PCT` |
| `cm3_margin_pct` | idem | `CM3_MARGIN_PCT` |
| `bounce_rate_total` | idem | `BOUNCE_RATE_TOTAL_PCT` |
| `roas_paid_platforms` | idem | `ROAS_PAID_PLATFORMS` |
| `perf_spend_platforms` | ecomm daily / `DATE` | `SUM(GROSS_SPEND)` |

`spend` sigue sin `TargetField`.

## Variables de entorno

Ninguna.

## QA

Desplegar `955c5f3`, sync-catalog + materializar UA MX `2026-10`: las nueve claves ≈ tabla del mensaje; «Inversión» sin medidor.
