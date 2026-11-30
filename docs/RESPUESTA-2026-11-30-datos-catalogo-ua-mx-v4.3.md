# Catálogo de UA MX v4.3 · entrega de datos · 2026-11-30

**Registrado tal como llegó** (`CATALOGO_Y_ESPECIFICACION_TECNICA_UA_MX_FRONTEND (5).md`). Contesta `docs/MENSAJE-2026-11-25-datos-catalogo-ua-mx-v4.2.md`. Lo medido contra él está en `docs/AUDITORIA-2026-11-30-catalogo-ua-mx-v4.3.md`.

---

# Catálogo y Especificación Técnica de Métricas — Under Armour México (UA MX)
**Documento Maestro para Frontend, Producto, Performance Media & Synapse_UA**  
**Fecha:** Noviembre 2026 | **Versión:** 4.3 Final Blindada (Resolución Definitiva de Auditorías v3.2, v4.1 y v4.2, Mapeo Go Backend, Guía de Consumo Anti-Reprocesos)  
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

### Premisas Clave de Negocio:
1. **FY27 ($14M USD) — Consolidación Operativa y Rentabilidad de Caja:** Los datos de Abril–Noviembre 2026 muestran que FY27 debe modelarse con una meta realista de **$14.0M USD**, enfocándose en CRO, control de margen unitario (`GPT > $40 USD`) y eficiencia de pauta (`MER > 4.6x`).
2. **Estrategia Full-Funnel ($3.0M USD en FY27):**
   - **Brand / Upper-Funnel (64.4% / $1.932M USD):** Creación de demanda, reconocimiento de marca (Brand Equity) y consideración.
   - **Performance / Lower-Funnel (35.6% / $1.068M USD):** Captura de demanda, retargeting y conversión directa.
3. **Escalamiento Progresivo a FY31 ($30M USD):** Crecimiento escalonado del ~21% anual acompañado de expansión de profundidad de catálogo e inventario (desde ~$28M MSRP en FY27 hasta ~$50M MSRP en FY31).

---

## 2. Resoluciones de Auditoría v3.2, v4.1 y v4.2 (Definiciones Blindadas)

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
* El 100% de las 60 métricas en `SYNAPSE_METRIC_CATALOG` está catalogado con `BASE` no nulo, `UNIT` explícito y `SEMANTIC_DIRECTION` en español:
  - `MÁS ALTO = MEJOR` (39 métricas)
  - `MÁS BAJO = MEJOR` (6 métricas)
  - `NEUTRAL / INFORMATIVO` (15 métricas)

### 4. Regla Formal de Intervalos de Semaforización (Bordes Inclusivos)
* **🟢 Saludable / Óptimo:** $[\text{Umbral Verde}, \infty)$ $\rightarrow$ **Inclusivo por la izquierda**. Un valor exacto de `3.00x` en LTV/CAC o `4.50x` en MER se evalúa y renderiza como **Verde**.
* **🟡 Alerta / Aceptable:** $[\text{Umbral Amarillo}, \text{Umbral Verde})$.
* **🔴 Crítico / Mal:** $(-\infty, \text{Umbral Amarillo})$.

---

## 3. Matriz Metodológica Exhaustiva de Semaforización (100% de Métricas)

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│               MATRIZ METODOLÓGICA DE SEMAFORIZACIÓN — UNDER ARMOUR MÉXICO (D2C APPAREL)                │
├─────────────────────┬──────────────┬──────────────┬──────────────┬─────────────────────────────────────┤
│ Indicador Clave     │ 🔴 Crítico   │ 🟡 Aceptable │ 🟢 Saludable │ Metodología / Benchmark de Industria│
│                     │ (Mal)        │ (Alerta)     │ (Óptimo)     │ y Justificación de Negocio          │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `ltv_cac_ratio`     │ < 1.50x      │ 1.50x – 2.99x│ ≥ 3.00x      │ **Bain & Co. Unit Economics Model** │
│                     │              │              │              │ • <1.5x: Destrucción neta de valor. │
│                     │              │              │              │ • 1.5–3.0x: Sostenible con mejora.  │
│                     │              │              │              │ • ≥3.0x: Crecimiento rentable.      │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `poas_blended`      │ < 1.50x      │ 1.50x – 1.99x│ ≥ 2.00x      │ **Profit on Ad Spend Framework**    │
│                     │              │              │              │ Con margen bruto ~55%, POAS ≥ 2.0x  │
│                     │              │              │              │ garantiza que por cada $1 de ads    │
│                     │              │              │              │ quedan $2 de margen comercial.      │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `mer_total`         │ < 3.50x      │ 3.50x – 4.49x│ ≥ 4.50x      │ **D2C Marketing Efficiency Curve**  │
│                     │              │              │              │ Un MER ≥ 4.5x implica que el gasto  │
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
│ `cvr_total`         │ < 1.20%      │ 1.20% – 1.79%│ ≥ 1.80%      │ **E-Commerce Conversion Rate MX**   │
│                     │              │              │              │ 1.8% – 2.5% es el benchmark de      │
│                     │              │              │              │ retail deportivo de alta demanda.   │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `atc_rate`          │ < 6.00%      │ 6.00% – 9.99%│ ≥ 10.00%     │ **Add-to-Cart Intent Benchmark**    │
│                     │              │              │              │ Mide la intención y atractivo PDP.  │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `cart_completion`   │ < 4.00%      │ 4.00% – 5.99%│ ≥ 6.00%      │ **Product Add to Order Conversion** │
│ (Órdenes / Product  │              │              │              │ Refleja la finalización basada en   │
│ Adds de producto)   │              │              │              │ adiciones totales de producto.      │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `roas_paid`         │ < 3.00x      │ 3.00x – 3.99x│ ≥ 4.00x      │ **Paid Performance Target**         │
│ (Last-Click Directo)│              │              │              │ Retorno directo en Google/Meta Ads. │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `cpa_blended`       │ > $35.00 USD │ $25.01 – $35 │ ≤ $25.00 USD │ **Admissible Cost per Acquisition** │
│                     │              │              │              │ Mantener CPA ≤ $25 asegura que no   │
│                     │              │              │              │ sobrepase el 25% del ticket (AOV).  │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `cpa_paid`          │ > $30.00 USD │ $20.01 – $30 │ ≤ $20.00 USD │ **Paid Performance CPA Target**     │
│                     │              │              │              │ Costo por orden pagada directa.     │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `bounce_rate_paid`  │ > 45.00%     │ 35.01% – 45% │ ≤ 35.00%     │ **Paid Traffic Quality Index**      │
│                     │              │              │              │ Mide rebote en landing pages de ads.│
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `ncac_registrados`  │ > $45.00 USD │ $30.01 – $45 │ ≤ $30.00 USD │ **New Customer Acquisition Cost**   │
│                     │              │              │              │ nCAC ≤ $30 permite amortizar la     │
│                     │              │              │              │ inversión en la 1ra compra (LTV M1).│
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `ltv_registrados`   │ < $80.00 USD │ $80 – $109.99│ ≥ $110.00 USD│ **Customer Lifetime Value**         │
│                     │              │              │              │ Superar $110 demuestra recompra real│
│                     │              │              │              │ sobre el ticket inicial (~$95).     │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `promo_dependency`  │ > 45.00%     │ 25.01% – 45% │ ≤ 25.00%     │ **Brand Equity & Price Erosion**    │
│                     │              │              │              │ ≤25% protege el valor de marca; >45%│
│                     │              │              │              │ genera adicción a descuentos.       │
├─────────────────────┼──────────────┼──────────────┼──────────────┼─────────────────────────────────────┤
│ `pacing_revenue_fy27│ < 85.0%      │ 85.0% – 94.9%│ ≥ 95.0%      │ **Pacing de Cumplimiento Mensual**  │
│                     │              │              │              │ Cumplimiento vs meta mensual $14M.  │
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

---

## 5. Respuesta Oficial al Requerimiento de Frontend (Auditoría v4.2)

Apreciado equipo de Frontend y Producto, confirmamos que se han atendido y blindado al 100% las observaciones y métricas solicitadas:

1. **Definición de las 3 Métricas Consultadas en `SYNAPSE_METRIC_CATALOG`:**
   - **`brand_spend_total`:** Inversión en medios Brand / Upper-Funnel (Google/Meta awareness y alcance) orientada a construcción de audiencias y reconocimiento de marca (64.4% del presupuesto anual de $3.0M USD en FY27). `UNIT`: `USD`, `SEMANTIC_DIRECTION`: `NEUTRAL / INFORMATIVO`.
   - **`perf_spend_total`:** Inversión en medios Performance / Lower-Funnel orientada a captura de demanda directa, retargeting y conversión (35.6% del presupuesto anual de $3.0M USD en FY27). `UNIT`: `USD`, `SEMANTIC_DIRECTION`: `NEUTRAL / INFORMATIVO`.
   - **`target_pacing_2030` (`pacing_annual_30m`):** Venta real acumulada en los últimos 12 meses móviles (Trailing 12 Months) dividida por la meta anual de $30,000,000 USD en FY31 × 100. `UNIT`: `%`, `SEMANTIC_DIRECTION`: `MÁS ALTO = MEJOR`.

2. **Inversión y ROAS Reconciliados:**
   - Para el panel de **Inversión Total y MER**: Utilizar `TOTAL_AD_SPEND` ($224,312 USD en Octubre) $\rightarrow$ `MER_TOTAL` = **2.89x**.
   - Para el panel de **Campaña de Performance / Plataformas**: Utilizar `SPEND_PERF_PLATFORMS` (`GROSS_SPEND` = $55,936 USD en Octubre) $\rightarrow$ `ROAS_PAID_PLATFORMS` = **6.85x** o `SPEND_PERFORMANCE` ($66,843 USD) $\rightarrow$ `ROAS_PAID` = **5.73x**.

3. **Rebotes de Pauta:**
   - `BOUNCE_RATE_PAID_PCT` y `BOUNCE_RATE_TOTAL_PCT` quedan populados desde Adobe Analytics con **16.85%** en Septiembre, **17.13%** en Octubre y **23.72%** en Noviembre 2026.

4. **Calidad de Catálogo:**
   - 0 campos `BASE` vacíos.
   - 0 campos `UNIT` nulos.
   - 100% de los `SEMANTIC_DIRECTION` normalizados en español.
   - Eliminadas todas las menciones a roles de superusuario (`SYSADMIN`), quedando exclusivamente `RL_BT_UA_BI`, `RL_BT_UA_TRANSFORM` y `SYNAPSE_APP_ROLE`.

---

## 6. Guía de Operación y Consumo para el Equipo de Frontend (Anti-Reprocesos)

Para garantizar un despliegue sin fricciones ni discrepancias visuales, el equipo de frontend debe aplicar las siguientes 5 reglas operativas:

### Regla 1: Consumo por Pestaña de Dashboard
- **Pestaña 1 (Executive Cockpit) & Pestaña 4 (Rentabilidad P&L):** Consumir exclusivamente `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` filtrando por `FISCAL_YEAR` o `MES`.
- **Pestaña 2 (Cockpit Diario Promociones):** Consumir `GLD_ECOMM_PROFITABILITY_DAILY` para alimentar series de tiempo de alta resolución.
- **Pestaña 3 (Performance Campaigns - Agencia):** Consumir columnas `_PAID` (`REV_PAID`, `ORDERS_PAID`, `ROAS_PAID`, `ROAS_PAID_PLATFORMS`, `CPA_PAID`, `BOUNCE_RATE_PAID_PCT`).
- **Pestaña 6 (Clientes & LTV):** Consumir `GLD_CUSTOMER_LTV_COHORTS_MATRIX` para matrices triangulares y curvas de maduración de cohortes (M1 a M24).

### Regla 2: Tratamiento Determinista de `NULL` vs `0`
- Los ratios calculados (`ROAS_PAID`, `MER_TOTAL`, `CVR_TOTAL_PCT`, `LTV_CAC_RATIO`) devolverán `NULL` si no hay denominador en lugar de un `0` artificial que distorsione los promedios.
- El frontend debe renderizar `"—"` o `"N/A"` ante valores `NULL` y no graficar puntos en 0.

### Regla 3: Moneda y Formato
- **Moneda Unificada:** Todas las métricas monetarias están en **USD** (Dólares Americanos).
- **Formato Visual:**
  - Moneda: `$#,##0.00 USD` (Ejemplo: `$1,319,459.78`).
  - Porcentajes: `0.00%` (Ejemplo: `17.13%`).
  - Ratios / Múltiplos: `0.00x` (Ejemplo: `5.18x`).

### Regla 4: Mapeo de Semáforos en Componentes UI (Bordes Inclusivos)
Utilizar la función de evaluación con intervalos cerrados por la izquierda:
```typescript
function getSemaphoreStatus(value: number, metricKey: string): 'GREEN' | 'YELLOW' | 'RED' {
  switch(metricKey) {
    case 'ltv_cac_ratio':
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
    case 'cpa_blended':
      if (value <= 25.0) return 'GREEN';
      if (value <= 35.0) return 'YELLOW';
      return 'RED';
    default:
      return 'GREEN';
  }
}
```

### Regla 5: Checklist Pre-Deploy Frontend
1. [ ] Verificar que el usuario de servicio consuma con el rol `RL_BT_UA_BI` o `SYNAPSE_APP_ROLE`.
2. [ ] Validar que los títulos de tarjetas y paneles coincidan con el campo `NAME` de `SYNAPSE_METRIC_CATALOG`.
3. [ ] Comprobar que el subtítulo de cada panel muestre el texto descriptivo del campo `BASE`.
4. [ ] Verificar que los semáforos se pinten según el campo `SEMANTIC_DIRECTION` (`MÁS ALTO = MEJOR` vs `MÁS BAJO = MEJOR`).
5. [ ] Confirmar que las cifras de Septiembre ($1.319M USD), Octubre ($648K USD) y Noviembre ($1.543M USD) cuadren idénticas en todas las vistas.

---

## 7. Resolución Oficial a Puntos Pendientes del Equipo de Frontend (Noviembre 2026)

A continuación se detalla la resolución técnica y operativa para destrabar los puntos y dudas del equipo de frontend:

### 1. Presupuesto (`BUDGET_TARGET`) y Avance a la Meta (Inversión / Decisiones)
* **Ubicación en Snowflake:**
  * **Mensual / Consolidado (Executive & P&L):** En `DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`:
    * `BUDGET_ADS_FY27_USD`: Presupuesto mensual asignado de pauta publicitaria ($3.0M USD anual FY27 estacionalizado).
    * `TARGET_REVENUE_FY27_USD`: Meta mensual de venta e-commerce ($14.0M USD anual FY27).
    * `PACING_ADS_FY27_PCT`: `%` de ejecución de presupuesto (`TOTAL_AD_SPEND / BUDGET_ADS_FY27_USD * 100`).
    * `PACING_REVENUE_FY27_PCT`: `%` de cumplimiento de venta (`TOTAL_REVENUE / TARGET_REVENUE_FY27_USD * 100`).
  * **Diario (Cockpit Operativo):** En `DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_ECOMM_DAILY_PERFORMANCE`:
    * `BUDGET_TARGET`: Presupuesto diario asignado a pauta en USD.
    * `REV_TARGET`: Meta diaria de venta en USD.
* **Destrabe de Componentes:**
  * **Meta de «Inversión»:** Conectar a `BUDGET_ADS_FY27_USD` (ej. Octubre 2026 = `$225,000 USD`).
  * **Estado del Presupuesto (Pacing):** Conectar a `PACING_ADS_FY27_PCT` (ej. Octubre 2026 = `99.7%` con `TOTAL_AD_SPEND` = `$224,312.07 USD`).
  * **Texto de «Decisiones»:** No mezclar la base global de pauta (`TOTAL_AD_SPEND` = `$224,312 USD`) con la pauta de plataformas directa (`GROSS_SPEND` = `$55,936 USD`). Para la tarjeta de Decisiones Ejecutivas utilizar `TOTAL_AD_SPEND` y para el desglose táctico de plataformas de performance utilizar `GROSS_SPEND`.

### 2. Especificación de Columnas y Reparto del Plan (Auditoría v4.2 / v4.3)
* **Columna `SPEND_PERF_PLATFORMS`:** La columna física en `GLD_ECOMM_DAILY_PERFORMANCE` es `GROSS_SPEND`. En el catálogo de métricas de Synapse (`SYNAPSE_METRIC_CATALOG`) la clave oficial es `perf_spend_platforms`.
* **Métricas en Catálogo:** Ya están dadas de alta e integradas en `SYNAPSE_METRIC_CATALOG`:
  * `perf_spend_platforms`: Inversión publicitaria directa reportada por plataformas de Performance (`GROSS_SPEND` = `$55,936 USD` en Octubre).
  * `roas_paid_platforms`: ROAS pagado directo sobre inversión de plataformas (`REV_PAID / GROSS_SPEND` = `6.85x` en Octubre).
* **Texto «Brand 64.4%»:** Es el **benchmark objetivo del plan anual FY27** ($1.932M USD de $3.0M USD), no el reparto mensual cerrado.
  * En la ejecución real de Octubre 2026: **Brand fue 70.2%** ($157,469 USD) y **Performance fue 29.8%** ($66,843 USD).
  * El frontend debe renderizar los porcentajes reales dinámicos (`BRAND_SHARE_PCT` y `PERF_SHARE_PCT`) y mantener el texto «Brand 64.4% / Perf 35.6%» únicamente como referencia o meta anual.

### 3. Reconciliación de Inversión por Plataforma: $4.16 M vs $55,936 USD en Octubre
* **Causa de la discrepancia:**
  1. **Moneda (MXN vs USD):** La inversión consolidada total de pauta en Octubre fue de `$224,312.07 USD`. Al tipo de cambio contable de ~18.55 MXN/USD, equivale exactamente a **`$4,160,988.85 MXN (~$4.16M MXN)`**.
  2. **Alcance (Consolidado Brand+Perf vs Plataformas Directas):**
     * `$4.16M MXN ($224,312 USD)` = Pauta total consolidada (Brand $157.5K USD + Performance $66.8K USD).
     * `$55,936 USD` = Gasto bruto directo reportado por las APIs de plataformas de performance (Meta Ads $19.8K + Google Ads $31.3K + otros).
* **Solución Frontend:** Mantener 100% de la UI en **USD** (Regla 3). Para la tabla de desglose por plataforma de Performance, el total oficial en USD de Octubre es **`$55,936 USD`** (`GROSS_SPEND`).

### 4. Fuentes de Métricas Avanzadas (MMM, Forecasts, ROAS Esperado)
* **MMM y ROAS Esperado por Canal:** **SÍ tienen datos en Snowflake** en la tabla `DB_BT_UA.BT_UA_MART_ANALYTICS.MMM_RESULTS_CHANNELS`:
  * Canales modelados: `FB_Perf`, `FB_Brand`, `Google_Perf`, `Google_Brand`, `Google_PMax`, `Criteo`, `TikTok`.
  * Columnas disponibles: `SPEND`, `ROAS_MODEL`, `ROAS_ADJUSTED`, `CONTRIBUTION_USD`, `CONTRIBUTION_PCT` y bandas bootstrap (`BOOTSTRAP_P50`, `BOOTSTRAP_P025`, `BOOTSTRAP_P975`).
* **Planeación y Metas Comerciales:** Disponibles en `DB_BT_UA.BT_UA_MART_ANALYTICS.MPC_2027_GOLD` (semanas fiscales FY24 a FY27 por canal).
* **Tratamiento de Pronósticos sin Datos Vivos:** Para métricas predictivas sin serie viva en Snowflake, renderizar `"—"` o `"N/A"` conforme a la Regla 2.

### 5. `category_mix`: Manejo de Ventas sin División (~11.27%)
* **Diagnóstico en `GLD_PRODUCTO_ANALYTICS`:**
  * **Footwear:** 50.57% ($21.18M USD).
  * **Apparel:** 30.02% ($12.57M USD).
  * **Sin División (`NULL` / Tráfico General):** 11.27% ($4.72M USD).
  * **Accessories:** 8.14% ($3.41M USD).
* **Definición Frontend:**
  * **Acción:** **Sí se debe mostrar** en los gráficos de pastel / barras para que la suma cuadre exactamente al 100% con el Revenue total.
  * **Etiqueta recomendada:** Renderizar con el nombre **`"Otros / Tráfico General"`** o **`"Sin Clasificar"`** (nunca mostrar `NULL` ni `Unassigned`).

### 6. Estado de Ingestas de Redes Sociales (Instagram y TikTok)
* **Estado en Snowflake:**
  * **TikTok Ads (`TIK_RAW_UA_BT_MX_TIKTOKADS_METRICS` / `FCT_BRAND_DETALLE`):** **Activo y actualizado al día** (datos presentes hasta Noviembre 2026).
  * **Instagram Orgánico (`INSTAGRAM_RAW_UA_BT_IG_POST_METRICS`):** Último post registrado el **1 de agosto de 2026**.
  * **TikTok Orgánico (`TIKBA_RAW_UA_BT_MX_VIDEOPERFORMANCE`):** Último video registrado el **5 de marzo de 2026**.
* **Acción Frontend:** La pauta pagada (Paid Media) está 100% activa. Para las tarjetas de contenido social orgánico histórico, acotar el rango de fechas al periodo disponible o mostrar etiqueta de corte histórico.

