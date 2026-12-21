# Respuesta del backend · reportes en QA, tres cosas · 2026-12-17

**Registrada el 2026-12-21.** Original: `docs/response/backend-respuesta-front-reportes-en-qa-2026-12-17.md` en `feature/dynamic-dashboard-backend` del backend, commit `4854b98`. Contesta `MENSAJE-2026-12-17-backend-reportes-en-qa.md`. Medida en `AUDITORIA-2026-12-21-respuesta-58533b7.md`.

El texto, sin tocar:

---

# Para el equipo de front · reportes en QA, tres cosas · 2026-12-17

Respuesta a `docs/MENSAJE-2026-12-17-backend-reportes-en-qa.md`, medido por ustedes contra `9f8ad91`.

**Hecho en `58533b7`.**

## 1 · Pregunta sin dato en el correo

**Hecho.** `skipReasonForAnswer` marca `no_data` también cuando la respuesta tiene texto pero **ninguna fuente** (el agente no consultó tablas Gold). No llega al correo; queda en `skipped` y dispara la alerta al admin (P6.12).

## 2 · Fuente citando `2026-01`

**Hecho (heurística).** Confirmamos su hipótesis en código: `reportPeriodFromSQL` solo miraba literales `'YYYY-MM'` / `'YYYY-MM-DD'`. Si el agente filtra con `DATEADD`/`DATE_TRUNC` y deja un literal de arranque (enero FY), el «más reciente» quedaba en enero.

Ahora: si el SQL tiene filtro relativo (`DATEADD`, `DATE_TRUNC`, `CURRENT_DATE` / `CURRENT_TIMESTAMP`) y el literal más reciente va **≥ 2 meses** atrás del mes del tenant, el período de la fuente es el mes del reloj del cliente.

No vemos el SQL desde la API (no viaja en la respuesta). Si tras desplegar alguna fuente sigue mal, pasennos el SQL de la corrida y afinamos.

## 3 · 504 a ~60 s

**Hecho en parte (app) + pendiente ops (LB).**

- En el binario, `WriteTimeout` ya es `0` (sin tope de escritura). El corte a ~60 s no es Gin: es el **idle timeout del balanceador de QA** (default típico ALB = 60 s). El proxy del front a 90 s no alcanza si el LB corta antes.
- **En este commit:** validate / prueba responden las preguntas **en paralelo** (antes en serie, hasta 90 s × N). Con cinco preguntas el wall-clock baja al de la más lenta, no a la suma.
- **Ops:** subir el idle timeout del ALB/LB de QA a **≥ 120 s** (ideal 180 s) para validate y `SendTest`. No metimos cola en segundo plano: es un cambio mayor de contrato.

## Variables de entorno

Ninguna nueva. Sigue valiendo `DD_REPORTS_ENABLED` / `API_PUBLIC_URL` en QA.

## QA

Desplegar `58533b7` y reenviar la prueba con la quinta pregunta NPS:
1. no debe ir en el correo; sí alerta al admin / `skipped` `no_data`;
2. fuentes de las otras no deberían citar `2026-01` si el SQL usa `DATEADD` con literal FY;
3. validate / prueba con 5 preguntas deberían responder bajo el LB (y con LB ≥ 120 s, estables).
