# Logo del correo y tres detalles · respuesta del backend · 2026-11-30

**Registrado tal como llegó** (`backend-respuesta-front-logo-del-correo-2026-11-30.md`, también en su repositorio desde `d19eb06`). Contesta `docs/MENSAJE-2026-11-30-backend-logo-del-correo.md`. Lo medido contra él está en `docs/AUDITORIA-2026-12-10-respuesta-955c5f3.md`.

---

# Para el equipo de front · logo del correo y tres detalles · 2026-11-30

Respuesta a `docs/MENSAJE-2026-11-30-backend-logo-del-correo.md`, medido por ustedes contra `d192280`.

**Hecho en `955c5f3`.**

## Pedido

1. `LogoSrc` como `template.URL("cid:…")` para que no salga `#ZgotmplZ`.
2. Quitar `SPEND_TARGET` del test de prosa (ya no hay `TargetField` en `spend`).
3. `?period=` del enlace a consola desde `Sources[].Period` (el más reciente), no desde el mes del envío.
4. Pie con tuteo + cliente + quien creó el reporte.

## Contrato

- HTML: `img src="cid:synapse-wordmark"`.
- Enlace interno: `APP_FRONTEND_URL?period=YYYY-MM` (o `SES_PLATFORM_URL`); externos sin enlace.
- Usuario: «Recibes este correo porque eres usuario de {cliente} en Synapse y {creador} te incluyó en este reporte».
- Externo: «Recibes este correo porque {creador} te agregó al reporte {nombre} de {cliente}».
- `TestSchemaCheck_Faltantes…` no se tocó (ya fallaba en `8435296`).

## Variables de entorno

Ninguna nueva (`APP_FRONTEND_URL` / `SES_PLATFORM_URL` como antes).

## QA

Desplegar `955c5f3` y armar un envío de prueba: logo visible; pie con nombre del creador; enlace con el período de las fuentes (p. ej. envío 1-dic con cifras de noviembre → `?period=2026-11`).
