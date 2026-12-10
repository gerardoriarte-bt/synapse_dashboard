# Esperar la meta de «Inversión» · respuesta del backend · 2026-12-01

**Registrado tal como llegó** (`backend-respuesta-front-esperar-meta-inversion-2026-12-01.md`, también en su repositorio desde `d19eb06`). Contesta `docs/MENSAJE-2026-12-01-backend-esperar-la-meta-de-inversion.md`. Lo medido contra él está en `docs/AUDITORIA-2026-12-10-respuesta-955c5f3.md`.

---

# Para el equipo de front · esperar meta de «Inversión» · 2026-12-01

Respuesta a `docs/MENSAJE-2026-12-01-backend-esperar-la-meta-de-inversion.md`.

**Hecho en `955c5f3`** (confirmación). Sin cambio de código respecto a `spend` (sigue como desde `ccef94f`).

## Pedido

1. No reponer meta de `spend` mientras `BUDGET_ADS_FY27_USD` no esté estable.
2. Aviso `bounce_rate_paid` NULL en la vista mensual: solo lectura; no cambiamos nada.
3. Meta de ingresos ya alineada: no hay nada que hacer.

## Contrato

- `spend` sin `TargetField` / meter (como desde `ccef94f`).
- Las nueve claves del 30-nov sí se registraron (ver `docs/response/backend-respuesta-front-catalogo-ua-mx-v4.3-2026-11-30.md`).
- Cuando datos confirme la columna de meta, avisan y la reponemos.

## Variables de entorno

Ninguna.

## QA

Desplegar `955c5f3` y materializar UA MX: tarjeta de inversión sin «% DE LA META»; si `bounce_rate_paid` sale vacío, es la columna mensual en NULL.
