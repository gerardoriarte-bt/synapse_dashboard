# Catálogo de UA MX v4.5 · entrega de datos · 2026-12-01

**Registrado tal como llegó** (`CATALOGO_Y_ESPECIFICACION_TECNICA_UA_MX_FRONTEND (8).md`). Contesta `docs/MENSAJE-2026-12-01-datos-catalogo-ua-mx-v4.4.md`. **Sin medir todavía**: lo que hay que comprobar está en §1 de `docs/BITACORA-2026-12-01.md`.

---

# Catálogo y Especificación Técnica de Métricas — Under Armour México (UA MX)
**Documento Maestro para Frontend, Producto, Performance Media & Synapse_UA**  
**Fecha:** Diciembre 2026 | **Versión:** 4.5 Maestro Consolidada (Resolución Integral Auditorías v3.2 – v4.4, Respuestas Técnicas 2026-12-01, Mapeo Go Backend, Guía Anti-Reprocesos)  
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

### Premisas Clave de Negocio y Métricas Trailing 12M (TTM):
1. **FY27 ($14M USD) — Consolidación Operativa y Rentabilidad de Caja:** Los datos de Abril–Noviembre 2026 muestran que FY27 debe modelarse con una meta anual de **$14.0M USD**, enfocándose en CRO, control de margen unitario (`GPT > $40 USD`) y eficiencia de pauta (`MER > 4.67x`).
2. **Estrategia Full-Funnel ($3.0M USD en FY27):**
   - **Brand / Upper-Funnel (64.4% / $1.932M USD anual):** Creación de demanda, reconocimiento de marca (Brand Equity) y consideración.
   - **Performance / Lower-Funnel (35.6% / $1.068M USD anual):** Captura de demanda, retargeting y conversión directa.
3. **Escalamiento Progresivo a FY31 ($30M USD):** Crecimiento escalonado del ~21% anual acompañado de expansión de catálogo e inventario (desde ~$28M MSRP en FY27 hasta ~$50M MSRP en FY31).
4. **Métricas de Trailing 12M (TTM) Oficiales en Snowflake (`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`):**
   - `REVENUE_TRAILING_12M_USD`: Venta real acumulada en los últimos 12 meses móviles (ej. Octubre 2026 = **$13,383,329 USD**; Noviembre 2026 = **$13,215,482 USD**).
   - `SPEND_TRAILING_12M_USD`: Inversión publicitaria acumulada en los últimos 12 meses móviles (ej. Noviembre 2026 = **$2,094,766 USD**).
   - `MER_TRAILING_12M`: Ratio de retorno consolidado de los últimos 12 meses móviles (ej. Noviembre 2026 = **6.31x**).
   - `PACING_FY_ANNUAL_PCT`: Porcentaje de avance de los últimos 12 meses móviles respecto a la meta del Año Fiscal en curso (ej. Octubre 2026 = **95.6%** vs $14.0M FY27).
   - `PACING_ANNUAL_30M_PCT`: Porcentaje de avance de los últimos 12 meses móviles respecto a la meta final de $30M USD en FY31 (ej. Octubre 2026 = **44.61%** vs $30.0M).

---

## 2. Respuesta Oficial y Exhaustiva al Requerimiento de Frontend v4.4 (2026-12-01)

Apreciado equipo de Frontend y Producto, confirmamos la resolución de cada uno de los puntos auditados contra `d1922808`:

### 2.1. Resolución de las Tres Columnas que Cambiaron

#### 1. `BUDGET_ADS_FY27_USD` y `PACING_ADS_FY27_PCT`
* **Causa del cambio:** Se conectó la vista mensual con la suma de `BUDGET_TARGET` proveniente de la planeación táctica directa de plataformas publicitarias (**$75,974 USD** en Octubre).
* **Definición y Mapeo Oficial para la UI:**
  * **Para el Panel de Campañas de Performance / Medios Tácticos (Plataformas):**
    - **Presupuesto Planificado de Plataformas:** **`$75,974 USD`** (`BUDGET_ADS_FY27_USD`).
    - **Gasto Bruto Real de Plataformas:** **`$55,936 USD`** (`SPEND_PERF_PLATFORMS` / `GROSS_SPEND`).
    - **Pacing Táctico Real de Medios:** $\frac{\$55,936}{\$75,974} = \mathbf{73.6\%}$ (Ejecución dentro de presupuesto).
  * **Para el Cockpit Ejecutivo / P&L Consolidado (Brand + Performance):**
    - **Presupuesto Anualizado Total FY27:** **`$3,000,000 USD`** (~$225,000 – $250,000 USD/mes).
    - **Inversión Total Consolidada Real:** **`$213,404.98 USD`** en Octubre (`TOTAL_AD_SPEND`).
    - **Pacing Consolidado Real vs Plan P&L:** $\frac{\$213,404.98}{\$225,000} = \mathbf{94.8\%}$.
* **Regla Backend Go:** En la tarjeta de *Presupuesto de Campañas*, comparar `SPEND_PERF_PLATFORMS` ($55,936 USD) contra `BUDGET_ADS_FY27_USD` ($75,974 USD). En la tarjeta de *P&L Consolidado*, mostrar `TOTAL_AD_SPEND` ($213,404.98 USD).

---

#### 2. `TARGET_REVENUE_FY27_USD` vs Meta Anual FY27 ($14.0M USD)
* **¿Por qué los 9 meses de FY27 suman $7,656,784 USD?:**
  * `TARGET_REVENUE_FY27_USD` refleja el presupuesto operativo mensual base estacionalizado (histórico piso) cargado en `REV_TARGET` ($397,553 USD en Octubre).
  * La **Meta Estratégica Oficial de Escalamiento FY27 es $14.0M USD**, cuya distribución estacional concentra el 45% del volumen anual en Q3 y Q4 (Buen Fin, Black Friday, Cyber Week y Temporalidad Navideña).
* **Solución de Pacing en UI:**
  * **Pacing Mensual Operativo:** `PACING_REVENUE_FY27_PCT` ($648,106 / $397,553 = **163.0%** en Octubre).
  * **Pacing Anual Estratégico (Trailing 12M):** `PACING_FY_ANNUAL_PCT` (**95.6%** en Octubre vs los $14M USD del año fiscal).
  * **Pacing North Star 2030 (Trailing 12M):** `PACING_ANNUAL_30M_PCT` (**44.61%** en Octubre vs los $30M USD de FY31).

---

#### 3. `BOUNCE_RATE_PAID_PCT` y `BOUNCE_RATE_TOTAL_PCT`
* **Confirmación de Datos:** En `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`, los rebotes se alimentan de las sesiones de Adobe Analytics:
  * **Octubre 2026:** `BOUNCE_RATE_PAID_PCT` = **17.13%**, `BOUNCE_RATE_TOTAL_PCT` = **30.37%**.
  * **Noviembre 2026:** `BOUNCE_RATE_PAID_PCT` = **23.72%**, `BOUNCE_RATE_TOTAL_PCT` = **30.73%**.
* La columna está 100% populada y validada en Snowflake para consumo en el panel de tráfico.

---

### 2.2. Resolución de Pendientes Anteriores

1. **Doble conteo en `GLD_PAID_MEDIA` ($52,946.58 en Octubre):**
   * **Diagnóstico:** `GLD_PAID_MEDIA` combina filas de `CONSOLIDADA` y de `BRAND_DETALLE_ONLY`. Cuando la campaña proviene de agencias de Brand (Logan, MGID, Dailymotion, TapTap, RTB House), `CONSOLIDADA` almacena el nombre largo de campaña en `FUENTE`, mientras que `BRAND_DETALLE_ONLY` almacena el nombre limpio del vendor.
   * **Filtro SQL Recomendado para Synapse Console:**
     ```sql
     SELECT 
         CASE 
             WHEN FUENTE LIKE 'MEXICO|BRAND|%' THEN SPLIT_PART(SPLIT_PART(FUENTE, '-', 2), '-', 1)
             ELSE COALESCE(FUENTE, 'Otras Plataformas')
         END AS PLATAFORMA_LIMPIA,
         SCOPE_STRATEGY,
         SUM(COST_USD) AS SPEND_USD,
         SUM(VISITAS) AS VISITAS,
         SUM(ORDENES_VENDIDAS) AS ORDENES,
         SUM(INGRESOS_USD) AS REVENUE_USD
     FROM DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_PAID_MEDIA
     WHERE DATE_TRUNC('month', DATE) = '2026-10-01'
       AND SOURCE_TABLE = 'CONSOLIDADA'  -- Filtro que elimina la duplicidad con BRAND_DETALLE_ONLY
     GROUP BY 1, 2
     ORDER BY SPEND_USD DESC;
     ```

2. **Unificación de Clave: `target_pacing_2030` vs `pacing_annual_30m`:**
   * La clave canónica y oficial es **`pacing_annual_30m`**.
   * `target_pacing_2030` se mantiene como alias compatible. El frontend debe llamar `pacing_annual_30m`.

3. **Período de Calibración de `MMM_RESULTS_CHANNELS`:**
   * Cubre **Abril 2024 a Noviembre 2026 (138 semanas continuas de datos históricos full-funnel)**.
   * Modela saturación Hill ($\alpha, \gamma$) y adstock decay ($\theta, \text{Half-Life}$) por canal publicitario.

4. **`MPC_2027_GOLD` en Pesos (MXN) vs Dólares (USD):**
   * La tabla institucional de planeación de Under Armour México se gestiona en **MXN (Pesos Mexicanos)**.
   * **Conversión a USD:** Aplicar el tipo de cambio oficial de cierre presupuestal: $\text{SALES\_VALUE\_USD} = \frac{\text{SALES\_VALUE\_MXN}}{18.55}$.

---

### 2.3. Respuestas a los Detalles del Documento

1. **Total de Métricas en el Catálogo:**
   * Se incluye formalmente **`pacing_fy_annual`** (`PACING_FY_ANNUAL_PCT`, `%`, `MÁS ALTO = MEJOR`), totalizando exactamente **66 métricas** en `SYNAPSE_METRIC_CATALOG`.
2. **Aclaración de Brand Share en Octubre:**
   * El gasto real de Brand en Octubre fue de **$157,469 USD**, lo que representa el **70.2%** del gasto real de ese mes (`BRAND_SHARE_PCT`). El **64.4%** ($1.932M / $3.0M) corresponde a la **meta de asignación anual del plan FY27**.
3. **Umbrales Semafóricos de `ratio_ltv_cac_360d`:**
   * **🟢 Saludable / Sostenible:** $\ge \mathbf{3.00x}$ (Benchmark Bain & Co. que cubre CAC + Costos Operativos + Margen).
   * **🎯 Meta Estratégica North Star 2030:** $\ge \mathbf{3.50x}$ (Objetivo de excelencia para FY31).
   * *La función de UI evalúa en verde cualquier valor $\ge 3.00x$.*
4. **Vigencia del Pronóstico de Inventario (`GLD_INVENTORY_FORECAST`):**
   * El modelo ML fue entrenado con corte al 12 de agosto de 2026 y proyecta **52 semanas hacia adelante (hasta Agosto 2027)**. Las curvas proyectadas (`FORECAST_UNITS`, `LOWER_BOUND`, `UPPER_BOUND`) corresponden a la demanda futura de las temporadas FW26 y SS27 y están completamente vigentes.
5. **Métrica `annual_active_buyers` (Compradores Activos Anuales):**
   * **Definición:** Conteo de clientes únicos con al menos 1 compra en los últimos 12 meses móviles (Trailing 12M).
   * **Consulta Snowflake:**
     ```sql
     SELECT COUNT(DISTINCT CLIENTE_ID) AS ANNUAL_ACTIVE_BUYERS
     FROM DB_BT_UA.BT_UA_CORE_MODEL.FCT_ORDENES_HEADER
     WHERE FECHA_ORDEN >= DATEADD('month', -12, '2026-11-30')
       AND ESTADO_ORDEN NOT IN ('CANCELLED', 'RETURNED');
     -- Valor auditado actual: ~66,450 compradores activos (Meta 2030: 140,000).
     ```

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

## 4. Mapeo Canónico de Columnas (Snowflake $\leftrightarrow$ Synapse Metric Key $\leftrightarrow$ Backend Go)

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

## 5. Guía de Operación y Consumo para el Equipo de Frontend (Anti-Reprocesos)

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
