# Datos cierra el CPM, el costo por visita, la familia y la meta de Brand · 2026-12-17

**Registrado tal como llegó** (`RESPUESTA_OFICIAL_CPM_COSTO_VISITA_Y_FAMILIA_2026-12-17.md`, recibido el 2026-12-17). Contesta `MENSAJE-2026-12-17-datos-cpm-costo-por-visita-y-familia.md`. **Medido** en §5 de `docs/AUDITORIA-2026-12-17-respuestas-de-datos-brand-definiciones.md`.

---

# Respuesta Oficial y Cierre de Definiciones Técnicas · Frontend Synapse UA MX (2026-12-17)

**Para:** Equipo de Frontend & Producto (Synapse UA MX)  
**De:** José Rodríguez / Equipo de Datos (Snowflake & BI)  
**Contexto:** `DB_BT_UA.BT_UA_MART_ANALYTICS` · Cierre Definitivo de Fórmulas y Metadatos para Pestaña Brand  

---

Hola equipo,

Agradecemos enormemente su rigor técnico en la auditoría y contraste de cifras. Es exactamente lo que necesitamos para asegurar que las 21 claves queden impecables. A continuación respondemos y homologamos las **dos cifras** y los **tres detalles** consultados:

---

## 1 · El CPM: Cifra y Filtro Oficial de `FCT_BRAND_DETALLE`

* **Cifra Oficial de Octubre 2026:** **$0.9957 USD** (o **$1.00 USD** redondeado).
* **Aclaración Técnica:**
  * El cálculo sobre el total sin filtros de `FCT_BRAND_DETALLE` en Octubre 2026 arroja exactamente:
    * **Costo Total:** **$334,876.82 USD**
    * **Impresiones Totales:** **336,310,888**
    * $$\text{BRAND\_CPM} = \frac{334,876.82}{336,310,888} \times 1,000 = \mathbf{\$0.9957 \text{ USD}}$$
  * *Nota aclaratoria:* La referencia previa de 79.1M correspondía a un subconjunto de formatos display puro (excluyendo video reach masivo). La cifra oficial que rige para la tarjeta y la tabla a nivel consolidado es la suma completa de la tabla: **$0.9957 USD**.
* **Texto Homologado para `BASE`:**  
  *«Costo total de medios reportado en `FCT_BRAND_DETALLE` ($334,876.82 USD en Octubre) dividido por las impresiones totales entregadas (336,310,888) × 1,000.»*

---

## 2 · Costo por Visita: Cifra Oficial y Fuentes Incluidas

* **Cifra Oficial de Octubre 2026:** **$0.2845 USD** (o **$0.28 USD**).
* **Fórmula y Regla de Cálculo Oficial:**
  * Se calcula sumando todas las fuentes de `FCT_BRAND_DETALLE` que registran `VISITS > 0` (Facebook, Google, GCM-Other):
    * **Costo en Fuentes con Visitas:** **$86,428.82 USD**
    * **Visitas Generadas:** **303,808**
    * $$\text{BRAND\_COST\_PER\_VISIT} = \frac{86,428.82}{303,808} = \mathbf{\$0.2845 \text{ USD}}$$
* **Texto Homologado para `BASE`:**  
  *«Costo total de fuentes de Brand con capacidad de generación y trackeo de tráfico web dividida por las visitas directas registradas (86.4k USD / 303.8k visitas en Octubre).»*

---

## 3 · Familia Oficial de `pacing_fy_annual`

* **Ajuste Aprobado:** Se clasifica formalmente bajo la familia **`media`**.
* **Alineación con el Front:** Dado que las familias canónicas reconocidas por el renderizador son `media`, `demand`, `customer` e `inventory`, asignar `media` garantiza que los componentes visuales apliquen la paleta y estilo correctos de inversión/presupuesto.

---

## 4 · ¿A qué Share aplica la Meta del 64.4%?

* **Definición Oficial:** La meta del **64.4%** aplica al **Share de Inversión Consolidado Full-Funnel (`brand_share_spend_total`)**.
* **Integración en Front:**
  * Métrica: `brand_share_spend_total` (valor Octubre: **70.2%**).
  * Renderizado: Se muestra debajo del valor principal como:  
    $$\text{\% DE LA META} = \frac{70.2\%}{64.4\%} \times 100 = \mathbf{109.0\% \text{ (Sobre-ejecutado en Share)}}$$
  * El campo `BRAND_TARGET_SHARE_ANNUAL_PCT = 64.4` se entregará directamente en la vista para su consumo en la tarjeta.

---

## 5 · Texto Definitivo de `BASE` para el Embudo (`brand_funnel_journey`)

* **Confirmación Oficial:** Rige el texto de la segunda respuesta (arranque en el carrito):
* **Texto Oficial:**  
  *«Embudo de progresión transaccional Brand desde la primera intención de compra en el sitio: Add-to-Cart (6,823) $\rightarrow$ Inicios de Pago / Checkout (1,187) $\rightarrow$ Órdenes (416). Mide la eficiencia de conversión directa last-touch; el volumen total de visitas de entrada (614,802) se reporta por separado en la tarjeta de tráfico.»*

---

## 6 · Acciones en Snowflake / Datos para Notificarles

Estamos ejecutando las siguientes acciones a nivel de base de datos y catálogo:
1. **Unificación de Fuentes:** Ejecución del reemplazo `'Daily Motion'` $\rightarrow$ `'Dailymotion'` en las vistas y tablas de Brand.
2. **Columnas Nuevas en Vistas:**
   * `BRAND_TARGET_SHARE_ANNUAL_PCT` ($64.4$).
   * `PACING_ADJUSTED_PCT` y `PACING_STATUS` (`ON_TRACK`, `UNDER_SPENT`, `OVER_SPENT`).
3. **Carga en Catálogo:** Inserción de las 21 filas de Brand en `SYNAPSE_METRIC_CATALOG` con los textos de `BASE`, familias y unidades homologadas.

Les avisamos inmediatamente en cuanto esté desplegado en Snowflake para que puedan ejecutar su batería de medición. ¡Muchas gracias!
