# Datos especifica las filas del catálogo de la pestaña Brand · 2026-12-16

**Registrado tal como llegó** (`RESPUESTA_PESTANA_BRAND_CATALOGO_2026-12-16.md`). Contesta `MENSAJE-2026-12-16-datos-metricas-brand.md`. **Medida** en §2–§6 de `docs/AUDITORIA-2026-12-16-respuestas-de-datos-brand.md`: las filas están descritas y no cargadas; tres campos no cargarían como están, y el embudo y el pacing piden definición.

---

# Respuesta Técnica y Especificación de Filas de Catálogo para Pestaña Brand (UA MX)

**Para:** Equipo de Frontend & Producto (Synapse UA MX)  
**De:** José Rodríguez / Equipo de Datos  
**Ambiente:** `DB_BT_UA.BT_UA_MART_ANALYTICS`  
**Fecha:** 2026-12-16  

---

Hola equipo,

Excelente alineación. Nos alegra confirmar que reproducen todas las cifras. A continuación respondemos detalladamente a los cuatro puntos solicitados, incluyendo la especificación exacta de cada fila para `SYNAPSE_METRIC_CATALOG`, la separación de las dos métricas de Share, las tres definiciones metodológicas y el estatus de Brand Lift.

> **Nota de Gobernanza de Negocio:** Se desestima formalmente la meta de $30M USD y sus claves asociadas (`target_pacing_2030` / `pacing_annual_30m`) tras la revisión con el liderazgo de Paid Media. La única meta oficial y vigente para el pacing del año fiscal es **`pacing_fy_annual`** sobre el presupuesto del año fiscal en curso ($14.0M USD en FY27).

---

## 1 · Especificación de Filas para el Catálogo (`SYNAPSE_METRIC_CATALOG`)

Aquí tienen la definición formal completa de cada métrica para la pestaña Brand:

```
┌──────────────────────────────┬──────────────────────────────────────────────────────┬─────────┬────────┬────────┬─────────────────────────────────────────────┬──────────┬──────────────┬──────────────┬──────────────────────────────────────────────────┐
│ METRIC_KEY                   │ NAME                                                 │ SHAPE   │ FAMILY │ LAYER  │ SOURCE                                      │ UNIT     │ DIRECTION    │ MIN_GRAIN    │ DIMENSIONS                                       │
├──────────────────────────────┼──────────────────────────────────────────────────────┼─────────┼────────┼────────┼─────────────────────────────────────────────┼──────────┼──────────────┼──────────────┼──────────────────────────────────────────────────┤
│ `brand_share_spend_platforms`│ Share de Inversión Brand (vs Plataformas Performance)│ scalar  │ media  │ GOLD   │ `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`    │ %        │ NEUTRAL      │ month        │ ["mes"]                                          │
│ `brand_share_spend_total`    │ Share de Inversión Brand (Consolidado Full-Funnel)   │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ %        │ NEUTRAL      │ day          │ ["date"]                                         │
│ `brand_assisted_revenue_30d` │ Ingresos Asistidos por Brand (Ventana 30 Días)       │ scalar  │ media  │ GOLD   │ `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`          │ USD      │ MÁS ALTO     │ day          │ ["date", "plataforma", "estrategia"]             │
│ `brand_influence_rate`       │ Tasa de Conversiones Influenciadas por Brand         │ scalar  │ media  │ GOLD   │ `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`          │ %        │ MÁS ALTO     │ day          │ ["date", "plataforma"]                           │
│ `brand_assisted_orders_7d`   │ Órdenes Asistidas por Brand (Ventana 7 Días)         │ scalar  │ media  │ GOLD   │ `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`          │ órdenes  │ MÁS ALTO     │ day          │ ["date", "plataforma"]                           │
│ `brand_assisted_orders_30d`  │ Órdenes Asistidas por Brand (Ventana 30 Días)        │ scalar  │ media  │ GOLD   │ `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`          │ órdenes  │ MÁS ALTO     │ day          │ ["date", "plataforma"]                           │
│ `brand_assisted_orders_90d`  │ Órdenes Asistidas por Brand (Ventana 90 Días)        │ scalar  │ media  │ GOLD   │ `VW_PBI_BRAND_ATTRIBUTION_JOURNEY`          │ órdenes  │ MÁS ALTO     │ day          │ ["date", "plataforma"]                           │
│ `brand_impressions`          │ Impresiones de Medios Brand                          │ scalar  │ media  │ GOLD   │ `FCT_BRAND_DETALLE`                         │ impr.    │ MÁS ALTO     │ day          │ ["date", "fuente", "campana", "subcampana"]      │
│ `brand_cpm`                  │ Costo por Mil Impresiones Brand (CPM)                │ scalar  │ media  │ GOLD   │ `FCT_BRAND_DETALLE`                         │ USD      │ MÁS BAJO     │ day          │ ["date", "fuente", "campana"]                    │
│ `brand_ctr`                  │ Click-Through Rate Brand (CTR)                       │ scalar  │ media  │ GOLD   │ `FCT_BRAND_DETALLE`                         │ %        │ MÁS ALTO     │ day          │ ["date", "fuente", "campana"]                    │
│ `brand_cost_per_visit`       │ Costo por Visita Generada por Brand                  │ scalar  │ media  │ GOLD   │ `FCT_BRAND_DETALLE`                         │ USD      │ MÁS BAJO     │ day          │ ["date", "fuente"]                               │
│ `brand_pacing_pct`           │ Pacing de Ejecución Presupuestal Brand               │ scalar  │ media  │ GOLD   │ `GLD_BRAND_BUDGET`                          │ %        │ NEUTRAL      │ month        │ ["mes", "campana_id", "campana_name"]            │
│ `brand_funnel_journey`       │ Embudo de Conversión Asistido por Brand              │ funnel  │ media  │ GOLD   │ `VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING`│ flujo    │ MÁS ALTO     │ day          │ ["date", "plataforma", "campana"]                │
│ `brand_lift_ad_recall`       │ Lift en Recuerdo de Anuncio (Ad Recall Lift)         │ scalar  │ media  │ GOLD   │ `FB_BRAND_LIFT`                             │ pp       │ MÁS ALTO     │ month        │ ["mes", "trimestre_fiscal"]                      │
│ `brand_lift_favorability`    │ Lift en Favorabilidad de Marca                       │ scalar  │ media  │ GOLD   │ `FB_BRAND_LIFT`                             │ pp       │ MÁS ALTO     │ month        │ ["mes", "trimestre_fiscal"]                      │
│ `brand_lift_purchase_intent` │ Lift en Intención de Compra (Purchase Intent)        │ scalar  │ media  │ GOLD   │ `FB_BRAND_LIFT`                             │ pp       │ MÁS ALTO     │ month        │ ["mes", "trimestre_fiscal"]                      │
│ `revenue_brand`              │ Venta Directa Last-Touch Brand                       │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ USD      │ INFORMATIVO  │ day          │ ["date"]                                         │
│ `orders_brand`               │ Órdenes Directas Last-Touch Brand                    │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ órdenes  │ INFORMATIVO  │ day          │ ["date"]                                         │
│ `visits_brand`               │ Visitas Directas Last-Touch Brand                    │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ visitas  │ INFORMATIVO  │ day          │ ["date"]                                         │
│ `mer_brand`                  │ MER Last-Touch Brand (Rev / Spend Brand)             │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ x        │ INFORMATIVO  │ day          │ ["date"]                                         │
│ `cvr_brand`                  │ Conversión Last-Touch Brand                          │ scalar  │ media  │ GOLD   │ `GLD_ECOMM_METRICS_DAILY`                   │ %        │ INFORMATIVO  │ day          │ ["date"]                                         │
└──────────────────────────────┴──────────────────────────────────────────────────────┴─────────┴────────┴────────┴─────────────────────────────────────────────┴──────────┴──────────────┴──────────────┴──────────────────────────────────────────────────┘
```

---

## 2 · Separación de las Dos Claves de Share de Brand

Aceptamos 100% su propuesta. Ambas métricas son necesarias y complementarias:

1. **`brand_share_spend_platforms` (73.8% en Octubre / 35.5% en Noviembre):**
   * **BASE:** *«Inversión Brand dividida por la suma de Brand + Gasto Bruto Táctico de Plataformas de Performance (SPEND_BRAND / (SPEND_BRAND + GROSS_SPEND)). Mide el peso de Brand sobre la pauta directa de medios publicitarios».*
2. **`brand_share_spend_total` (70.2% en Octubre / 31.98% en Noviembre):**
   * **BASE:** *«Inversión Brand dividida por la Inversión Total Consolidada de Medios (COST_BRAND_CONSOLIDADO / (COST_BRAND_CONSOLIDADO + COST_PERFORMANCE_CONSOLIDADO)). Mide el peso de Brand sobre el P&L consolidado full-funnel».*

---

## 3 · Resolución de las Tres Definiciones

### 3.1 Unificación de `brand_influenced_orders` vs `brand_assisted_orders_90d`
* **Definición:** En el modelo de atribución de Under Armour, la ventana máxima de persistencia del touchpoint de Brand es de **90 días**. Por lo tanto, `IS_BRAND_INFLUENCED_CONVERSION = 1` equivale exactamente a la ventana de 90 días.
* **Acción:** La clave canónica para la serie de ventanas es **`brand_assisted_orders_90d`**. Para la tarjeta principal del KPI se utiliza **`brand_influence_rate`** (porcentaje de órdenes totales influenciadas).

### 3.2 Dónde está la Meta Anual del 64.4%
* **Origen de Negocio:** El **64.4%** es la meta anual estratégica de Brand para FY27 fijada por Under Armour ($1.932M Brand / $3.00M Presupuesto Total Anual).
* **Solución de Datos para el Frontend:** Para que no dependan de un hardcode en frontend, agregamos en la vista `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` la columna constante oficial:
  ```sql
  0.644 AS BRAND_TARGET_SHARE_ANNUAL_PCT -- (64.4%)
  ```
  Con esto pueden pintar la línea de referencia de meta en la gráfica de mix de inversión.

### 3.3 Regla de Semáforos para Métricas de Brand
* **Métricas Last-Touch Brand (`mer_brand`, `cvr_brand`, `revenue_brand`):** **SIN SEMÁFORO** (o `NEUTRAL / INFORMATIVO` en gris/azul neutro). Brand no busca conversión de último clic.
* **Umbrales para Asistidas, Share y Pacing:**
  * **`brand_influence_rate` (Tasa de Influencia):**
    * 🟢 **Saludable:** $\ge \mathbf{25.0\%}$
    * 🟡 **Alerta:** $\mathbf{15.0\% - 24.9\%}$
    * 🔴 **Bajo:** $< \mathbf{15.0\%}$
  * **`brand_pacing_pct` (Pacing Presupuestal Mensual):**
    * 🟢 **Óptimo:** $\mathbf{90.0\% - 105.0\%}$ (Ejecución en presupuesto)
    * 🟡 **Sub/Sobreejecución:** $\mathbf{75.0\% - 89.9\%}$ o $\mathbf{105.1\% - 115.0\%}$
    * 🔴 **Crítico:** $< \mathbf{75.0\%}$ o $> \mathbf{115.0\%}$

---

## 4 · Estatus del Estudio de Brand Lift

* **Situación:** El último estudio de Meta Brand Lift disponible en Snowflake corresponde a **Mayo 2026** (38 meses acumulados desde abril 2023).
* **Próximo Estudio:** El siguiente Brand Lift Study está programado para correr durante el cierre de temporada **FW26 (Enero 2027)**.
* **Comportamiento en UI:** Excelente decisión. La tarjeta debe renderizar el badge o tooltip indicando: *«Último estudio disponible: Mayo 2026 (Meta Brand Lift)»*.

---

Quedamos a su disposición para coordinar el despliegue del catálogo y las columnas en Snowflake.
