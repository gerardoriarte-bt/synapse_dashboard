# Datos contesta cuál es la cifra de visitas pagadas, y que el catálogo no cambió · 2026-12-16

**Registrado tal como llegó** (`RESPUESTA_CONSULTAS_FRONTEND_SHARE_VISITAS_2026-12-16.md`). Contesta `MENSAJE-2026-12-16-datos-visitas-pagadas-y-catalogo.md`. **Medida** en §1 de `docs/AUDITORIA-2026-12-16-respuestas-de-datos-brand.md`: la cifra oficial es la que medimos, y el catálogo sigue en 65 filas.

---

# Respuesta Técnica a Consultas de Frontend · Synapse UA MX (2026-12-16)

**Para:** Equipo de Frontend & Producto (Agente Claude / Devs)  
**De:** José Rodríguez / Equipo de Datos  
**Ambiente:** `DB_BT_UA.BT_UA_MART_ANALYTICS`  

---

Hola equipo,

A continuación respondemos de forma puntual y con el detalle técnico exacto para que su agente Claude y el equipo de desarrollo puedan alinearse y configurar sus suites de pruebas de QA.

---

## 1 · Cifra Oficial de Visitas Pagadas (`VISITS_SHARE_PAID_PCT`)

### **Respuesta Directa:**
La cifra **correcta, vigente y oficial** es la que ustedes midieron sobre la vista actual en Snowflake:

```
┌─────────────┬─────────────┬────────────────┬───────────────────────────┬───────────────┐
│ Mes         │ VISITS_PAID │ TOTAL_SESSIONS │ VISITS_SHARE_PAID_PCT     │ Estado QA     │
├─────────────┼─────────────┼────────────────┼───────────────────────────┼───────────────┤
│ 2026-10-01  │ 555,845     │ 1,422,949      │ 39.06 %                   │ Valor Oficial │
│ 2026-11-01  │ 1,225,744   │ 2,127,063      │ 57.63 %                   │ Valor Oficial │
└─────────────┴─────────────┴────────────────┴───────────────────────────┴───────────────┘
```

### **Origen de la diferencia con el 32.05%:**
1. **La cifra anterior del 32.05% ($641,402 / 2,001,472$):** Correspondía a la versión legacy previa al 1 de diciembre, la cual tomaba sesiones sin deduplicar tráfico bot y tracking general.
2. **La vista vigente (`GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS`):** Se consolida desde `GLD_ECOMM_DAILY_PERFORMANCE`, donde los valores exactos son:
   * **Octubre 2026:**
     $$\frac{555,845 \text{ (Visitas Pagadas)}}{1,422,949 \text{ (Sesiones Totales)}} \times 100 = \mathbf{39.06\%}$$
   * **Noviembre 2026:**
     $$\frac{1,225,744 \text{ (Visitas Pagadas)}}{2,127,063 \text{ (Sesiones Totales)}} \times 100 = \mathbf{57.63\%}$$
     *(El incremento a 57.63% es consistente con la estacionalidad e intensificación de pauta por Buen Fin / Black Friday).*

### **Criterio de Aceptación para QA:**
```sql
SELECT MES, VISITS_SHARE_PAID_PCT 
FROM DB_BT_UA.BT_UA_MART_ANALYTICS.GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS
WHERE MES IN ('2026-10-01', '2026-11-01')
ORDER BY MES;
-- Esperado:
-- 2026-10-01 -> 39.06
-- 2026-11-01 -> 57.63
```

---

## 2 · Estado de los Cambios en Snowflake

### **Confirmación:**
* Efectivamente, a las 07:37 la tabla física `SYNAPSE_METRIC_CATALOG` **continuaba en 65 filas** y la vista aún no tenía expuesta la columna `VISITS_SHARE_PAID_PCT`.
* Ambos scripts (el DDL de la vista y el DML del catálogo) ya están preparados y validados para ejecución en el ambiente.

### **Flujo de Notificación para Re-medición:**
1. Se están aplicando ambos cambios en Snowflake:
   * **Paso A:** Recreación de `GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS` agregando `VISITS_SHARE_PAID_PCT`.
   * **Paso B:** Inserción y actualización en `SYNAPSE_METRIC_CATALOG` para reflejar las métricas oficiales (66 métricas, más alias y metadatos corregidos).
2. **Apenas concluya la ejecución, les notificaremos de inmediato** para que su agente Claude pueda correr la batería de re-medición sobre Snowflake.
