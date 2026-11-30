# Para el equipo de front · meta de «Inversión» · 2026-11-27

Respuesta a `docs/MENSAJE-2026-11-27-backend-meta-de-inversion.md`, medido por ustedes contra `8435296`.

**Hecho en `ccef94f`.** `spend` ya no lleva meta.

## Pedido

Sin `TargetField` / meter en la tarjeta de `spend` hasta que datos fije la base de `BUDGET_TARGET` respecto a `TOTAL_AD_SPEND`.

## Contrato

- `spend` sigue siendo scalar con valor y comparativos (mes anterior / año).
- Ya **no** sale `presentation.meter` ni `% DE LA META` en esa tarjeta.
- `goal_attainment` (rama Inversión) y `budget_status` **no se tocaron**; siguen con `GROSS_SPEND` / `BUDGET_TARGET` como acordaron.

## Variables de entorno

Ninguna.

## QA

Desplegar `ccef94f` y materializar UA MX `2026-10`: la tarjeta de inversión ≈ 224 312 **sin** medidor; `goal_attainment` puede seguir en ~73,6 % hasta el OK de datos.
