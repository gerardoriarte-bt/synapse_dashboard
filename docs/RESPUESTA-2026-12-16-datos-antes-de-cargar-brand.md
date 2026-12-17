# Datos corrige las filas de Brand antes de cargarlas · 2026-12-16

**Registrado tal como llegó** (`RESPUESTA_FINAL_ANTES_DE_CARGA_BRAND_2026-12-16.md`, recibido el 2026-12-17). Contesta `MENSAJE-2026-12-16-datos-antes-de-cargar-brand.md`. **Medida** en `docs/AUDITORIA-2026-12-17-respuesta-final-de-brand.md`: corrige los tres campos, el embudo con `SCOPE_STRATEGY = 'BRAND'` cuadra con la last-touch, y el catálogo todavía no se cargó.

---

# Especificación Final y Respuestas a Frontend antes de la Carga de Brand (2026-12-16)

**Para:** Equipo de Frontend & Producto (Synapse UA MX)  
**De:** José Rodríguez / Equipo de Datos  
**Ambiente:** `DB_BT_UA.BT_UA_MART_ANALYTICS`  

---

Hola equipo,

Excelente retroalimentación. Cada uno de sus puntos está completamente alineado con la arquitectura de datos y el backend. A continuación respondemos y precisamos cada punto antes de ejecutar el DML de carga:

---

## 1 · Ajuste de los Campos del Catálogo (`SYNAPSE_METRIC_CATALOG`)

1. **`brand_funnel_journey`:**
   * `SHAPE`: **`flow`** (se corrige de `funnel` a `flow` para empate 1:1 con `transform_v11.go`).
   * `UNIT`: `NULL` (vacío, dado que las etapas manejan unidades heterogéneas: visitas, eventos, órdenes).
2. **`SEMANTIC_DIRECTION`:**
   * Homologado estrictamente a los 3 valores canónicos del catálogo:
     * `MÁS ALTO = MEJOR`
     * `MÁS BAJO = MEJOR`
     * `NEUTRAL / INFORMATIVO`
3. **`BASE` y `MEASUREMENT_WINDOW`:**
   * Todas las filas se cargarán con sus campos `BASE` y `MEASUREMENT_WINDOW` explícitos.
   * En las métricas asistidas se documenta explícitamente: *«Modelo de atribución asistida multi-touch con persistencia de touchpoint Brand a 7d / 30d / 90d»*.
   * En las métricas last-touch se documenta: *«Modelo de atribución de último clic directo (Last-Touch)»*.

---

## 2 · ¿Qué cuenta la vista del Embudo (`VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING`)?

### **Diagnóstico de Datos:**
La vista `VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING` contiene **todas las sesiones y conversiones del sitio desglosadas por `SCOPE_STRATEGY`** (`BRAND`, `PERFORMANCE` y `ORGANIC/DIRECT`):
* En Octubre 2026, los totales globales de la vista suman **1,734,392 visitas** y **6,410 órdenes totales**.

### **Filtro Oficial para el Embudo Brand:**
Para obtener el **Embudo Exclusivo de Brand**, la consulta debe filtrar por:
```sql
WHERE SCOPE_STRATEGY = 'BRAND'
```

Al aplicar este filtro en Octubre 2026, los números cuadran exactamente con el last-touch de Brand:
```
┌──────────────────┬───────────────────────┬──────────────────┬───────────────────┐
│ Visitas Brand    │ Agregados al Carrito  │ Inicios de Pago  │ Órdenes Brand     │
├──────────────────┼───────────────────────┼──────────────────┼───────────────────┤
│ **614,802**      │ **6,823**             │ **1,187**        │ **416**           │
└──────────────────┴───────────────────────┴──────────────────┴───────────────────┘
```
* **Texto para la BASE del Catálogo:**  
  *«Embudo de conversión de sesiones cuyo punto de entrada provino de campañas con estrategia Brand (SCOPE_STRATEGY = 'BRAND'): Visitas $\rightarrow$ Add-to-Cart $\rightarrow$ Checkout $\rightarrow$ Órdenes»*.

---

## 3 · Definición y Fórmula de `brand_pacing_pct`

### **Comportamiento en Snowflake (`GLD_BRAND_BUDGET`):**
* `PCT_SPENT` en `GLD_BRAND_BUDGET` almacena la fracción ($0.0 \text{ a } 1.0$) del **gasto acumulado total de la campaña vs su presupuesto total de campaña** (`ACTUAL_MEDIA_SPEND / BUDGET_NET`).
* Por ello, una campaña que inicia a finales de mes muestra un ratio bajo si se evalúa contra el presupuesto total.

### **Definición Oficial de la Métrica en Catálogo:**
1. **Unidad y Escala:** Se entrega en **Porcentaje (`%`) en escala 0 a 100** (multiplicando $\text{PCT\_SPENT} \times 100$, ej. $82.93\%$).
2. **Naturaleza del Pacing:** Es **Pacing Global de Campaña** (`campaign_lifecycle_pacing`).
3. **Fórmula en BASE:**  
   $$\text{PACING\_PCT} = \frac{\text{ACTUAL\_MEDIA\_SPEND}}{\text{BUDGET\_NET}} \times 100$$
4. **Regla de Semáforo para Campañas en Curso:**
   * Para no penalizar campañas que apenas inician, el semáforo en frontend debe ponderar los días transcurridos (`DAYS_IN_MONTH / DAYS_TOTAL`) o evaluar el semáforo sobre el avance temporal vs presupuesto ejecutado.

---

## 4 · Retiro de Metas y Escenarios Proyectados

* **Desestimación de Escenarios Proyectados:**
  * Conforme a la directriz del liderazgo de Paid Media, **no se modelan ni publican metas proyectadas a largo plazo**.
  * Se **eliminan formalmente del catálogo las filas `pacing_annual_30m` y `target_pacing_2030`**. El backend puede retirar esas consultas y componentes.
* **Seguimiento Real:**
  * Las métricas de Brand se analizan exclusivamente sobre la ejecución real de medios, atribución asistida y entrega táctica histórica.

---

## 5 · Matriz Definitiva de Filas Brand para el Catálogo

```
┌──────────────────────────────┬──────────────────────────────────────────────────────┬─────────┬────────┬────────┬─────────────────────────────────────────────┬────────────────────────────────────────────────────────────────────────────────────────────────────────┬──────────┬───────────────────────┬──────────────┬──────────────────────────────────────────────────┬─────────────────────────────┐
│ METRIC_KEY                   │ NAME                                                 │ SHAPE   │ FAMILY │ LAYER  │ SOURCE                                      │ BASE                                                                                                   │ UNIT     │ SEMANTIC_DIRECTION    │ MIN_GRAIN    │ DIMENSIONS                                       │ MEASUREMENT_WINDOW          │
├──────────────────────────────┼──────────────────────────────────────────────────────┼─────────┼────────┼────────┼─────────────────────────────────────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────┼──────────┼───────────────────────┼──────────────┼──────────────────────────────────────────────────┼─────────────────────────────┤
│ `brand_share_spend_platforms`│ Share de Inversión Brand (vs Plataformas Performance)│ scalar  │ media  │ GOLD   │ `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`    │ Inversión Brand dividida por la suma de Brand + Gasto Bruto Táctico de Plataformas (SPEND_BRAND / (SPEND_BRAND + GROSS_SPEND)) × 100│ %        │ NEUTRAL / INFORMATIVO │ month        │ ["mes"]                                          │ Mes calendario seleccionado │
│ `brand_share_spend_total`    │ Share de Inversión Brand (Consolidado Full-Funnel)   │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ Inversión Brand dividida por la Inversión Total Consolidada de Medios (COST_BRAND / (COST_BRAND + COST_PERF)) × 100   │ %        │ NEUTRAL / INFORMATIVO │ day          │ ["date"]                                         │ Mes calendario seleccionado │
│ `brand_assisted_revenue_30d` │ Ingresos Asistidos por Brand (Ventana 30 Días)       │ scalar  │ media  │ GOLD   │ `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`          │ Suma de facturación USD en órdenes con touchpoint Brand previo en ventana de 30 días (IS_BRAND_ASSISTED_30D = 1)       │ USD      │ MÁS ALTO = MEJOR      │ day          │ ["date", "plataforma", "estrategia"]             │ Mes calendario seleccionado │
│ `brand_influence_rate`       │ Tasa de Conversiones Influenciadas por Brand         │ scalar  │ media  │ GOLD   │ `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`          │ Porcentaje de órdenes totales del sitio que tuvieron al menos un touchpoint publicitario de Brand (hasta 90 días)     │ %        │ MÁS ALTO = MEJOR      │ day          │ ["date", "plataforma"]                           │ Mes calendario seleccionado │
│ `brand_assisted_orders_7d`   │ Órdenes Asistidas por Brand (Ventana 7 Días)         │ scalar  │ media  │ GOLD   │ `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`          │ Conteo de órdenes con interacción previa de Brand en los últimos 7 días naturales                                    │ órdenes  │ MÁS ALTO = MEJOR      │ day          │ ["date", "plataforma"]                           │ Mes calendario seleccionado │
│ `brand_assisted_orders_30d`  │ Órdenes Asistidas por Brand (Ventana 30 Días)        │ scalar  │ media  │ GOLD   │ `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`          │ Conteo de órdenes con interacción previa de Brand en los últimos 30 días naturales                                   │ órdenes  │ MÁS ALTO = MEJOR      │ day          │ ["date", "plataforma"]                           │ Mes calendario seleccionado │
│ `brand_assisted_orders_90d`  │ Órdenes Asistidas por Brand (Ventana 90 Días)        │ scalar  │ media  │ GOLD   │ `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`          │ Conteo de órdenes con interacción previa de Brand en los últimos 90 días naturales (máxima persistencia de ventana)   │ órdenes  │ MÁS ALTO = MEJOR      │ day          │ ["date", "plataforma"]                           │ Mes calendario seleccionado │
│ `brand_impressions`          │ Impresiones de Medios Brand                          │ scalar  │ media  │ GOLD   │ `FCT_BRAND_DETALLE`                         │ Suma de impresiones brutas entregadas en plataformas de Brand (Meta, Google, DV360, etc.)                             │ impr.    │ MÁS ALTO = MEJOR      │ day          │ ["date", "fuente", "campana", "subcampana"]      │ Mes calendario seleccionado │
│ `brand_cpm`                  │ Costo por Mil Impresiones Brand (CPM)                │ scalar  │ media  │ GOLD   │ `FCT_BRAND_DETALLE`                         │ Costo total en USD dividido por impresiones entregadas × 1,000                                                         │ USD      │ MÁS BAJO = MEJOR      │ day          │ ["date", "fuente", "campana"]                    │ Mes calendario seleccionado │
│ `brand_ctr`                  │ Click-Through Rate Brand (CTR)                       │ scalar  │ media  │ GOLD   │ `FCT_BRAND_DETALLE`                         │ Total de clics dividido por total de impresiones de Brand × 100                                                        │ %        │ MÁS ALTO = MEJOR      │ day          │ ["date", "fuente", "campana"]                    │ Mes calendario seleccionado │
│ `brand_cost_per_visit`       │ Costo por Visita Generada por Brand                  │ scalar  │ media  │ GOLD   │ `FCT_BRAND_DETALLE`                         │ Gasto total de Brand dividido por sesiones directas generadas                                                          │ USD      │ MÁS BAJO = MEJOR      │ day          │ ["date", "fuente"]                               │ Mes calendario seleccionado │
│ `brand_pacing_pct`           │ Pacing de Ejecución Presupuestal Brand               │ scalar  │ media  │ GOLD   │ `GLD_BRAND_BUDGET`                          │ Gasto ejecutado acumulado de la campaña dividido por su presupuesto neto total asignado × 100                          │ %        │ NEUTRAL / INFORMATIVO │ month        │ ["mes", "campana_id", "campana_name"]            │ Mes calendario seleccionado │
│ `brand_funnel_journey`       │ Embudo de Conversión Asistido por Brand              │ flow    │ media  │ GOLD   │ `VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING`│ Etapas del embudo de tráfico proveniente de campañas de Brand (SCOPE_STRATEGY = 'BRAND'): Visitas $\rightarrow$ ATC $\rightarrow$ Check $\rightarrow$ Buy│          │ MÁS ALTO = MEJOR      │ day          │ ["date", "plataforma", "campana"]                │ Mes calendario seleccionado │
│ `brand_lift_ad_recall`       │ Lift en Recuerdo de Anuncio (Ad Recall Lift)         │ scalar  │ media  │ GOLD   │ `FB_BRAND_LIFT`                             │ Incremento porcentual en puntos porcentuales (pp) en recuerdo de anuncio reportado por Meta Brand Lift Study           │ pp       │ MÁS ALTO = MEJOR      │ month        │ ["mes", "trimestre_fiscal"]                      │ Mes calendario seleccionado │
│ `brand_lift_favorability`    │ Lift en Favorabilidad de Marca                       │ scalar  │ media  │ GOLD   │ `FB_BRAND_LIFT`                             │ Incremento porcentual en puntos porcentuales (pp) en favorabilidad de marca reportado por Meta Brand Lift Study        │ pp       │ MÁS ALTO = MEJOR      │ month        │ ["mes", "trimestre_fiscal"]                      │ Mes calendario seleccionado │
│ `brand_lift_purchase_intent` │ Lift en Intención de Compra (Purchase Intent)        │ scalar  │ media  │ GOLD   │ `FB_BRAND_LIFT`                             │ Incremento porcentual en puntos porcentuales (pp) en intención de compra reportado por Meta Brand Lift Study           │ pp       │ MÁS ALTO = MEJOR      │ month        │ ["mes", "trimestre_fiscal"]                      │ Mes calendario seleccionado │
│ `revenue_brand`              │ Venta Directa Last-Touch Brand                       │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ Facturación en USD atribuida por modelo de último clic (last-touch) directo a canales Brand                            │ USD      │ NEUTRAL / INFORMATIVO │ day          │ ["date"]                                         │ Mes calendario seleccionado │
│ `orders_brand`               │ Órdenes Directas Last-Touch Brand                    │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ Conteo de órdenes atribuidas por modelo de último clic directo a canales Brand                                         │ órdenes  │ NEUTRAL / INFORMATIVO │ day          │ ["date"]                                         │ Mes calendario seleccionado │
│ `visits_brand`               │ Visitas Directas Last-Touch Brand                    │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ Sesiones registradas con punto de entrada directo en canales Brand                                                     │ visitas  │ NEUTRAL / INFORMATIVO │ day          │ ["date"]                                         │ Mes calendario seleccionado │
│ `mer_brand`                  │ MER Last-Touch Brand (Rev / Spend Brand)             │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ Facturación directa Brand dividida por Inversión en Brand (informativo, no se evalúa con umbrales de performance)      │ x        │ NEUTRAL / INFORMATIVO │ day          │ ["date"]                                         │ Mes calendario seleccionado │
│ `cvr_brand`                  │ Conversión Last-Touch Brand                          │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ Tasa de conversión de último clic directo en canales Brand (Órdenes Brand / Visitas Brand × 100)                       │ %        │ NEUTRAL / INFORMATIVO │ day          │ ["date"]                                         │ Mes calendario seleccionado │
└──────────────────────────────┴──────────────────────────────────────────────────────┴─────────┴────────┴────────┴─────────────────────────────────────────────┴────────────────────────────────────────────────────────────────────────────────────────────────────────┴──────────┴───────────────────────┴──────────────┴──────────────────────────────────────────────────┴─────────────────────────────┘
```
