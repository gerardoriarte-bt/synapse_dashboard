# Datos contesta el pedido de aplicar la v4.5 · 2026-12-16

**Registrado tal como llegó** (`RESPUESTA_AUDITORIA_FRONTEND_UA_MX_2026-12-16.md`). Contesta `docs/MENSAJE-2026-12-16-datos-aplicar-la-v4.5.md`. **Medida** en §6 de `docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`: el MMM y el pronóstico cuadran; el catálogo y la columna de visitas pagadas siguen sin cambios.

---

# Respuesta a la Auditoría de Frontend · Catálogo y Vistas UA MX (2026-12-16)

**Para:** Equipo de Frontend & Producto (Synapse UA MX)  
**De:** José Rodríguez / Equipo de Datos  
**Ambiente:** `DB_BT_UA.BT_UA_MART_ANALYTICS`

---

Hola equipo,

Tienen toda la razón en los cuatro puntos observados. Agradecemos mucho la rigurosidad de la auditoría. A continuación les compartimos la aclaración técnica detallada y el plan de acción para cada punto:

---

## 1 · Estado del Catálogo (`SYNAPSE_METRIC_CATALOG`)

* **Confirmación:** La tabla física `SYNAPSE_METRIC_CATALOG` sigue efectivamente en **65 filas** en Snowflake porque aún no se había aplicado el DML de actualización.
* **Acciones comprometidas:**
  1. **Insertar nuevas métricas:** Se agregan formalmente `pacing_fy_annual`, `revenue_trailing_12m`, `spend_trailing_12m` y `mer_trailing_12m`.
  2. **Compatibilidad:** Se mantiene `media_efficiency_12m` (ver §3) y `target_pacing_2030` como alias válidos para no afectar componentes ya en producción.
  3. **Corrección de metadatos:** Se actualiza `SOURCE = GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` para `ltv_360d` y se ajustan las descripciones `BASE` del MMM y del pronóstico de inventario con las cifras auditadas.

---

## 2 · Aclaración de Cifras: MMM y Pronóstico de Inventario

### 2.1 Marketing Mix Model (`MMM_RESULTS_CHANNELS` y `MMM_RESULTS_WEEKLY`)
* **Realidad de datos:** Las 138 semanas del modelo cubren del **2024-01-01 al 2026-08-17** (138 semanas continuas de histórico calibradas con Facebook Lift).
* El texto anterior que mencionaba «noviembre 2026» fue un error de redacción; la corrida vigente llega a **agosto 2026**.
* **Ajuste en catálogo:** El campo `BASE` de `mmm_channel_contribution` queda fijado en:  
  *«Marketing Mix Model Robyn entrenado sobre 138 semanas (2024-01 a 2026-08), calibrado con Facebook Conversion Lift»*.

### 2.2 Pronóstico de Inventario (`GLD_INVENTORY_FORECAST`)
* **Realidad de datos:** La corrida del **2026-08-12** proyecta exactamente **128 semanas hacia adelante (del 2026-07-20 al 2028-12-25)** en 27,412 registros por SKU/estilo.
* Las «52 semanas» corresponden al corte operativo del plan de compras (temporadas FW26 / SS27), pero la cobertura completa de la tabla abarca hasta finales de 2028.
* **Próxima corrida:** Programada con el cierre contable e inventario mensual de diciembre.
* **Ajuste en catálogo:** Se corrige el texto a:  
  *«Proyección de inventario y demanda a 128 semanas desde la corrida del 2026-08-12 (2026-07 a 2028-12)»*.

---

## 3 · Mantener `media_efficiency_12m` (Sin Breaking Changes)

* **Acuerdo aceptado:** **`media_efficiency_12m` no se eliminará del catálogo.**
* Ambas claves (`media_efficiency_12m` y `mer_trailing_12m`) convivirán mapeando a la misma columna `MER_TRAILING_12M`.
* Podrán continuar consumiendo `media_efficiency_12m` en su panel publicado. Cuando migren sus componentes a `mer_trailing_12m`, nos avisan para dar de baja la clave obsoleta.

---

## 4 · Reposición de `VISITS_SHARE_PAID_PCT`

* **Causa:** En la reconstrucción de la vista `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` del 1 de diciembre se omitió el cálculo del porcentaje de share de visitas pagadas.
* **Solución:** Se repone de inmediato en la definición de la vista:
  ```sql
  ROUND((d.VISITS_PAID * 100.0) / NULLIF(d.TOTAL_SESSIONS, 0), 2) AS VISITS_SHARE_PAID_PCT
  ```
* **Cifras validadas:**
  * **Octubre 2026:** **32.05%** (`641,402 / 2,001,472`)
  * **Noviembre 2026:** **26.98%** (`736,897 / 2,731,697`)
* Con esto queda resuelto el error en QA.

---

## 5 · Resumen de Cambios Aplicados

| Elemento | Tipo | Estado | Impacto UI |
|---|---|---|---|
| `pacing_fy_annual` | Catálogo | Agregado | Permite anclar tarjeta de pacing FY actual |
| `revenue_trailing_12m` | Catálogo | Agregado | Consumo de venta 12M móviles |
| `spend_trailing_12m` | Catálogo | Agregado | Consumo de inversión 12M móviles |
| `mer_trailing_12m` | Catálogo | Agregado | Métrica canónica de MER 12M móviles |
| `media_efficiency_12m` | Catálogo | Mantenido | Sin impacto / panel existente sigue operativo |
| `target_pacing_2030` | Catálogo | Mantenido (Alias) | Sin impacto |
| `ltv_360d` (SOURCE) | Catálogo | Corregido | Fuente apunta a vista mensual oficial |
| MMM (BASE) | Catálogo | Corregido | Refleja 138 semanas (2024-01 a 2026-08) |
| Inventario (BASE) | Catálogo | Corregido | Refleja 128 semanas (2026-07 a 2028-12) |
| `VISITS_SHARE_PAID_PCT` | Vista Snowflake | Repuesta | Corrige error en pruebas de QA |
