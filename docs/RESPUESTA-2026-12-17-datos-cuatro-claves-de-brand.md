# Datos define las cuatro claves de Brand · 2026-12-17

**Registrado tal como llegó** (`RESPUESTA_CUATRO_CLAVES_BRAND_FRONTEND_2026-12-17.md`, recibido el 2026-12-17). Contesta `MENSAJE-2026-12-17-datos-cuatro-claves-de-brand.md`. **Medido** en `docs/AUDITORIA-2026-12-17-respuestas-de-datos-brand-definiciones.md`.

---

# Respuesta Oficial de Datos · Cuatro Claves de Brand para Frontend Synapse UA MX (2026-12-17)

**Para:** Equipo de Frontend & Producto (Synapse UA MX)  
**De:** José Rodríguez / Equipo de Datos (Snowflake & BI)  
**Contexto:** `DB_BT_UA.BT_UA_MART_ANALYTICS` · Homologación y Cierre de Definiciones Técnicas para Métricas de Brand  

---

Hola equipo,

Excelente auditoría y precisión técnica. Es fundamental dejar cerradas estas 4 definiciones antes de codificar en `queries.go` para garantizar que no existan ambigüedades entre el Backend, Frontend y Snowflake. 

A continuación respondemos formalmente a cada una de las **4 claves** y a los **2 avisos**:

---

## 1 · `brand_influence_rate`: Denominador Oficial

* **Definición Oficial:** El cálculo debe realizarse **sobre las Órdenes Totales Reales del Sitio (`ORDERS_TOTAL` de `GLD_ECOMM_METRICS_DAILY`)**.
* **Cifras Oficiales:**
  * **Octubre 2026:** **27.15%** ($1,740 \text{ influenciadas} / 6,410 \text{ órdenes totales}$).
  * **Noviembre 2026:** **18.89%** ($3,309 \text{ influenciadas} / 17,520 \text{ órdenes totales}$).
* **Razón Técnica / Negocio:** La vista `VW_PBI_BRAND_ATTRIBUTION_JOURNEY` solo contiene las órdenes que registraron al menos un touchpoint de marketing digital rastreado ($5,408$ en oct, $14,264$ en nov). Las órdenes restantes ($1,002$ en oct, $3,256$ en nov) corresponden a tráfico Directo Puro / Orgánico sin touchpoint previo. La tasa de influencia de marca (*Brand Influence Rate*) busca medir qué porcentaje del negocio e-commerce total de UA MX fue impactado por Brand.
* **Fórmula en `BASE` del Catálogo:**  
  $$\text{BRAND\_INFLUENCE\_RATE} = \frac{\text{COUNT(DISTINCT ORDER\_ID Influenciadas)}}{\text{ORDERS\_TOTAL (Sitio Completo)}} \times 100$$

---

## 2 · `brand_cpm`: Costo Contabilizado en `FCT_BRAND_DETALLE`

* **Aclaración y Homologación de Costos:**
  * `SPEND_BRAND` en `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` registra la **Inversión Táctica Directa de Plataformas** (Meta, Google, TikTok facturadas directamente en el mes).
  * `COST_USD` en `FCT_BRAND_DETALLE` contiene la **Inversión Bruta Consolidada de Brand** reportada por la agencia de medios, la cual incluye compras programáticas agregadas (DV360, RTB House, MGID, TapTap, Dailymotion) y ajustes de comisiones/fees de medios de campañas branding.
* **Definición Oficial para CPM:**
  * El **`brand_cpm`** se calcula estrictamente con el costo y las impresiones de **`FCT_BRAND_DETALLE`**, ya que es la única tabla granular que posee el desglose 1:1 de impresiones por fuente y campaña:
    $$\text{BRAND\_CPM} = \frac{\text{COST\_USD}}{\text{IMPRESSIONS}} \times 1,000$$
  * Para total transparencia, se explicita en el catálogo:  
    *«Calculado sobre la inversión bruta de entrega de medios y fee de branding reportada en `FCT_BRAND_DETALLE` ($334.8k USD en Oct, $64.9k USD en Nov) dividida por impresiones brutas entregadas.»*

---

## 3 · `brand_cost_per_visit`: Fuentes con Visitas y Limpieza de Nombres

* **Regla de Cálculo Oficial:**
  * Se calcula **exclusivamente sobre las fuentes de Brand que tienen capacidad de trackeo de sesiones web y generan visitas registradas** (Meta, Google, etc.).
  * **No se divide el costo de campañas 100% de Awareness/Video (sin landing click) entre visitas web**, para no inflar artificialmente el costo por visita.
* **Fórmula Oficial:**
  $$\text{BRAND\_COST\_PER\_VISIT} = \frac{\sum \text{COST\_USD (Fuentes con Visitas > 0)}}{\sum \text{VISITAS (Fuentes con Visitas > 0)}}$$
  * *Métricas puras de Awareness (DV360, MGID, Daily Motion, TapTap)* se evalúan por **`CPM`** e **`Impresiones`**.
* **Normalización de Nombres de Fuentes (Snowflake):**
  * Se homologa la fuente en la vista/tabla con `UPPER(TRIM(FUENTE))` o `CASE`:  
    `'Daily Motion'` $\rightarrow$ **`'Dailymotion'`** para eliminar la duplicidad de categorización.

---

## 4 · `brand_pacing_pct`: Cifra Consolidada Mensual

* **Cifra Oficial a Nivel Mes:**
  * Sí, la tarjeta/KPI resumen mensual mostrará la **Suma de Gastos sobre la Suma de Presupuestos de las Campañas Activas del Mes**.
  * **Cifra Oficial Octubre 2026:** **83.92%**.
* **Semáforo:**
  * Como definimos en el mensaje anterior, para no penalizar campañas que arrancan a fin de mes, el backend entregará el **Pacing Ajustado por Vigencia Temporal** ($\text{Pacing Nominal} / \text{Fracción de Tiempo Transcurrido}$), clasificando automáticamente en `ON_TRACK` ($90\% - 110\%$), `UNDER_SPENT` ($<90\%$) y `OVER_SPENT` ($>110\%$).

---

## 5 · Respuestas a los Dos Avisos

### Aviso A · Inicio del Embudo Brand en el Carrito (Add-to-Cart)
* **Aceptado al 100%:** Es una excelente decisión de UX/Data Visualization.
* Debido a que el ratio de entrada desde campañas masivas de Awareness hacia e-commerce genera un drop-off inicial del 99% que achata el gráfico, el componente visual del embudo arrancará desde **Add-to-Cart $\rightarrow$ Checkout $\rightarrow$ Órdenes**:
  * **Add-to-Cart:** **6,823** ($100\%$)
  * **Checkout:** **1,187** ($17.40\%$)
  * **Órdenes:** **416** ($6.10\%$ sobre ATC / $35.05\%$ sobre Checkout)
* Las **Visitas Brand (614,802)** se mostrarán en la tarjeta métrica adyacente como volumen de tráfico de entrada.
* **Ajuste en `BASE` del Catálogo:**  
  *«Embudo de progresión transaccional Brand desde la primera intención de compra: Add-to-Cart (6,823) $\rightarrow$ Inicios de Pago (1,187) $\rightarrow$ Órdenes (416). El volumen total de visitas de entrada se reporta por separado.»*

### Aviso B · Inclusión de `pacing_fy_annual` en el Catálogo
* **Aceptado e Incorporado:**
  * Se agrega formalmente la fila en `SYNAPSE_METRIC_CATALOG` para **`pacing_fy_annual`** con su valor mensual (`PACING_FY_ANNUAL_PCT`, **95.6% en octubre**).
  * **Definición en Catálogo:**
    * `METRIC_KEY`: `pacing_fy_annual`
    * `NAME`: `Pacing Anual de Ejecución Presupuestal FY`
    * `SHAPE`: `scalar`
    * `FAMILY`: `financial`
    * `LAYER`: `GOLD`
    * `SOURCE`: `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`
    * `BASE`: `Gasto acumulado total año fiscal dividido por Presupuesto Anual asignado × 100`
    * `UNIT`: `%`
    * `SEMANTIC_DIRECTION`: `NEUTRAL / INFORMATIVO`
    * `MIN_GRAIN`: `month`

---

### Resumen de Fórmulas y Cifras de Cierre (Octubre 2026)

| Clave / Métrica | Valor Octubre 2026 | Denominador / Regla de Cálculo |
| :--- | :---: | :--- |
| **`brand_influence_rate`** | **27.15%** | 1,740 órdenes influenciadas / **6,410 órdenes totales del sitio**. |
| **`brand_cpm`** | **$4.23 USD** | $334,877 USD / 79.1M impresiones de `FCT_BRAND_DETALLE`. |
| **`brand_cost_per_visit`** | **$0.48 USD** | Costo de fuentes con visitas trackeadas / Visitas generadas. |
| **`brand_pacing_pct` (Mensual)** | **83.92%** | Gasto total de campañas activas / Presupuesto total activo. |
| **`brand_funnel_journey`** | **6,823 $\rightarrow$ 1,187 $\rightarrow$ 416** | Embudo visual arrancando en Add-to-Cart (Visitas en tarjeta). |
| **`pacing_fy_annual`** | **95.6%** | Incorporada formalmente en el catálogo métrico. |

---

> Con estas definiciones homologadas, procedemos de inmediato a la carga y actualización en `SYNAPSE_METRIC_CATALOG`.
