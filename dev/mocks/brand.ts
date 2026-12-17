/** La pestaña Brand de UA MX, compuesta para DECIDIR · F7 · 2026-12-17
 *
 *  **No es la pestaña construida.** El layout real se arma en el editor de QA
 *  (F7.4) cuando el backend calcule las claves (B7.1–B7.3). Esto existe para
 *  mirar la propuesta de `docs/PROPUESTA-2026-12-17-pestana-brand.md` antes de
 *  decidir P7.1, con las cifras que ya tenemos.
 *
 *  **Las cifras son de octubre de 2026, medidas en Snowflake el 2026-12-17**
 *  en sólo lectura, cada una con su consulta en
 *  `docs/AUDITORIA-2026-12-17-consultas-de-brand.md`. No hay ninguna inventada: el
 *  2026-09-16 el modo mock tenía sus payloads inventados y eso costó ocho
 *  defectos.
 *
 *  **Las claves y los textos de gobierno son los de las filas que datos va a
 *  cargar** (`RESPUESTA-2026-12-16-datos-antes-de-cargar-brand.md` §5), salvo el
 *  nombre del embudo, que pedimos cambiar y va con el pedido. */

const TENANT = '11111111-1111-1111-1111-111111111111'
export const TAB_BRAND = '33333333-3333-3333-3333-666666666666'

/** Los ids de métrica y panel van de 60 en adelante: los del muestrario
 *  terminan antes (métricas 0–29, paneles 1–42). */
const M = (n: number) => `44444444-4444-4444-4444-4444444444${String(n).padStart(2, '0')}`
const P = (n: number) => `55555555-5555-5555-5555-5555555555${String(n).padStart(2, '0')}`

type Fila = {
  n: number
  key: string
  name: string
  shape: 'scalar' | 'flow' | 'categorical' | 'tabular'
  base: string
  unit: string | null
  direction: string
  source: string
}

const ALTO = 'MÁS ALTO = MEJOR'
const NEUTRO = 'NEUTRAL / INFORMATIVO'

const FILAS: Fila[] = [
  { n: 60, key: 'brand_share_spend_platforms', name: 'Share de Inversión Brand (vs Plataformas Performance)', shape: 'scalar', unit: '%', direction: NEUTRO, source: 'GLD_ECOMM_PROFITABILITY_UNIT_ECONOMICS',
    base: 'Inversión Brand dividida por la suma de Brand + Gasto Bruto Táctico de Plataformas (SPEND_BRAND / (SPEND_BRAND + GROSS_SPEND)) × 100' },
  { n: 61, key: 'brand_share_spend_total', name: 'Share de Inversión Brand (Consolidado Full-Funnel)', shape: 'scalar', unit: '%', direction: NEUTRO, source: 'GLD_ECOMM_METRICS_DAILY',
    base: 'Inversión Brand dividida por la Inversión Total Consolidada de Medios (COST_BRAND / (COST_BRAND + COST_PERF)) × 100' },
  { n: 62, key: 'brand_influence_rate', name: 'Tasa de Conversiones Influenciadas por Brand', shape: 'scalar', unit: '%', direction: ALTO, source: 'VW_PBI_BRAND_ATTRIBUTION_JOURNEY',
    base: 'Porcentaje de órdenes totales del sitio que tuvieron al menos un touchpoint publicitario de Brand (hasta 90 días)' },
  { n: 63, key: 'brand_assisted_revenue_30d', name: 'Ingresos Asistidos por Brand (Ventana 30 Días)', shape: 'scalar', unit: 'USD', direction: ALTO, source: 'VW_PBI_BRAND_ATTRIBUTION_JOURNEY',
    base: 'Suma de facturación USD en órdenes con touchpoint Brand previo en ventana de 30 días (IS_BRAND_ASSISTED_30D = 1)' },
  { n: 64, key: 'brand_funnel_journey', name: 'Embudo de Conversión de Entrada Brand', shape: 'flow', unit: null, direction: ALTO, source: 'VW_PBI_BRAND_PERFORMANCE_CUSTOMER_TRACKING',
    base: "Etapas del embudo de tráfico proveniente de campañas de Brand (SCOPE_STRATEGY = 'BRAND'), desde que se agrega al carrito: ATC → Check → Buy. Las visitas van en su propia tarjeta" },
  { n: 65, key: 'brand_assisted_orders_windows', name: 'Órdenes Asistidas por Brand, por Ventana', shape: 'categorical', unit: 'órdenes', direction: ALTO, source: 'VW_PBI_BRAND_ATTRIBUTION_JOURNEY',
    base: 'Conteo de órdenes con interacción previa de Brand en los últimos 7, 30 y 90 días naturales. Las ventanas son anidadas: no se suman' },
  { n: 66, key: 'brand_media_by_platform', name: 'Medios Brand por Plataforma', shape: 'tabular', unit: null, direction: NEUTRO, source: 'FCT_BRAND_DETALLE',
    base: 'Impresiones, CPM, CTR y costo por visita de Brand por fuente, en el mes' },
  { n: 67, key: 'revenue_brand', name: 'Venta Directa Last-Touch Brand', shape: 'scalar', unit: 'USD', direction: NEUTRO, source: 'GLD_ECOMM_METRICS_DAILY',
    base: 'Facturación en USD atribuida por modelo de último clic (last-touch) directo a canales Brand' },
  { n: 68, key: 'orders_brand', name: 'Órdenes Directas Last-Touch Brand', shape: 'scalar', unit: 'órdenes', direction: NEUTRO, source: 'GLD_ECOMM_METRICS_DAILY',
    base: 'Conteo de órdenes atribuidas por modelo de último clic directo a canales Brand' },
  { n: 69, key: 'mer_brand', name: 'MER Last-Touch Brand (Rev / Spend Brand)', shape: 'scalar', unit: 'x', direction: NEUTRO, source: 'GLD_ECOMM_METRICS_DAILY',
    base: 'Facturación directa Brand dividida por Inversión en Brand (informativo, no se evalúa con umbrales de performance)' },
  { n: 70, key: 'cvr_brand', name: 'Conversión Last-Touch Brand', shape: 'scalar', unit: '%', direction: NEUTRO, source: 'GLD_ECOMM_METRICS_DAILY',
    base: 'Tasa de conversión de último clic directo en canales Brand (Órdenes Brand / Visitas Brand × 100)' },
  { n: 73, key: 'visits_brand', name: 'Visitas Directas Last-Touch Brand', shape: 'scalar', unit: 'visitas', direction: NEUTRO, source: 'GLD_ECOMM_METRICS_DAILY',
    base: 'Sesiones registradas con punto de entrada directo en canales Brand' },
  { n: 71, key: 'brand_pacing_by_campaign', name: 'Pacing de Ejecución Presupuestal Brand', shape: 'tabular', unit: null, direction: NEUTRO, source: 'GLD_BRAND_BUDGET',
    base: 'Gasto ejecutado acumulado de la campaña dividido por su presupuesto neto total asignado × 100, por campaña activa en el mes' },
  { n: 72, key: 'brand_lift_ad_recall', name: 'Lift en Recuerdo de Anuncio (Ad Recall Lift)', shape: 'scalar', unit: 'pp', direction: ALTO, source: 'FB_BRAND_LIFT',
    base: 'Incremento en puntos porcentuales en recuerdo de anuncio reportado por Meta Brand Lift Study · último estudio disponible: mayo 2026' },
]

export const catalogoBrand = FILAS.map((f) => ({
  id: M(f.n),
  tenant_id: TENANT,
  key: f.key,
  name: f.name,
  shape: f.shape,
  family: 'media' as const,
  layer: 'GOLD',
  source: f.source,
  base: f.base,
  unit: f.unit,
  semantic_direction: f.direction,
  min_grain: 'day',
  dimensions: ['date'],
  catalog_version: 4,
}))

const panel = (
  n: number, metric: number, colStart: number, colSpan: number, tipo: string,
  chart = '', options: Record<string, unknown> = {}, rowSpan = 4,
) => ({
  id: P(n), tab_id: TAB_BRAND, metric_id: M(metric), type: tipo,
  col_start: colStart, col_span: colSpan, row_span: rowSpan,
  chart, note: '', options,
})

/** Cinco filas, de lo más agregado a lo más detallado · §2 de la propuesta. */
export const pestanaBrand = (layout: string) => ({
  tab: { id: TAB_BRAND, layout_version_id: layout, name: 'Brand', key: 'brand', operational_question: '¿Cuánto pesa Brand, y qué mueve?', sort_order: 4, role_ids: [] },
  panels: [
    // 1 · El peso de Brand
    panel(60, 60, 1, 3, 'kpi'),
    panel(61, 61, 4, 3, 'kpi'),
    // Los umbrales que datos definió el 2026-12-16: saludable ≥ 25, bajo < 15.
    panel(62, 62, 7, 3, 'kpi', '', { thresholds: { bien: 25, mal: 15 } }),
    panel(63, 63, 10, 3, 'kpi'),
    // 2 · El embudo, desde el carrito, y al lado las visitas y la conversión.
    // Decisión humana del 2026-12-17: con las visitas adentro, el embudo se
    // caía 99 % en el primer paso y se dibujaba como un triángulo y tres
    // líneas. Las visitas pasan a su tarjeta, y el CVR, que es la caída entera,
    // va debajo.
    panel(64, 64, 1, 8, 'graph', 'funnel', {}, 7),
    panel(73, 73, 9, 4, 'kpi'),
    panel(70, 70, 9, 4, 'kpi', '', {}, 3),
    // 3 · Asistida y medios
    panel(65, 65, 1, 4, 'bars'),
    panel(66, 66, 5, 8, 'table'),
    // 4 · Venta de marca, last-touch y sin semáforo
    panel(67, 67, 1, 4, 'kpi'),
    panel(68, 68, 5, 4, 'kpi'),
    panel(69, 69, 9, 4, 'kpi'),
    // 5 · Presupuesto y estudio. El pacing va sin semáforo hasta que datos
    // conteste cómo no penalizar una campaña recién empezada.
    panel(71, 71, 1, 8, 'table'),
    panel(72, 72, 9, 4, 'kpi'),
  ],
})

export const PANELES_BRAND = new Set(pestanaBrand('').panels.map((p) => p.id))

/** La BASE y la fuente de cada panel, las de su fila del catálogo. */
export function gobiernoBrand(panelId: string): { base: string; source: string } {
  const metric = pestanaBrand('').panels.find((p) => p.id === panelId)?.metric_id
  const fila = catalogoBrand.find((m) => m.id === metric)
  return { base: fila?.base ?? '', source: fila?.source ?? '' }
}

/** Las cifras de octubre de 2026, medidas · ver la cabecera. */
const C = {
  sharePlataformas: 73.8,
  shareConsolidado: 70.2,
  // Órdenes influenciadas sobre las del sitio, como dice la BASE de datos
  // (1 740 / 6 410). Sobre las de la vista de atribución da 32,17: se pregunta.
  influencia: 27.15,
  asistidos30d: 177_954.3,
  embudo: [
    ['carrito', 'Agregado al carrito', 6_823],
    ['checkout', 'Checkout iniciado', 1_187],
    ['orden', 'Orden', 416],
  ] as const,
  ventanas: { d7: 817, d30: 1_477, d90: 1_740 },
  // Las ocho fuentes con más impresiones. El costo por visita sólo existe
  // donde la fuente trae visitas.
  medios: [
    { fuente: 'Facebook', impresiones: 148398404, cpm: 0.34, ctr: 0.56, cpv: 0.2 },
    { fuente: 'MGID', impresiones: 89127765, cpm: 0.77, ctr: 0.36, cpv: null },
    { fuente: 'Google', impresiones: 31040313, cpm: 0.88, ctr: 0.48, cpv: 0.6 },
    { fuente: 'DV360', impresiones: 16245698, cpm: 0.34, ctr: 3.6, cpv: null },
    { fuente: 'RTB House', impresiones: 14239862, cpm: 1.7, ctr: 1.28, cpv: null },
    { fuente: 'TikTok', impresiones: 10751234, cpm: 0.65, ctr: 0.25, cpv: null },
    { fuente: 'Daily Motion', impresiones: 8310970, cpm: 4.08, ctr: 0.46, cpv: null },
    { fuente: 'TapTap', impresiones: 5598400, cpm: 8.0, ctr: 0.39, cpv: null },
  ] as { fuente: string; impresiones: number; cpm: number; ctr: number; cpv: number | null }[],
  visitas: 614_225,
  venta: 31_989,
  ordenes: 416,
  mer: 0.2,
  cvr: 0.0677,
  pacing: [
    { campana: 'FW26DOTD', vigencia: '25 sep – 31 oct', gasto: 118_898, presupuesto: 143_373 },
    { campana: 'FW26WLF', vigencia: '17 sep – 29 oct', gasto: 41_853, presupuesto: 51_005 },
    { campana: 'FW26WARMUP', vigencia: '29 oct – 17 nov', gasto: 36_751, presupuesto: 40_977 },
  ],
  // El estudio de mayo de 2026, el último.
  liftRecall: 17.9,
}

/** El `value` de cada panel, en la forma del cable. */
/** La meta de 64,4 % del share consolidado, que datos fijó el 2026-12-17
 *  (`BRAND_TARGET_SHARE_ANNUAL_PCT`): 70,2 / 64,4 = 109 %. Viaja como la
 *  `presentation` del cable, igual que la meta de «Ingresos». */
export function presentacionBrand(panelId: string): Record<string, unknown> | undefined {
  if (panelId !== P(61)) return undefined
  return {
    label: 'TOTAL',
    meter: { label: '% DE LA META', percentage: 109, note: 'META ANUAL 64.4%' },
  }
}

export function valorBrand(panelId: string): Record<string, unknown> | null {
  switch (panelId) {
    case P(60): return { shape: 'scalar', v: C.sharePlataformas }
    case P(61): return { shape: 'scalar', v: C.shareConsolidado }
    case P(62): return { shape: 'scalar', v: C.influencia }
    case P(63): return { shape: 'scalar', v: C.asistidos30d }
    case P(64): return {
      shape: 'flow',
      stages: C.embudo.map(([id, label, v]) => ({ id, label, v })),
      links: C.embudo.slice(1).map(([id, , v], k) => ({ from: C.embudo[k]![0], to: id, v })),
    }
    case P(65): return {
      shape: 'categorical',
      items: [
        { label: '7 días', v: C.ventanas.d7 },
        { label: '30 días', v: C.ventanas.d30 },
        { label: '90 días', v: C.ventanas.d90 },
      ],
    }
    case P(66): return {
      shape: 'tabular',
      columns: [
        { key: 'fuente', title: 'Fuente', numeric: false },
        { key: 'impresiones', title: 'Impresiones', numeric: true },
        { key: 'cpm', title: 'CPM (USD)', numeric: true },
        { key: 'ctr', title: 'CTR (%)', numeric: true },
        { key: 'cpv', title: 'Costo por visita (USD)', numeric: true },
      ],
      rows: C.medios,
    }
    case P(67): return { shape: 'scalar', v: C.venta }
    case P(68): return { shape: 'scalar', v: C.ordenes }
    case P(69): return { shape: 'scalar', v: C.mer }
    case P(70): return { shape: 'scalar', v: C.cvr }
    // `VISITS_BRAND` de la diaria. La primera etapa del embudo, que salió,
    // daba 614 802: la diferencia de 577 está avisada a datos.
    case P(73): return { shape: 'scalar', v: C.visitas }
    case P(71): return {
      shape: 'tabular',
      columns: [
        { key: 'campana', title: 'Campaña', numeric: false },
        { key: 'vigencia', title: 'Vigencia', numeric: false },
        { key: 'gasto', title: 'Gasto acumulado (USD)', numeric: true },
        { key: 'presupuesto', title: 'Presupuesto neto (USD)', numeric: true },
        // Ajustado por vigencia, como lo define datos el 2026-12-17: las tres
        // campañas ya terminaron, así que el ajustado es el nominal. El
        // semáforo (bien entre 90 y 110) todavía no lo pinta la tabla.
        { key: 'pacing', title: 'Pacing ajustado (%)', numeric: true },
      ],
      rows: C.pacing.map((r) => ({ ...r, pacing: Math.round((r.gasto / r.presupuesto) * 10_000) / 100 })),
    }
    case P(72): return { shape: 'scalar', v: C.liftRecall }
    default: return null
  }
}
