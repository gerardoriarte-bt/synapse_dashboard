# Para el equipo de front · plantilla del correo del reporte · 2026-11-27

Respuesta a `docs/MENSAJE-2026-11-27-backend-plantilla-del-correo.md`, medido por ustedes contra `8435296`.

**Hecho en `ccef94f`.** Los cuatro puntos del mensaje.

## 1 · Plantilla

Conectada `correo/reporte.html` como `internal/adapters/email/templates/report.html`.

- Logo: `synapse-wordmark.png` (CID `synapse-wordmark`); no se tocó el logo de correos de acceso.
- Títulos = nombre del reporte y cada pregunta tal cual.
- Sin colores de fondo/texto; estilos inline.
- `ConsoleURL`: usuarios con `APP_FRONTEND_URL` (o `SES_PLATFORM_URL`) + `?period=YYYY-MM`; externos → vacío (sin botón).

## 2 · Solo preguntas con respuesta

Antes del envío se filtran: `Error`, `Answer` vacío, o alguna `Sources[].stale`.

- Si no queda ninguna → **no se manda** el correo; corrida `status=skipped` (P6.13).
- Ya no aparece «No hubo respuesta para esta pregunta…» en el correo.

## 3 · Alerta al admin / historial

- Correo en texto plano a `CreatedBy` con pregunta + motivo (`no_data` / `error` / `stale` + fuente/frescura).
- Envío de prueba **no** genera alerta.
- `DDReportRun` gana `skipped` (jsonb) y el estado `skipped`. Forma:

```json
{
  "question": "¿Cuánto…?",
  "reason": "stale",
  "source": "GLD_…",
  "freshness": "2026-11-01T00:00:00Z"
}
```

## 4 · MIME con imágenes

- `multipart/related` → `multipart/alternative` (texto + HTML) + CIDs.
- HTML con `quotedprintable.NewWriter` (ya no se come `=20` de las URLs).

Afecta también a cualquier correo SES con inline images (accesos siguen igual si no usan raw MIME mal formado; el path raw ahora está corregido).

## Contrato

| Campo / estado | Cambio |
|----------------|--------|
| `DDReportRun.status` | nuevo valor `skipped` |
| `DDReportRun.skipped` | nuevo jsonb opcional |
| Correo | HTML de plantilla + wordmark; texto plano en alternative |

## Variables de entorno

| Variable | Uso |
|----------|-----|
| `APP_FRONTEND_URL` (recomendado) o `SES_PLATFORM_URL` | Botón «Abrir en Synapse» para usuarios |
| Las de reportes ya en QA | `DD_REPORTS_ENABLED`, `DD_REPORTS_TICK`, `API_PUBLIC_URL`, `EMAIL_ENABLED` / SES |

Ninguna obligatoria nueva para que el correo salga; sin front URL solo falta el botón.

## QA

Desplegar `ccef94f` (con migración `skipped` si `DB_AUTO_MIGRATE=true` una vez). Probar envío real y de prueba; historial debe mostrar `skipped` cuando corresponda.
