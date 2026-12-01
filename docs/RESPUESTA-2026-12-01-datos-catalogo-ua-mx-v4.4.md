# Catálogo de UA MX v4.4 · entrega de datos · 2026-12-01

**Registrado tal como llegó** (`CATALOGO_Y_ESPECIFICACION_TECNICA_UA_MX_FRONTEND (7).md`). Contesta `docs/MENSAJE-2026-11-30-datos-catalogo-ua-mx-v4.3.md`. Lo medido contra él está en `docs/AUDITORIA-2026-12-01-catalogo-ua-mx-v4.4.md`.

---

# Catálogo y Especificación Técnica de Métricas — Under Armour México (UA MX)
**Documento Maestro para Frontend, Producto, Performance Media & Synapse_UA**  
**Fecha:** Noviembre 2026 | **Versión:** 4.4 Final Consolidada (Roadmap FY27-FY31, North Star Suite, Mapeo Go Backend, Guía de Consumo Anti-Reprocesos)  
**Ambiente Snowflake:** `DB_BT_UA.BT_UA_MART_ANALYTICS`  
**Roles Autorizados de Consumo:** `RL_BT_UA_BI`, `RL_BT_UA_TRANSFORM`, `SYNAPSE_APP_ROLE` (Usuario de Servicio de Synapse)

---

## 1. Contexto Estratégico y Calendario Fiscal UA (Abril – Marzo)

El año fiscal de Under Armour opera de **1 de Abril a 31 de Marzo**:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│            UNDER ARMOUR MÉXICO — ROADMAP FISCAL DE ESCALAMIENTO FY27 - FY31 (ABRIL - MARZO)            │
├─────────┬──────────────────┬──────────────┬──────────────────┬──────────────────┬──────────────────────┤
│ Año     │ Meta Revenue     │ Spend Total  │ Spend Brand      │ Spend Perf.      │ MER Objetivo         │
│ Fiscal  │ Anual (USD)      │ (Brand+Perf) │ (Upper 64.4%)    │ (Lower 35.6%)    │ Blended (Rev/Ads)    │
├─────────┼──────────────────┼──────────────┼──────────────────┼──────────────────┼──────────────────────┤
│ FY27    │ $14,000,000 USD  │ $3,000,000   │ $1,932,000 USD   │ $1,068,000 USD   │ 4.67x (Consolidación)│
│ FY28    │ $17,000,000 USD  │ $3,450,000   │ $2,140,000 USD   │ $1,310,000 USD   │ 4.93x (Expansión App)│
│ FY29    │ $21,000,000 USD  │ $4,000,000   │ $2,400,000 USD   │ $1,600,000 USD   │ 5.25x (Market Share) │
│ FY30    │ $25,500,000 USD  │ $4,600,000   │ $2,620,000 USD   │ $1,980,000 USD   │ 5.54x (Fidelización) │
│ FY31    │ $30,000,000 USD  │ $5,200,000   │ $2,860,000 USD   │ $2,340,000 USD   │ 5.77x (Meta 2030/31) │
└─────────┴──────────────────┴──────────────┴──────────────────┴──────────────────┴──────────────────────┘
```

### Premisas Clave de Negocio y Alineación de Métricas Trailing 12M:
1. **FY27 ($14M USD) — Consolidación Operativa y Rentabilidad de Caja:** Los datos de Abril–Noviembre 2026 muestran que FY27 debe modelarse con una meta anual de **$14.0M USD**, enfocándose en CRO, control de margen unitario (`GPT > $40 USD`) y eficiencia de pauta (`MER > 4.67x`).
2. **Estrategia Full-Funnel ($3.0M USD en FY27):**
   - **Brand / Upper-Funnel (64.4% / $1.932M USD):** Creación de demanda, reconocimiento de marca (Brand Equity) y consideración.
   - **Performance / Lower-Funnel (35.6% / $1.068M USD):** Captura de demanda, retargeting y conversión directa.
3. **Escalamiento Progresivo a FY31 ($30M USD):** Crecimiento escalonado del ~21% anual acompañado de expansión de profundidad de catálogo e inventario (desde ~$28M MSRP en FY27 hasta ~$50M MSRP en FY31).
4. **Métricas de Trailing 12M (TTM) Oficiales en Snowflake (`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`):**
   - `REVENUE_TRAILING_12M_USD`: Venta real acumulada en los últimos 12 meses móviles (ej. Noviembre 2026 = **$13,215,482 USD**).
   - `SPEND_TRAILING_12M_USD`: Inversión publicitaria acumulada en los últimos 12 meses móviles (ej. Noviembre 2026 = **$2,094,766 USD**).
   - `MER_TRAILING_12M`: Ratio de retorno consolidado de los últimos 12 meses móviles (ej. Noviembre 2026 = **6.31x**).
   - `PACING_FY_ANNUAL_PCT`: Porcentaje de avance de los últimos 12 meses móviles respecto a la meta del Año Fiscal en curso (ej. Noviembre 2026 = **94.4%** vs $14.0M FY27).
   - `PACING_ANNUAL_30M_PCT`: Porcentaje de avance de los últimos 12 meses móviles respecto a la meta final de $30M USD en FY31 (ej. Noviembre 2026 = **44.05%** vs $30.0M).

---

## 2. Resoluciones de Auditoría Definitivas (v3.2, v4.1, v4.2 y v4.3)

### 1. Inversión Publicitaria y ROAS (`spend`, `roas_paid`, `GROSS_SPEND`)
* **`TOTAL_AD_SPEND` ($224,312 USD en Octubre 2026):** Inversión total consolidada de pauta (**Brand 64.4% [$157,469 USD] + Performance 35.6% [$66,843 USD]**) proveniente de `COSTOS_CAMPANAS`. Se utiliza para medir la rentabilidad global del negocio (`MER_TOTAL` = $648,106 / $224,312 = **2.89x**, `POAS`, `CM3`). Clave Synapse: `spend`.
* **`SPEND_PERFORMANCE` ($66,843 USD en Octubre 2026):** Inversión neta asignada específicamente al canal de Performance en `COSTOS_CAMPANAS`. Genera `ROAS_PAID` = $383,053 / $66,843 = **5.73x**. Clave Synapse: `perf_spend_total`.
* **`SPEND_BRAND` ($157,469 USD en Octubre 2026):** Inversión asignada a Upper-Funnel/Brand en `COSTOS_CAMPANAS`. Clave Synapse: `brand_spend_total`.
* **`GROSS_SPEND` / `SPEND_PERF_PLATFORMS` ($55,936 USD en Octubre 2026):** Inversión bruta reportada por las APIs de plataformas publicitarias (Meta Ads, Google Ads, Criteo, TikTok, etc.) dentro de `GLD_ECOMM_DAILY_PERFORMANCE`. Genera `ROAS_PAID_PLATFORMS` = $383,050 / $55,936 = **6.85x**. Clave Synapse: `perf_spend_platforms`.

### 2. Rebotes de Pauta y de Sitio (`bounce_rate_paid`, `bounce_rate_total`)
* Se conectó `GLD_ECOMM_DAILY_PERFORMANCE` (Adobe Analytics) como fuente oficial de tráfico y rebotes:
  - **Septiembre 2026:** Rebotes Paid = 96,854 / Visitas Paid = 574,947 $\rightarrow$ **16.85%**. Rebote Sitio Total: **16.85%**.
  - **Octubre 2026:** Rebotes Paid = 95,237 / Visitas Paid = 555,845 $\rightarrow$ **17.13%**. Rebote Sitio Total: **17.13%**.
  - **Noviembre 2026:** Rebotes Paid = 240,322 / Visitas Paid = 1,013,103 $\rightarrow$ **23.72%**. Rebote Sitio Total: **23.72%**.

### 3. Estandarización al 100% de `SEMANTIC_DIRECTION` y `UNIT`
* El 100% de las 66 métricas en `SYNAPSE_METRIC_CATALOG` está catalogado con `BASE` no nulo, `UNIT` explícito y `SEMANTIC_DIRECTION` normalizado en español:
  - `MÁS ALTO = MEJOR` (44 métricas)
  - `MÁS BAJO = MEJOR` (6 métricas)
  - `NEUTRAL / INFORMATIVO` (16 métricas)

### 4. Regla Formal de Intervalos de Semaforización (Bordes Inclusivos)
* **🟢 Saludable / Óptimo:** $[\text{Umbral Verde}, \infty)$ $\rightarrow$ **Inclusivo por la izquierda**. Un valor exacto de `3.00x` en LTV/CAC o `4.50x` en MER se evalúa y renderiza como **Verde**.
* **🟡 Alerta / Aceptable:** $[\text{Umbral Amarillo}, \text{Umbral Verde})$.
* **🔴 Crítico / Mal:** $(-\infty, \text{Umbral Amarillo})$.

---

## 3. Matriz Metodológica Exhaustiva de Semaforización

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│               MATRIZ METODOLÓGICA DE SEMAFORIZACIÓN — UNDER ARMOUR MÉXICO (D2C APPAREL)                │
├─────────────────────┬──────────────┬──────────────┬──────────────┬─────────────────────────────────────┤
│ Indicador Clave     │ 🔴 Crítico   │ 🟡 Aceptable │ 🟢 Saludable │ Metodología / Benchmark de Industria│
│                     │ (Mal)        │ (Alerta)     │ (Óptimo)     │ y Justificación de Negocio          │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `ltv_cac_ratio`     │ < 1.50x      │ 1.50x – 2.99x│ ≥ 3.00x      │ **Bain & Co. Unit Economics Model** │
│ (360 Días)          │              │              │              │ • <1.5x: Destrucción neta de valor. │
│                     │              │              │              │ • 1.5–3.0x: Sostenible con mejora.  │
│                     │              │              │              │ • ≥3.0x: Crecimiento rentable.      │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `poas_blended`      │ < 1.50x      │ 1.50x – 1.99x│ ≥ 2.00x      │ **Profit on Ad Spend Framework**    │
│                     │              │              │              │ Con margen bruto ~55%, POAS ≥ 2.0x  │
│                     │              │              │              │ garantiza que por cada $1 de ads    │
│                     │              │              │              │ quedan $2 de margen comercial.      │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `mer_total`         │ < 3.50x      │ 3.50x – 4.49x│ ≥ 4.50x      │ **D2C Marketing Efficiency Curve**  │
│ (Blended)           │              │              │              │ Un MER ≥ 4.5x implica que el gasto  │
│                     │              │              │              │ publicitario representa <22% del    │
│                     │              │              │              │ revenue total, permitiendo caja.    │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `cm3_margin_pct`    │ < 12.0%      │ 12.0% – 17.9%│ ≥ 18.0%      │ **Retail Contribution Margin Model**│
│                     │              │              │              │ CM3 ≥ 18% es el estándar de marcas  │
│                     │              │              │              │ globales para cubrir costos fijos.  │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `gpt_total`         │ < $25.00 USD │ $25 – $39.99 │ ≥ $40.00 USD │ **Unit Margin per Transaction**     │
│                     │              │              │              │ Con AOV ~$95-$105 y CPA ~$20-$25,   │
│                     │              │              │              │ GPT ≥ $40 asegura margen post-ads.  │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `rpv_total`         │ < $1.00 USD  │ $1.00 – $1.49│ ≥ $1.50 USD  │ **CRO Monetization Benchmark**      │
│                     │              │              │              │ RPV = CVR (~2.0%) × AOV (~$95).     │
│                     │              │              │              │ ≥ $1.50 cubre un CPC medio de $0.25.│
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `cvr_total`         │ < 0.60%      │ 0.60% – 0.89%│ ≥ 0.90%      │ **E-Commerce Conversion Rate MX**   │
│                     │              │              │              │ Meta de escalamiento 2030: ≥ 1.00%. │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `atc_rate`          │ < 6.00%      │ 6.00% – 9.99%│ ≥ 10.00%     │ **Add-to-Cart Intent Benchmark**    │
│                     │              │              │              │ Mide la intención y atractivo PDP.  │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `cart_completion`   │ < 4.00%      │ 4.00% – 5.99%│ ≥ 6.00%      │ **Product Add to Order Conversion** │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `roas_paid`         │ < 3.00x      │ 3.00x – 3.99x│ ≥ 4.00x      │ **Paid Performance Target**         │
│ (Last-Click Directo)│              │              │              │ Retorno directo en Google/Meta Ads. │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `cpa_blended`       │ > $35.00 USD │ $25.01 – $35 │ ≤ $25.00 USD │ **Admissible Cost per Acquisition** │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `cpa_paid`          │ > $30.00 USD │ $20.01 – $30 │ ≤ $20.00 USD │ **Paid Performance CPA Target**     │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `bounce_rate_paid`  │ > 35.00%     │ 25.01% – 35% │ ≤ 25.00%     │ **Paid Traffic Quality Index**      │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `ncac_registrados`  │ > $45.00 USD │ $30.01 – $45 │ ≤ $30.00 USD │ **New Customer Acquisition Cost**   │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `ltv_registrados`   │ < $80.00 USD │ $80 – $109.99│ ≥ $110.00 USD│ **Customer Lifetime Value (12M)**   │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `promo_dependency`  │ > 45.00%     │ 25.01% – 45% │ ≤ 25.00%     │ **Brand Equity & Price Erosion**    │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `pacing_revenue_fy27│ < 85.0%      │ 85.0% – 94.9%│ ≥ 95.0%      │ **Pacing de Cumplimiento Mensual**  │
└─────────────────────┴──────────────┴──────────────┴──────────────┴─────────────────────────────────────┘
```

---

## 4. Mapeo de Columnas (Snowflake $\leftrightarrow$ Synapse Metric Key $\leftrightarrow$ Backend Go)

| Métrica | Synapse Metric Key | Columna Snowflake (`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` / `DAILY`) | Columna Backend Go (`queries.go`) | Tipo de Dato |
|---|---|---|---|---|
| **Venta Total Ecom** | `revenue` | `TOTAL_REVENUE` | `TOTAL_REVENUE` / `REVENUE` | `NUMBER(38,2)` |
| **Órdenes Totales** | `orders` | `TOTAL_ORDERS` | `TOTAL_ORDERS` / `ORDERS` | `NUMBER(38,0)` |
| **Visitas / Sesiones** | `sessions` | `TOTAL_SESSIONS` | `TOTAL_SESSIONS` / `VISITS` | `NUMBER(38,0)` |
| **Inversión Total Ads** | `spend` | `TOTAL_AD_SPEND` | `TOTAL_AD_SPEND` / `SPEND` | `NUMBER(38,2)` |
| **Inversión Brand (64%)** | `brand_spend_total` | `SPEND_BRAND` | `SPEND_BRAND` | `NUMBER(38,2)` |
| **Inversión Perf (36%)** | `perf_spend_total` | `SPEND_PERFORMANCE` | `SPEND_PERFORMANCE` | `NUMBER(38,2)` |
| **Inversión Plataformas** | `perf_spend_platforms`| `SPEND_PERF_PLATFORMS` / `GROSS_SPEND` | `GROSS_SPEND` | `NUMBER(38,2)` |
| **Venta Atribuida Paid**| `revenue_paid` | `REV_PAID` | `REV_PAID` | `NUMBER(38,2)` |
| **Órdenes Paid** | `orders_paid` | `ORDERS_PAID` | `ORDERS_PAID` | `NUMBER(38,0)` |
| **Tráfico Paid** | `visits_paid` | `VISITS_PAID` | `VISITS_PAID` | `NUMBER(38,0)` |
| **Rebotes Paid (%)** | `bounce_rate_paid` | `BOUNCE_RATE_PAID_PCT` | `BOUNCE_RATE_PAID` | `NUMBER(38,2)` |
| **ROAS Paid (Costos)** | `roas_paid` | `ROAS_PAID` | `ROAS_PAID` | `FLOAT` |
| **ROAS Paid (Plataformas)**| `roas_paid_platforms`| `ROAS_PAID_PLATFORMS` | `ROAS_PAID_PLATFORMS` | `FLOAT` |
| **MER Total (Blended)** | `mer_total` | `MER_TOTAL` | `MER_TOTAL` | `NUMBER(38,2)` |
| **GPT (Unit Margin)** | `gpt_total` | `GPT_USD` | `GPT_USD` | `NUMBER(38,2)` |
| **GPOT (Cash Margin)** | `gpot_total` | `GPOT_USD` | `GPOT_USD` | `NUMBER(38,2)` |
| **POAS (Profit on Ads)**| `poas_blended` | `POAS_RATIO` | `POAS_RATIO` | `NUMBER(38,2)` |
| **CM1 Margen Bruto** | `cm1_margin` | `CM1_GROSS_PROFIT` | `CM1_GROSS_PROFIT` | `NUMBER(38,2)` |
| **CM2 Margen Neto Fees**| `cm2_margin` | `CM2_PROFIT_AFTER_FEES` | `CM2_PROFIT_AFTER_FEES` | `NUMBER(38,2)` |
| **CM3 Contribución USD**| `cm3_contribution` | `CM3_CONTRIBUTION_MARGIN_USD` | `CM3_CONTRIBUTION_MARGIN_USD` | `NUMBER(38,2)` |
| **CM3 Margen (%)** | `cm3_margin_pct` | `CM3_MARGIN_PCT` | `CM3_MARGIN_PCT` | `NUMBER(38,2)` |
| **Precio Promedio (AUR)**| `aur_total` | `AUR_TOTAL` | `AUR_TOTAL` | `NUMBER(38,2)` |
| **LTV a 360 Días** | `ltv_360d` | `LTV_360D` | `LTV_360D` | `NUMBER(38,2)` |
| **Ratio LTV/CAC 360D** | `ratio_ltv_cac_360d`| `RATIO_LTV_CAC_360D` | `RATIO_LTV_CAC_360D` | `NUMBER(38,2)` |
| **Pacing Anual $30M USD**| `pacing_annual_30m`| `PACING_ANNUAL_30M_PCT` | `PACING_ANNUAL_30M_PCT` | `NUMBER(38,2)` |
| **Pacing Año Fiscal Actual**| `pacing_fy_annual`| `PACING_FY_ANNUAL_PCT` | `PACING_FY_ANNUAL_PCT` | `NUMBER(38,1)` |

---

## 5. Respuestas Oficiales y Resoluciones de Requerimientos v4.3

### 1. Presupuesto (`BUDGET_TARGET`) y Pacing
* **Mensual:** En `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` en `BUDGET_ADS_FY27_USD` y `PACING_ADS_FY27_PCT`.
* **Diario:** En `GLD_ECOMM_DAILY_PERFORMANCE` en `BUDGET_TARGET`.
* **Decisiones:** Para decisiones ejecutivas de P&L consumir `TOTAL_AD_SPEND` ($224,312 USD en Octubre) y para el desglose táctico de plataformas de performance consumir `GROSS_SPEND` ($55,936 USD).

### 2. Inversión por Plataforma ($4.16 M vs $55,936 USD en Octubre)
* **Causa:** Conversión de moneda (MXN vs USD) y alcance:
  * `$224,312.07 USD` (Inversión total consolidada) $\times 18.55\text{ MXN/USD} =$ **`$4,160,988.85 MXN (~$4.16M MXN)`**.
  * `$55,936 USD` es el gasto directo reportado por plataformas de Performance en dólares.
* **Solución Frontend:** Mantener toda la interfaz en **USD** (Regla 3). El valor de pauta directa de plataformas en Octubre es **`$55,936 USD`** (`GROSS_SPEND`).

### 3. Fuentes de Métricas Avanzadas (MMM, Forecasts, ROAS Esperado)
* **MMM y ROAS Esperado por Canal:** SÍ existen en Snowflake en `DB_BT_UA.BT_UA_MART_ANALYTICS.MMM_RESULTS_CHANNELS` (`SPEND`, `ROAS_MODEL`, `ROAS_ADJUSTED`, `CONTRIBUTION_USD`, `BOOTSTRAP_P50`).
* **Forecast de Inventario Semanal:** SÍ existe en Snowflake en `DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_INVENTORY_FORECAST` (`FORECAST_UNITS`, `LOWER_BOUND`, `UPPER_BOUND`).
* **Planeación Comercial:** Disponible en `DB_BT_UA.BT_UA_MART_ANALYTICS.MPC_2027_GOLD`.

### 4. `category_mix`: Venta sin División (~11.27%)
* **Diagnóstico en `GLD_PRODUCTO_ANALYTICS`:** Footwear 50.6%, Apparel 30.0%, Sin División 11.3%, Accessories 8.1%.
* **Solución Frontend:** Sí se debe mostrar en los gráficos de desglose para que sume 100% con el Revenue total, renderizándose bajo el nombre **`"Otros / Tráfico General"`**.

### 5. Estado de Ingestas de Redes Sociales (Instagram y TikTok)
* **TikTok Ads & Meta Ads (Paid Media):** 100% activas y actualizadas al día (Noviembre 2026).
* **Social Orgánico Histórico:** Último post en Instagram el 1 de agosto de 2026; último video en TikTok el 5 de marzo de 2026.

---

## 6. Guía de Operación y Consumo para el Equipo de Frontend (Anti-Reprocesos)

### Regla 1: Consumo por Pestaña de Dashboard
- **Pestaña 1 (Executive Cockpit / Overview):** Consumir `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` y `GLD_ECOMM_DAILY_PERFORMANCE`.
- **Pestaña 2 (Métricas de Negocio 2030):** Consumir `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` (Trailing 12M, Pacing $30M, Cascada CM3) y `GLD_CUSTOMER_LTV_WINDOWS`.
- **Pestaña 3 (Producto & Inventario):** Consumir `GLD_PRODUCTO_ANALYTICS` y `GLD_INVENTORY_FORECAST`.
- **Pestaña 4 (Performance Campaigns & Medios):** Consumir `VENTAS_POR_PLATAFORMA_Y_ID_CLIENTE` y `MMM_RESULTS_CHANNELS`.

### Regla 2: Tratamiento Determinista de `NULL` vs `0`
- Los ratios calculados devolverán `NULL` si no hay denominador en lugar de un `0` artificial.
- El frontend debe renderizar `"—"` o `"N/A"` ante valores `NULL` y no graficar puntos en 0.

### Regla 3: Moneda y Formato
- **Moneda Unificada:** Todas las métricas monetarias están en **USD** (`$#,##0.00 USD` o `$#,##0 USD`).
- **Porcentajes:** `0.0%` o `0.00%`.
- **Ratios / Múltiplos:** `0.00x`.

### Regla 4: Mapeo de Semáforos en Componentes UI (Bordes Inclusivos)
```typescript
function getSemaphoreStatus(value: number, metricKey: string): 'GREEN' | 'YELLOW' | 'RED' {
  switch(metricKey) {
    case 'ltv_cac_ratio':
    case 'ratio_ltv_cac_360d':
      if (value >= 3.0) return 'GREEN';
      if (value >= 1.5) return 'YELLOW';
      return 'RED';
    case 'mer_total':
      if (value >= 4.5) return 'GREEN';
      if (value >= 3.5) return 'YELLOW';
      return 'RED';
    case 'poas_blended':
      if (value >= 2.0) return 'GREEN';
      if (value >= 1.5) return 'YELLOW';
      return 'RED';
    case 'cm3_margin_pct':
      if (value >= 18.0) return 'GREEN';
      if (value >= 12.0) return 'YELLOW';
      return 'RED';
    case 'aur_total':
      if (value >= 48.0) return 'GREEN';
      if (value >= 40.0) return 'YELLOW';
      return 'RED';
    case 'cpa_blended':
      if (value <= 25.0) return 'GREEN';
      if (value <= 35.0) return 'YELLOW';
      return 'RED';
    default:
      return 'GREEN';
  }
}
```

### Regla 5: Tooltips y Descripciones Pedagógicas en UI
Vincular el ícono de ayuda **(?)** al campo `Explicación en Lenguaje Natural` de cada métrica para que cualquier usuario de negocio pueda interpretar el indicador sin tecnicismos.
