# Datos define el nombre del embudo, el semáforo del pacing y la meta de 64,4 % · 2026-12-17

**Registrado tal como llegó** (`RESPUESTA_OFICIAL_FRONTEND_BRAND_2026-12-17.md`, recibido el 2026-12-17). Contesta `MENSAJE-2026-12-17-datos-cargar-brand.md`. **Medido** en `docs/AUDITORIA-2026-12-17-respuestas-de-datos-brand-definiciones.md`.

---

# Respuesta Oficial y Definiciones de Carga Brand · Frontend Synapse UA MX (2026-12-17)

**Para:** Equipo de Frontend & Producto (Synapse UA MX)  
**De:** José Rodríguez / Equipo de Datos (Snowflake & BI)  
**Contexto:** `DB_BT_UA.BT_UA_MART_ANALYTICS` · Carga de Métricas de Brand en `SYNAPSE_METRIC_CATALOG`  

---

Hola equipo,

Agradecemos la validación exhaustiva y la confirmación para proceder con la carga. A continuación damos respuesta oficial y precisa a cada uno de los **3 detalles** planteados para dejar la configuración técnica 100% coordinada entre Backend/Datos y Frontend.

---

## 1 · Nombre y Definición del Embudo Brand

* **Decisión / Ajuste Aceptado:**
  * **Nombre Oficial:** Se ajusta el nombre a **«Embudo de Conversión de Entrada Brand»** (o *«Embudo Last-Touch de Entrada Brand»*), retirando de forma definitiva la palabra *«Asistido»*.
  * **`METRIC_KEY`:** Se mantiene `brand_funnel_journey`.
  * **`NAME` en Catálogo:** `Embudo de Conversión de Entrada Brand`.
  * **Descripción en `BASE`:**  
    *«Embudo de conversión de sesiones directas cuyo punto de entrada provino de campañas con estrategia Brand (`SCOPE_STRATEGY = 'BRAND'`): Visitas (614,802) $\rightarrow$ Add-to-Cart (6,823) $\rightarrow$ Checkout (1,187) $\rightarrow$ Órdenes (416). Mide la eficiencia transaccional directa last-touch de la pauta de marca.»*
* **Aclaración sobre la discrepancia de 577 visitas:**
  * En Octubre 2026, `VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING` registra **614,802** visitas vs. `VISITS_BRAND` de la diaria con **614,225** (diferencia de **577 visitas**, $0.093\%$).
  * **Causa técnica:** Corresponde a sesiones en frontera horaria de medianoche UTC/CST en el tracking de Adobe Analytics previo a la agregación diaria consolidada. Dado que es $< 0.1\%$, queda documentado y homologado.

---

## 2 · Semáforo del Pacing de Campañas Brand

* **Decisión Técnica Adoptada: Opción A (Pacing Ajustado con Semáforo desde Backend/Datos)**
  * **Justificación de Arquitectura:** Respetamos la regla de oro del frontend (*«el front sólo renderiza lo que el backend transporta»*).
  * **Solución:** En lugar de dejar la métrica sin semáforo o pedir cálculos en front, la capa Gold / Vista entregará directamente el campo calculado:
    $$\text{PACING\_ADJUSTED\_PCT} = \frac{\text{ACTUAL\_MEDIA\_SPEND}}{\text{BUDGET\_NET} \times \left( \frac{\text{ELAPSED\_DAYS\_CAMPAIGN}}{\text{TOTAL\_DAYS\_CAMPAIGN}} \right)} \times 100$$
  * **Reglas del Semáforo Transportadas:**
    * 🟢 **En Ritmo (Óptimo):** $90\% \le \text{Pacing Ajustado} \le 110\%$ (ejecución alineada a la vigencia transcurrida).
    * 🟡 **Pacing Lento (Sub-ejecución):** $< 90\%$ (riesgo de no consumir el presupuesto asignado).
    * 🔴 **Pacing Acelerado (Sobre-ejecución):** $> 110\%$ (consumo acelerado frente al tiempo restante).
  * **Visualización en Front:** El front recibe el porcentaje del pacing ajustado, el valor nominal de gasto vs presupuesto, las fechas de vigencia y el estado semafórico ya resuelto (`ON_TRACK`, `UNDER_SPENT`, `OVER_SPENT`).

---

## 3 · Meta de Share de Inversión Anual (64.4%)

* **Decisión Oficial: Se Mantiene la Meta Histórica / Anual de Pauta de Marca**
  * **Aclaración de Alcance:** La directriz de *«no se publican metas proyectadas»* aplica a escenarios futuros multianuales (como proyecciones 2027–2031). Sin embargo, el **Share Objetivo de Brand del 64.4%** forma parte de la regla de mix presupuestal operativa vigente acordada con el liderazgo de Paid Media.
  * **Entrega en Datos:**
    * Se incluye la columna **`BRAND_TARGET_SHARE_ANNUAL_PCT`** en la vista mensual con el valor escalar constante en escala 0–100: **`64.4`** (tipo `FLOAT`).
    * **Visualización en Front:** En la gráfica de Share de Inversión / Mix de Medios, el frontend graficará la línea horizontal de referencia (*Benchmark / Target*) en el valor `64.4%`.

---

## 4 · Resumen de Cambios para la Carga Inmediata

| Requerimiento | Ajuste Acordado | Implementación en Datos / Catálogo |
| :--- | :--- | :--- |
| **1. Nombre del Embudo** | «Embudo de Conversión de Entrada Brand» | `NAME = 'Embudo de Conversión de Entrada Brand'`, `SHAPE = 'flow'`, `SCOPE_STRATEGY = 'BRAND'`. |
| **2. Pacing & Semáforo** | Pacing ajustado por vigencia de campaña | Se calcula y transporta desde la vista backend; el front renderiza estado y valor ajustado. |
| **3. Meta 64.4%** | Se mantiene línea de meta en mix | Campo `BRAND_TARGET_SHARE_ANNUAL_PCT = 64.4` expuesto en la vista mensual. |

---

> 🚀 **Estado:** Todo listo y parametrizado para la ejecución de la carga en `SYNAPSE_METRIC_CATALOG`. Les notificaremos en cuanto finalice el DML para la verificación conjunta.
