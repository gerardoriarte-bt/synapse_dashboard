# Datos contesta los cuatro puntos de la v4.5 · 2026-12-16

**Registrado tal como llegó** (`Respuesta a front Synapse 1.0.md`). Contesta `docs/MENSAJE-2026-12-15-datos-catalogo-ua-mx-v4.5.md`. **Medida** en `docs/AUDITORIA-2026-12-16-respuesta-de-datos-v4.5.md`: el catálogo todavía no tiene ninguno de los cambios que anuncia.

---

Hola equipo,

Muchas gracias por la revisión exhaustiva y las consultas precisas sobre el catálogo y las vistas. A continuación les compartimos la resolución y aclaración a cada uno de los cuatro puntos y el detalle señalado:

1 · Inclusión de pacing_fy_annual en el Catálogo
Estado: Confirmado e Incorporado.
Explicación: La métrica pacing_fy_annual (columna PACING_FY_ANNUAL_PCT en GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS) es oficial y representa el avance porcentual del Trailing 12M respecto a la meta del Año Fiscal en curso ($14.0M USD en FY27, 95.6% en Octubre).
Fila en Catálogo (SYNAPSE_METRIC_CATALOG):
METRIC_KEY: 'pacing_fy_annual'
METRIC_NAME: 'Pacing Año Fiscal Actual (FY27)'
SOURCE: 'GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS'
COLUMN_NAME: 'PACING_FY_ANNUAL_PCT'
MEASUREMENT_WINDOW: 'trailing_12m'
UNIT: '%' | POLARITY: 'HIGHER_IS_BETTER'
Con esta fila agregada y la limpieza de duplicados (ver punto final), el catálogo queda en 66 métricas oficiales.
2 · Claves y Estandarización de 12 Meses Móviles (Trailing 12M / TTM)
Estado: Incorporadas al catálogo.
Definición de claves oficiales:
revenue_trailing_12m \rightarrow REVENUE_TRAILING_12M_USD (Venta acumulada 12M móviles).
spend_trailing_12m \rightarrow SPEND_TRAILING_12M_USD (Inversión acumulada 12M móviles).
mer_trailing_12m \rightarrow MER_TRAILING_12M (Eficiencia comercial 12M móviles).
Sobre media_efficiency_12m vs MER_TRAILING_12M:
La métrica canónica y oficial es mer_trailing_12m (calculada como \frac{\text{REVENUE\_TRAILING\_12M\_USD}}{\text{SPEND\_TRAILING\_12M\_USD}}).
media_efficiency_12m se deprecó en favor de mer_trailing_12m para mantener coherencia taxonómica con la familia de métricas mer_total y _trailing_12m.
3 · Fuente de ltv_360d y Ventana de Maduración de Cohortes
Fuente (SOURCE):
El modelo base de cohortes reside en GLD_CUSTOMER_LTV_WINDOWS.
La vista mensual GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS consolida y expone directamente el valor LTV_360D para consumo simple de la UI.
Se ajusta el catálogo para indicar SOURCE = GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS (con linaje origen GLD_CUSTOMER_LTV_WINDOWS).
¿Por qué el LTV de Octubre varió de 119.57 (al 1-Dic) a 122.20 (al 15-Dic)?:
Comportamiento esperado de maduración: Los clientes adquiridos en la cohorte de Octubre 2026 continúan realizando compras de repetición a lo largo de los días y meses siguientes.
El LTV de una cohorte se mantiene vivo y en incremento continuo hasta que se cumplen los 360 días naturales desde el corte de la cohorte (en este caso, se cerrará y congelará definitivamente en Octubre 2027).
4 · MMM y Pronóstico de Inventario
MMM (mmm_channel_contribution):
Período oficial válido: Abril 2024 a Noviembre 2026 (138 semanas continuas full-funnel).
El texto anterior de 118 semanas era un remanente del corte preliminar del modelo base. La BASE del catálogo queda fijada en 138 semanas.
MMM_RESULTS_CHANNELS almacena los coeficientes estáticos y contribuciones calibradas por canal (el modelo se recalibra semestralmente o ante reasignaciones presupuestales mayores).
Pronóstico de Inventario (GLD_INVENTORY_FORECAST):
La corrida del 12 de agosto de 2026 proyecta 52 semanas hacia adelante (cubriendo la demanda proyectada de FW26 y SS27 hasta agosto de 2027 y planeación general hasta diciembre 2028).
La descripción del catálogo decía «próximas 12 semanas» por un recorte de visualización del frontend anterior. Se actualiza la descripción en el catálogo a: «Proyección de demanda y balance de stock 52 semanas (FW26 / SS27)».
El pipeline de actualización mensual de forecast se ejecutará con el cierre consolidado de inventario.
Un Detalle: Deprecación de target_pacing_2030
Confirmación: La única clave oficial es pacing_annual_30m (PACING_ANNUAL_30M_PCT).
El alias target_pacing_2030 queda removido de SYNAPSE_METRIC_CATALOG para evitar confusiones y asegurar la integridad de las 66 métricas maestras.