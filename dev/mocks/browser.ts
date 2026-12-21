/** El servicio falso del modo de desarrollo · `npm run dev:mock`
 *
 *  **Para qué existe.** `/admin/*` cuelga de `AdminOnlyMiddleware` y los usuarios
 *  de prueba que tenemos son `Planner`: contra el servicio real, admin y builder
 *  devuelven 403 en cada llamada. Y `/admin/tenants/{id}/roles` y `/preview` son
 *  del fork, que no está desplegado: 404. Así que **la mitad de la Fase 4 no se
 *  puede ver corriendo**, aunque esté construida y probada.
 *
 *  Esto la hace navegable. No reemplaza al humo ni a las pruebas: es para MIRAR.
 *
 *  ── LO QUE ESTE MODO NO DEMUESTRA, Y HAY QUE DECIRLO ────────────────────────
 *
 *  **Que la app ande acá no dice nada sobre el servicio real.** Los mocks
 *  responden lo que nosotros creemos del cable; si la transcripción se equivocó,
 *  acá se ve perfecto y en producción falla. Eso lo cierra `npm run humo`, que
 *  compara contra el servicio de verdad — y para `/admin/*` sigue BLOQUEADO
 *  hasta que exista un usuario con rol `admin`.
 *
 *  Es exactamente el aprendizaje del 2026-09-14: **un mock que habla el idioma de
 *  tu capa interna no prueba la frontera, la esconde.** Por eso los fixtures de
 *  `datos.ts` están en el idioma del cable y no en el nuestro.
 *
 *  ── EL ESTADO ES DE MENTIRA PERO SE COMPORTA ────────────────────────────────
 *
 *  Guardar, publicar y el CRUD de roles **mutan un objeto en memoria**, así que
 *  recargar la página vuelve todo a cero. Alcanza para recorrer un flujo entero
 *  —componer, guardar, validar, publicar— que es lo que no se podía ver.
 */
import { http, HttpResponse, delay } from 'msw'
import { setupWorker } from 'msw/browser'
import repertorio from './repertorio.json'
import type { components } from '../../src/api/admin-generated'

/** `LayoutDashboard` del cable, tal cual: el estado guarda lo que el servicio manda. */
type WireDashboard = components['schemas']['LayoutDashboard']
import { DASH_A, DASH_B, LAYOUT_PUB, TENANT_EN_ALTA, bloques, catalogo, contexto, detalle, layouts, publicaciones, roles, tenants, usuario, PANELES_MUESTRARIO, PANEL_EJE_DOBLE, PANEL_EMBUDO } from './datos'
import { PANELES_BRAND, gobiernoBrand, presentacionBrand, valorBrand } from './brand'

const API = '*/api/v1'
const ok = <T,>(data: T) => HttpResponse.json({ success: true, data })

/** Las corridas de materialización, en memoria · 2026-10-07. Como el resto del
 *  estado del modo mock: recargar vuelve a cero. La forma es la de
 *  `MaterializeRun`, medida contra `7b717aa` ese día. */
type CorridaMock = Record<string, unknown> & { status: string; finished_at: string | null }
const corrida = (tenantId: string, period: string, trigger: string): CorridaMock => ({
  id: `run-${period}-${String(Math.random()).slice(2, 8)}`,
  tenant_id: tenantId, period, trigger, status: 'running',
  agent_name: 'Synapse UA', role: 'admin',
  available: 0, blocked: 0, errors: 0, skipped: 0, preserved: 0,
  catalog_synced: true, error: '',
  started_at: new Date().toISOString(), finished_at: null,
})
const terminar = (c: CorridaMock) => {
  Object.assign(c, { status: 'done', available: 21, blocked: 12, preserved: 5, finished_at: new Date().toISOString() })
}
const CORRIDAS: CorridaMock[] = ['2026-09', '2026-10'].map((p) => {
  const c = corrida('t-1', p, 'cron')
  terminar(c)
  return c
})
const mal = (mensaje: string, status: number) =>
  HttpResponse.json({ success: false, error: mensaje }, { status })

/* ── El estado mutable ─────────────────────────────────────────────────────
 *
 * Un objeto y no un store: lo único que tiene que hacer es sobrevivir entre
 * llamadas. Que se pierda al recargar es correcto — nadie debería confundir
 * esto con una base.
 */
/** El slug de una `key` de pestaña · como lo hace el servicio, medido el
 *  2026-09-28: recorta, baja a minúsculas, **quita los acentos** y junta con
 *  guiones. `"Visión General"` → `vision-general`. */
const slug = (v: string) =>
  v
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Los reportes por correo de `dev:mock` · F6.6 · en memoria, como el resto. */
type ReporteMock = {
  id: string; tenant_id: string; name: string; role_id: string; questions: string[]; frequency: string
  weekday: number | null; month_day: number | null; send_time: string; status: string
  next_run_at: string | null; last_sent_at: string | null; validated_at: string | null; validated_by: string | null
  created_by: string | null; updated_by: string | null; created_at: string; updated_at: string
  recipients: { id: string; report_id: string; kind: string; user_id?: string; email?: string; added_by: string | null; notified_at?: string; created_at: string; updated_at: string }[]
}
const reporteMock = (r: Partial<ReporteMock> & Pick<ReporteMock, 'id' | 'name' | 'questions' | 'frequency' | 'send_time' | 'status' | 'recipients'>): ReporteMock => ({
  tenant_id: '', role_id: '', weekday: null, month_day: null, next_run_at: null, last_sent_at: null,
  validated_at: null, validated_by: null, created_by: null, updated_by: null,
  created_at: '2026-10-01T00:00:00Z', updated_at: '2026-10-28T15:00:00Z', ...r,
})
const destinatariosMock = (usuarios: string[], correos: string[]): ReporteMock['recipients'] => [
  ...usuarios.map((u) => ({ id: crypto.randomUUID(), report_id: '', kind: 'user', user_id: u, added_by: null, created_at: '2026-10-01T00:00:00Z', updated_at: '2026-10-01T00:00:00Z' })),
  ...correos.map((c) => ({ id: crypto.randomUUID(), report_id: '', kind: 'external', email: c, added_by: null, notified_at: '2026-10-01T00:00:01Z', created_at: '2026-10-01T00:00:00Z', updated_at: '2026-10-01T00:00:00Z' })),
]
/** Una fuente de respuesta, con la forma de `ReportAnswerSource`: `freshness`
 *  siempre llega —vacía si no se sabe— y `stale` sólo cuando es `true`. */
const fuenteMock = (source: string, period: string, freshness: string, stale = false) => ({
  source, period, freshness, ...(stale ? { stale: true } : {}),
})
/** **Los cuatro casos a la vez**, como el dibujo de «Validar respuestas»: al
 *  día, con una fuente vencida —y su nota, que la agrega el servicio—, sin
 *  fecha de carga, y sin fuentes (el agente no consultó datos). */
const respuestasMock = (preguntas: readonly string[]) =>
  preguntas.map((question, i) =>
    i === 0
      ? {
          question,
          answer: 'Se invirtieron COP 1.228 M en pauta digital en octubre, el 122,5 % del presupuesto: el gasto superó lo presupuestado.',
          sources: [fuenteMock('GLD_PAID_MEDIA', '2026-10', '2026-11-24T11:10:00Z')],
        }
      : i === 1
        ? {
            question,
            answer:
              'Vendimos COP 2.310 M en octubre.\n\nNota: el dato puede estar vencido — GLD_ECOMM_DAILY_PERFORMANCE (última carga 2026-11-22T06:00:00Z).',
            sources: [fuenteMock('GLD_ECOMM_DAILY_PERFORMANCE', '2026-10', '2026-11-22T06:00:00Z', true), fuenteMock('GLD_PRODUCTO_ANALYTICS', '2026-10', '')],
          }
        : { question, answer: 'No hay un dato que conteste esta pregunta: pide una decisión, y ninguna métrica de este cliente la contesta.' },
  )
type CorridaDeReporteMock = { id: string; report_id: string; tenant_id: string; kind: string; status: string; answers: unknown[]; sent_to: string[]; actor_user_id: string | null; created_at: string }
/** `pruebas` son las corridas que se suman en la sesión: pruebas y validaciones. */
const reportes: { lista: ReporteMock[]; pruebas: CorridaDeReporteMock[] } = {
  pruebas: [],
  lista: [
    reporteMock({
      id: 'rep-1', tenant_id: tenants[0]!.id, name: 'Pauta digital · mensual', role_id: roles[1]!.id,
      questions: ['¿Cuánto invertimos?', '¿Cuántos clics?', '¿Qué plataforma?'], frequency: 'monthly', month_day: 3,
      send_time: '08:00', status: 'active', next_run_at: '2026-12-03T13:00:00Z', last_sent_at: '2026-11-03T13:00:05Z',
      validated_at: '2026-10-28T15:00:00Z', recipients: destinatariosMock(['u-1'], ['gerencia.mercadeo@terpel.com']),
    }),
    reporteMock({
      id: 'rep-2', tenant_id: tenants[0]!.id, name: 'Resumen para gerencia', role_id: roles[1]!.id,
      questions: ['¿Cuánto vendimos?', '¿Cuál fue el ROAS?', '¿Qué canal creció más?'], frequency: 'weekly', weekday: 5,
      send_time: '17:00', status: 'draft', recipients: destinatariosMock(['u-1'], []),
    }),
    reporteMock({
      id: 'rep-3', tenant_id: tenants[0]!.id, name: 'Cierre de campañas', role_id: roles[1]!.id,
      questions: ['¿Qué campaña cerró?', '¿Cuánto gastó?', '¿Qué resultado tuvo?'], frequency: 'daily',
      send_time: '07:00', status: 'validated', validated_at: '2026-11-17T15:00:00Z', recipients: destinatariosMock([], ['director@consultora.co', 'cuentas@agencia.mx']),
    }),
  ],
}

const estado = {
  layouts: structuredClone(layouts),
  detalles: new Map(layouts.map((l) => [l.id, structuredClone(detalle(l.id))])),
  roles: structuredClone(roles),
  // B6 · el historial crece con cada reversión, igual que en el servicio.
  publicaciones: structuredClone(publicaciones),
  /** Los dashboards del cliente · 2026-10-07, para el primer nivel del builder.
   *  `Marca` sin layouts: es el caso «Todavía no se compuso».
   *
   *  **Y uno archivado** · 2026-11-24, con la forma de `f1ccbbe`: la lista del
   *  servicio los trae con `is_archived: true` y su `archived_at`. Sin él, la
   *  sección de archivados de B1 no se ve hasta archivar uno. */
  dashboards: [
    { id: DASH_A, tenant_id: tenants[0]!.id, name: 'Overview', slug: 'overview', is_default: true, is_archived: false, history_months: 12 },
    { id: DASH_B, tenant_id: tenants[0]!.id, name: 'Marca', slug: 'marca', is_default: false, is_archived: false, history_months: 12 },
    {
      id: '44444444-4444-4444-4444-4444444444cc', tenant_id: tenants[0]!.id, name: 'Temporada 2025',
      slug: 'temporada-2025', is_default: false, is_archived: true, archived_at: '2026-11-03T15:20:00Z',
      history_months: 12,
    },
  ] as WireDashboard[],
}

/** `panelId` → la forma de la métrica que ese panel dibuja.
 *
 *  El layout y el catálogo ya estaban; lo único que faltaba era cruzarlos. Sin
 *  esto el handler emitía un valor por índice, sin mirar qué forma pedía cada
 *  panel — así que hasta un `bars` recibía un escalar. */
function formaDe(panelId: string): string {
  const paneles = [...estado.detalles.values()].flatMap((d) => d.tabs.flatMap((t) => t.panels))
  const panel = paneles.find((p) => p.id === panelId)
  if (panel === undefined) return 'scalar'
  return catalogo.find((m) => m.id === panel.metric_id)?.shape ?? 'scalar'
}

/** `panelId` → la clave de su métrica. **La del catálogo y no la canónica**, que
 *  es lo que el servicio devuelve. */
function claveDe(panelId: string): string {
  const paneles = [...estado.detalles.values()].flatMap((d) => d.tabs.flatMap((t) => t.panels))
  const panel = paneles.find((p) => p.id === panelId)
  if (panel === undefined) return 'desconocida'
  return catalogo.find((m) => m.id === panel.metric_id)?.key ?? 'desconocida'
}

/** Por qué dimensiones se puede desagregar · ver el handler, abajo: la regla sale
 *  de la FORMA de la métrica, igual que el reparto 7/15 medido en el servicio. */
function dimensionesDe(panelId: string): string[] {
  return formaDe(panelId) === 'scalar' ? ['day', 'week', 'platform'] : []
}

/** Los ítems de cada dimensión, con los tamaños y los ceros MEDIDOS. */
function itemsDe(dimension: string): { label: string; v: number }[] {
  if (dimension === 'day') {
    // 30 ítems, ordenados por etiqueta, que es lo que hace el registry con el día.
    return Array.from({ length: 30 }, (_, k) => ({
      label: `2026-09-${String(k + 1).padStart(2, '0')}`,
      v: 32_000 + ((k * 7919) % 19_000),
    }))
  }
  if (dimension === 'week') {
    // Cinco baldes, y **el primero empieza en el mes anterior** —`DATE_TRUNC`—,
    // así que trae sólo los días que caen dentro del período.
    return ['2026-08-31', '2026-09-07', '2026-09-14', '2026-09-21', '2026-09-28'].map((label, k) => ({
      label,
      v: k === 0 ? 71_400 : 240_000 + k * 9_100,
    }))
  }
  // `platform` · 37 ítems ordenados por valor descendente, **29 en cero**.
  const conGasto = [
    'Google PMax', 'Meta Advantage+', 'Google Shopping', 'Google Search',
    'Meta Retargeting', 'TikTok Ads', 'Criteo', 'Pinterest Ads',
  ].map((label, k) => ({ label, v: Math.round(537_180 / (k + 1)) }))
  const enCero = Array.from({ length: 29 }, (_, k) => ({
    label: `Plataforma sin gasto ${String(k + 1)}`,
    v: 0,
  }))
  return [...conGasto, ...enCero]
}

/** Un valor del CABLE para cada una de las nueve formas que el backend
 *  materializa. **Las claves salen de `synapse-console-wire.yaml`**, no de la
 *  memoria: `v` y no `valor`, `headline` y no `titular`, `t`/`v` en los puntos. */
function valorPara(forma: string, i: number): Record<string, unknown> {
  const n = 128_400 + i * 1_000
  const meses = ['abr', 'may', 'jun', 'jul', 'ago', 'sep']
  const puntos = meses.map((t, k) => ({ t, v: n * (0.82 + k * 0.05) }))
  switch (forma) {
    case 'scalar':
      return { shape: 'scalar', v: n }
    case 'scalar_with_interval':
      return { shape: 'scalar_with_interval', v: n, low: n * 0.9, high: n * 1.1 }
    case 'time_series':
      return { shape: 'time_series', points: puntos }
    case 'multi_series':
      return {
        shape: 'multi_series',
        series: [
          { label: 'Busqueda', points: puntos },
          { label: 'Social', points: puntos.map((p) => ({ ...p, v: p.v * 0.6 })) },
        ],
      }
    case 'series_with_band':
      // **La forma del CABLE, leída de `transform_v11.go` en `75b8ecc`**, no
      // inventada: `level` de nivel superior y `lo`/`hi` en cada punto, los tres
      // obligatorios. Su transformer falla con `ErrMissingField` si falta uno.
      return {
        shape: 'series_with_band',
        level: 80,
        points: puntos.map((p, k) => ({
          ...p,
          lo: p.v * (0.92 - k * 0.01),
          hi: p.v * (1.08 + k * 0.01),
        })),
      }
    case 'distribution':
      // `bins` con `label` y `v`; `lo` y `hi` son opcionales en el cable y el
      // adaptador no los trae, porque el contrato interno declara los cortes con
      // etiqueta y valor y nada más.
      return {
        shape: 'distribution',
        bins: [
          { label: '0 – 2', v: n * 0.08 },
          { label: '2 – 5', v: n * 0.21 },
          { label: '5 – 10', v: n * 0.34 },
          { label: '10 – 20', v: n * 0.25 },
          { label: '20 +', v: n * 0.12 },
        ],
      }
    case 'compared_categorical':
      // **Tres ítems de la salida real de `platform_gap`**, y el tercero llega
      // SIN `reference`: es el caso de quince de sus 37 ítems —plataformas con
      // retorno atribuido y sin costo— y el que hace visible que la pesa no se
      // dibuja desde el origen.
      return {
        shape: 'compared_categorical',
        items: [
          { label: 'Google PMax', v: 502449.76, reference: 85134.28, delta: 417315.48 },
          { label: 'Google', v: 197060.78, reference: 43422.49, delta: 153638.29 },
          { label: 'Facebook', v: 155645.76, reference: 43692.57, delta: 111953.19 },
          { label: 'Criteo', v: 36813.49, reference: 2574.17, delta: 34239.32 },
          { label: 'MGID', v: 221.48, reference: 7842.45, delta: -7620.97 },
          { label: 'YouTube', v: 12455.52 },
        ],
      }
    case 'matrix':
      // Cinco plataformas por seis meses de `platform_month_matrix`, con sus
      // `null` reales: la plataforma no tuvo inversión ese mes. **Se recorta a
      // cinco filas y no a las 38 que devuelve** — mirarlas las 38 es lo que hizo
      // ver que la forma no tiene tope, y eso está anotado aparte.
      return {
        shape: 'matrix',
        rows: ['Criteo', 'DV360', 'Facebook', 'Google', 'Adsmovil'],
        columns: ['2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09'],
        cells: [
          [7933.11, 1939.7, 4032.44, 3333.74, 1782.43, 1383.86],
          [1398.95, null, 2259.97, null, 1851.48, 642.01],
          [133397.25, 23698.11, 100811.13, 76124.1, 59614.31, 35455.82],
          [39998.02, 26888.85, 43297.82, 48462.64, 31122.54, 29607.82],
          [1766.49, 0.04, null, null, null, null],
        ],
      }
    case 'flow':
      // Cinco plataformas hacia el nodo `total`, que es la forma que la consulta
      // produce: cada una aporta su inversión y el total sólo recibe.
      return {
        shape: 'flow',
        stages: [
          { id: 'Dailymotion', label: 'Dailymotion', v: 1883185 },
          { id: 'GCM-Other', label: 'GCM-Other', v: 1058397 },
          { id: 'Google PMax', label: 'Google PMax', v: 85134.28 },
          { id: 'Facebook', label: 'Facebook', v: 43692.57 },
          { id: 'TikTok', label: 'TikTok', v: 18358.88 },
          { id: 'total', label: 'Total invertido', v: 3088767.73 },
        ],
        links: [
          { from: 'Dailymotion', to: 'total', v: 1883185 },
          { from: 'GCM-Other', to: 'total', v: 1058397 },
          { from: 'Google PMax', to: 'total', v: 85134.28 },
          { from: 'Facebook', to: 'total', v: 43692.57 },
          { from: 'TikTok', to: 'total', v: 18358.88 },
        ],
      }
    case 'categorical':
      return {
        shape: 'categorical',
        items: [
          { label: 'Calzado', v: n * 0.42 },
          { label: 'Ropa', v: n * 0.33 },
          { label: 'Accesorios', v: n * 0.25 },
        ],
      }
    case 'ranking':
      return {
        shape: 'ranking',
        items: [
          { label: 'Polo Pique M', v: 412, position: 1 },
          { label: 'Short Tech L', v: 388, position: 2 },
          { label: 'Gorra Curry', v: 291, position: 3 },
        ],
      }
    case 'tabular':
      return {
        shape: 'tabular',
        columns: [
          { key: 'tienda', title: 'Tienda', numeric: false },
          { key: 'venta', title: 'Venta', numeric: true },
        ],
        rows: [
          { tienda: 'Perisur', venta: n * 0.2 },
          { tienda: 'Antara', venta: n * 0.17 },
        ],
      }
    case 'prose':
      return {
        shape: 'prose',
        headline: 'La venta crecio por medios pagos, y el inventario no acompano.',
        pillars: [
          { label: 'Venta', value: 'USD 4.28M', note: '+6.4% vs ago' },
          { label: 'Cobertura', value: '31 d' },
        ],
      }
    case 'composition':
      return {
        shape: 'composition',
        parts: [
          { label: 'Organico', v: n * 0.55 },
          { label: 'Pago', v: n * 0.31 },
          { label: 'Directo', v: n * 0.14 },
        ],
      }
    default:
      return { shape: 'scalar', v: n }
  }
}

/** El payload de un panel · lo comparten el batch y el preview con datos
 *  (`include=payloads`), igual que en el servicio, donde los arma el mismo
 *  `batchForRole`. Dos generadores de datos falsos se separan. */
function payloadDelMock(id: string, i: number): Record<string, unknown> {
  if (PANELES_BRAND.has(id)) {
    // La pestaña Brand: cifras de octubre medidas, siempre disponibles.
    return {
      status: 'AVAILABLE',
      governance: { ...gobiernoBrand(id), layer: 'GOLD', freshness: new Date().toISOString(), catalog_version: 4 },
      value: valorBrand(id),
      ...(presentacionBrand(id) === undefined ? {} : { presentation: presentacionBrand(id) }),
    }
  }
  if (id === PANEL_EMBUDO) {
    // Las proporciones del frame —100 · 44,6 · 8,2 · 3,1 · 1,31 %— en
    // volúmenes. La primera etapa va con su `v` explícita, que es lo que
    // `transformFlow` necesita (`from_v`) porque no tiene entrantes.
    const etapas = [
      ['visitas', 'Visitas', 2_127_063],
      ['producto', 'Producto visto', 948_670],
      ['carrito', 'Agregado al carrito', 174_419],
      ['checkout', 'Checkout iniciado', 65_939],
      ['orden', 'Orden', 27_865],
    ] as const
    return {
      status: 'AVAILABLE',
      governance: { base: 'Sesiones del sitio, del mes', layer: 'GOLD', source: 'Analítica de sitio', freshness: new Date().toISOString(), catalog_version: 4 },
      value: {
        shape: 'flow',
        stages: etapas.map(([id, label, v]) => ({ id, label, v })),
        links: etapas.slice(1).map(([id, , v], k) => ({ from: etapas[k]![0], to: id, v })),
      },
    }
  }
  if (id === PANEL_EJE_DOBLE) {
    // Visitas y conversión: dos series, dos unidades, cada una en su magnitud.
    const meses = ['abr', 'may', 'jun', 'jul', 'ago', 'sep']
    return {
      status: 'AVAILABLE',
      governance: { base: 'Sesiones del sitio', layer: 'GOLD', source: 'Analítica de sitio', freshness: new Date().toISOString(), catalog_version: 4 },
      value: {
        shape: 'multi_series',
        series: [
          { label: 'Visitas', unit: 'sesiones', points: meses.map((t, k) => ({ t, v: 410_000 + k * 23_000 })) },
          { label: 'CVR', unit: '%', points: meses.map((t, k) => ({ t, v: [1.6, 1.4, 1.9, 2.1, 1.8, 2.3][k] ?? 0 })) },
        ],
      },
    }
  }
  return (
    PANELES_MUESTRARIO.has(id)
      ? {
          status: 'AVAILABLE',
          governance: {
            base: '312 SKU críticos sobre 18.240 activos',
            layer: 'GOLD',
            source: 'ERP',
            freshness: new Date().toISOString(),
            catalog_version: 4,
          },
          value: valorPara(formaDe(id), i),
        }
      : i % 4 === 3
      ? { status: 'BLOCKED', reason: 'Su fuente tiene 31 h y se refresca cada hora', unlocks_with: 'Esperar la próxima materialización' }
      : {
          status: i % 4 === 2 ? 'DEGRADED' : 'AVAILABLE',
          governance: {
            base: '312 SKU críticos sobre 18.240 activos',
            layer: 'GOLD',
            source: 'ERP',
            freshness: new Date().toISOString(),
            catalog_version: 4,
          },
          // **El valor tiene que corresponder a la FORMA de su métrica.**
          // Hasta el 2026-09-16 esto emitía `{ valor, delta }` para todos:
          // ni la forma del cable ni la del contrato. El adaptador lo
          // rechazaba con razón —«El valor no declara su forma»— y **la
          // consola del modo mock se veía rota**, que es justo lo que este
          // modo existe para evitar. Se descubrió abriéndolo en el
          // navegador por primera vez.
          value: valorPara(formaDe(id), i),
          // **En español desde el 2026-09-28, porque el servicio lo
          // cambió y nosotros no lo pedimos.** El copy medido contra
          // `f70cec2`, textual — un mock que se queda con la frase vieja
          // hace que el modo mock muestre un idioma que el producto ya no
          // habla, y es lo que se ve al abrirlo.
          //
          // Va con `unlocks_with`, que el real también manda: §8 pide que
          // un estado diga qué lo desbloquea, y sin las dos frases este
          // modo no deja mirar la gramática completa.
          ...(i % 4 === 2
            ? {
                reason:
                  'Esta métrica todavía no se calculó con datos reales; el valor que se muestra es de referencia',
                unlocks_with: 'Falta registrar la fuente de datos de esta métrica',
              }
            : {}),
        }
  )
}

export const worker = setupWorker(
  /* ── Acceso ─────────────────────────────────────────────────────────────── */
  http.post(`${API}/auth/login`, async () => {
    // **Cualquier credencial entra**, y el usuario que devuelve es `admin`: ese
    // es todo el punto de este modo. Con una contraseña de verdad acá se estaría
    // fingiendo una autenticación que no existe.
    await delay(120)
    return ok({ token: 'token-de-desarrollo', user: usuario })
  }),
  http.get(`${API}/auth/token-info`, () => ok({ user: usuario })),

  /* ── Consola ────────────────────────────────────────────────────────────── */
  http.get(`${API}/config/me`, async () => {
    await delay(200)
    return ok(contexto)
  }),
  // **Arreglos desnudos**, no `{ metrics }` ni `{ blocks }`: es lo que sale de
  // `SendSuccess(c, 200, metrics)` en Go.
  http.get(`${API}/config/catalog`, () => ok(catalogo)),
  http.get(`${API}/config/blocks`, () => ok(bloques)),
  /* **El repertorio, y hasta el 2026-09-30 no tenía handler.** MSW avisaba
     «intercepted a request without a matching request handler» en la consola del
     navegador y la aplicación seguía andando: `usePlots` caía a lista vacía y
     `plotProblemOf` devuelve `undefined` con el repertorio vacío —lo dice su
     propia guardia— así que **ningún mínimo ni tope se ejercitaba en `dev:mock`**.

     Se sirve el JSON GENERADO y no una copia a mano: lo emite `tools/gen-plots.py`
     junto con los otros dos, de modo que las 49 filas de acá son las mismas que
     las del servicio. Una tercera tabla escrita aparte es cómo se desincroniza. */
  http.get(`${API}/config/plots`, () => ok(repertorio)),
  http.get(`${API}/config/tabs/:tabId`, ({ params }) => {
    const d = estado.detalles.get(LAYOUT_PUB)
    const t = d?.tabs.find((x) => x.tab.id === params['tabId'])
    if (t === undefined) return mal('tab not found', 404)
    // **Este `map` copia campo por campo, y por eso silencia los nuevos.**
    // `chart` y `key` existían en `datos.ts` y no llegaban a la consola porque
    // acá no estaban escritos: el gráfico apilado se dibujaba como dos líneas,
    // que es un dibujo equivocado y no un panel roto. Lo encontró abrirlo.
    //
    // Se deja el copiado explícito a propósito —un `...p` haría que el mock
    // devolviera campos que el cable no declara, que es la otra forma de
    // mentir— pero queda anotado: **un campo nuevo del cable se agrega acá
    // también**, y el síntoma de olvidarlo es que se vea bien.
    return ok({
      tab: {
        id: t.tab.id,
        name: t.tab.name,
        key: t.tab.key,
        operational_question: t.tab.operational_question,
        sort_order: t.tab.sort_order,
      },
      panels: t.panels.map((p) => ({
        id: p.id, metric_id: p.metric_id, type: p.type,
        col_start: p.col_start, col_span: p.col_span, row_span: p.row_span,
        chart: p.chart, note: p.note,
        // **`options` FALTABA, y con él todos los params de layout** · agregado
        // el 2026-09-29. El aviso de arriba acertó dos veces: la primera con
        // `chart`, y ésta. Mientras no estuvo, **ningún panel del modo mock
        // recibió un solo param** —ni `meter`, ni `comparative`, ni `cut`, ni
        // `order`—, así que todo lo que un param cambia se veía con el default
        // y parecía correcto.
        //
        // Lo destapó el BULLET, que sin `maximum` cae a «sin máximo declarado»:
        // un panel que dice por qué no dibuja es lo único que hace ruido cuando
        // el param se pierde. Los demás params se pierden en silencio.
        //
        // El servicio real lo manda siempre, vacío incluido — medido contra
        // `de881e1`: el panel de prosa trae `"options": {}`.
        options: p.options,
      })),
    })
  }),
  http.post(`${API}/config/panels:batch`, async ({ request }) => {
    const { panel_ids } = (await request.json()) as { panel_ids: string[] }
    await delay(400)
    // **Uno de cada cuatro llega degradado y uno bloqueado.** Con todo en
    // DISPONIBLE, los siete estados de §8 no se ven nunca — que es justamente lo
    // que este modo existe para poder mirar.
    return ok(Object.fromEntries(panel_ids.map((id, i) => [id, payloadDelMock(id, i)])))
  }),
  http.put(`${API}/config/me/preferences`, () => ok({ theme: 'dark' })),

  /** El chat contextual · F3.3.
   *
   *  **Responde el CABLE, no nuestro vocabulario interno**: `event:` en una
   *  línea y `data:` con las claves del servicio en otra. Es la única forma de
   *  que este modo sirva para mirar el chat — un mock que hablara el dialecto
   *  de `api/types` volvería a esconder exactamente la frontera que dejó pasar
   *  que el chat no pintara una sola palabra.
   *
   *  **Manda `event: data` desde el 2026-09-22** · F3.6 se destrabó con
   *  `55e8419`, que agregó la BASE, la familia, la capa, la fuente, la versión
   *  del catálogo y las dos frescuras. */
  // **El selector del admin** · 2026-10-06. La forma es la medida en QA ese
  // día; los nombres de tenant son los del mock, para que el defecto —el agente
  // del tenant del usuario— caiga en uno que exista acá.
  http.get(`${API}/chat/agents`, () =>
    ok([
      { id: '0b7e1d2c-0000-4000-8000-000000000001', name: 'Under Armour México', target_role: 'Planner', tenant_id: contexto.tenant.id, tenant_name: contexto.tenant.name },
      { id: '0b7e1d2c-0000-4000-8000-000000000002', name: 'Terpel Lubricantes ', target_role: 'admin', tenant_id: '0b7e1d2c-0000-4000-8000-0000000000aa', tenant_name: 'Lobueno Analytics Terpel' },
    ]),
  ),
  /** El historial de hilos · F3.7. **Con los DOS ids**, que es lo que hay que
   *  poder mirar: el uuid nombra la fila y el entero continúa la conversación.
   *  Uno de los tres va sin contexto de panel, como los hilos viejos. */
  http.get(`${API}/config/chat/threads`, ({ request }) => {
    const panel = new URL(request.url).searchParams.get('panel_id') ?? 'p-1'
    const base = {
      agent_id: 'a-1', agent_name: 'UA MX', role: 'Planner',
      tab_id: 'tab-1', tab_name: 'Ecommerce Overview',
      metric_id: 'm-1', metric_key: 'ventas_dia',
    }
    return ok([
      {
        ...base, id: '3f1d0a6e-0000-4000-8000-000000000001', thread_id: 41,
        thread_name: 'hilo 41', first_message_preview: '¿Por qué cayó la venta la semana pasada?',
        panel_id: panel, period: '2026-09', metric_name: 'Ventas 1',
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      },
      {
        ...base, id: '3f1d0a6e-0000-4000-8000-000000000002', thread_id: 39,
        thread_name: 'hilo 39', first_message_preview: '¿Qué tiendas quedaron sin cobertura?',
        panel_id: panel, period: '2026-08', metric_name: 'Ventas 1',
        created_at: '2026-08-14T10:00:00Z', updated_at: '2026-08-14T10:00:00Z',
      },
      {
        // Sin contexto: abierto antes de que existiera. La fila se dibuja igual.
        ...base, id: '3f1d0a6e-0000-4000-8000-000000000003', thread_id: 12,
        thread_name: 'hilo 12', first_message_preview: 'Una pregunta vieja, sin panel',
        period: '', metric_name: '', metric_key: '', tab_name: '',
        created_at: '2026-07-02T10:00:00Z', updated_at: '2026-07-02T10:00:00Z',
      },
    ])
  }),

  /** Qué preguntar sobre un panel · §PEN:C3. Deterministas del lado del
   *  servicio: acá se devuelven tres fijas, que es lo que hay que poder mirar. */
  http.get(`${API}/config/panels/:panelId/chat-suggestions`, () => ok([
    { question: '¿Por qué cayó contra el mes anterior?', intent: 'explain' },
    { question: '¿Qué está impulsando esta cifra?', intent: 'drivers' },
    { question: '¿Cómo se reparte por canal?', intent: 'breakdown' },
  ])),

  /** ── C2 · EL DRILL-DOWN · F3.9 · §PEN:C2 ───────────────────────────────
   *
   *  **Las dos rutas van acá para poder MIRAR la hoja**, que es la mitad de la
   *  regla que los ocho defectos del 2026-09-16/17 dejaron escrita: ninguno lo
   *  encontró una prueba, los ocho salieron de usar la aplicación.
   *
   *  **`supported` sale de la FORMA de la métrica, no de un índice.** En el
   *  servicio real el reparto medido es 7 de 15, y los siete que soportan son los
   *  escalares —ventas, inversión, retorno, órdenes, visitas, unidades— mientras
   *  los ocho que no son la prosa, la matriz, el flujo y las series. Acá se
   *  reproduce con esa misma regla, así que en pantalla se ve lo que importa:
   *  **unos paneles con «Ver detalle» y otros sin él**, que es la regla del CTA
   *  muerto en acción. Un mock que lo pintara en los quince escondería justo eso. */
  http.get(`${API}/config/panels/:panelId/drilldown/dimensions`, ({ params }) => {
    const id = String(params['panelId'])
    const dims = dimensionesDe(id)
    return ok({
      panel_id: id,
      metric_key: claveDe(id),
      supported: dims.length > 0,
      // `[]` y no `null`: el servicio inicializa el DTO con `[]string{}`.
      dimensions: dims,
    })
  }),

  /** La desagregación · **con las formas MEDIDAS, no con tres filas cómodas**.
   *
   *  Lo medido el 2026-09-30 contra el servicio, que es lo que hay que poder ver:
   *
   *  · `platform` → 37 ítems, **29 de ellos en cero**, y `row_count: 39`.
   *  · `day` → 30 ítems, `row_count: 30`, ordenados por etiqueta.
   *  · `week` → 5 ítems, el primer balde empieza en el mes anterior.
   *
   *  **Los 29 ceros están a propósito** y no son relleno: con dato real la hoja
   *  dibuja 37 barras de las que 29 miden cero, y eso hay que verlo en vez de
   *  deducirlo. Y **el 39 contra 37 es la trampa del cable**: `row_count` es lo
   *  que Snowflake devolvió, no los ítems que sobrevivieron a la transformación. */
  http.post(`${API}/config/panels/:panelId/drilldown`, async ({ request, params }) => {
    const id = String(params['panelId'])
    const { dimension, period } = (await request.json()) as { dimension: string; period: string }
    const dims = dimensionesDe(id)
    await delay(500)
    if (dims.length === 0) return mal('la métrica no soporta drill-down', 422)
    if (!dims.includes(dimension)) {
      return mal(`dimensión inválida para esta métrica: soportadas [${dims.join(' ')}]`, 400)
    }
    const items = itemsDe(dimension)
    return ok({
      panel_id: id,
      metric_key: claveDe(id),
      // **En inglés**, igual que lo mide el servicio: los paneles del dashboard
      // por defecto apuntan a las métricas de la semilla. Escribirlo en español
      // acá escondería el pedido que la hoja declara.
      metric_name: 'Sales',
      dimension,
      period,
      // Cableado del lado del servicio, igual en las tres dimensiones.
      shape: 'categorical',
      value: { shape: 'categorical', items },
      // **Dos más que los ítems en `platform`**, que es lo medido: 39 contra 37.
      row_count: dimension === 'platform' ? items.length + 2 : items.length,
      queried_at: new Date().toISOString(),
    })
  }),

  http.post(`${API}/config/chat`, async ({ request }) => {
    const { question, tab_context } = (await request.json()) as { question: string; tab_context?: unknown }

    const trama = (evento: string, datos: unknown) =>
      `event: ${evento}\ndata: ${JSON.stringify(datos)}\n\n`

    const fragmentos = [
      'Cayó 12% contra el mes anterior. ',
      'El quiebre se concentra en 312 SKU de la familia de inventario, ',
      'todos con cobertura menor a siete días.\n\n',
      // Una tabla y recomendaciones · 2026-10-07. Es lo que el agente escribe
      // en Snowflake Intelligence, y hasta hoy la tabla se unía en un párrafo.
      // Separador, cita y cursiva · 2026-10-27, como los escribió el agente en
      // QA ese día y se veían crudos.
      '> ⚠️ **Nota clave:** la semana anterior tuvo el evento *Armour Week*.\n\n',
      '---\n\n',
      '| Canal | Ventas | Variación |\n|---|---:|---:|\n',
      '| Web | $82,300 | **-14%** |\n| App | $46,100 | -8% |\n\n',
      '### Recomendaciones\n',
      '1. Reponer los 312 SKU antes del fin de semana.\n',
      '2. Pausar la pauta de los productos sin cobertura.\n\n',
      '### Límite declarado\n',
      'No cubre las tiendas sin lectura de inventario en el período.',
    ]

    const encoder = new TextEncoder()
    return new HttpResponse(
      new ReadableStream({
        async start(controller) {
          controller.enqueue(
            encoder.encode(
              trama('thread_info', {
                thread_id: 41,
                parent_message_id: 7,
                user_thread_id: '3f1d0a6e-0000-4000-8000-000000000001',
              }),
            ),
          )
          controller.enqueue(encoder.encode(trama('thinking', { status: 'running', message: question })))
          // De a fragmentos y con pausa: sin esto el texto aparece entero y el
          // estado de streaming no se ve nunca, que es la mitad de lo que hay
          // que poder mirar.
          for (const [i, text] of fragmentos.entries()) {
            await delay(220)
            controller.enqueue(encoder.encode(trama('delta', { text })))
            // **Una tabla ancha A MITAD de la respuesta** · 2026-10-27. Es como
            // llega `response.table` de Cortex: en el lugar donde el agente la
            // puso, entre dos párrafos. Sirve para mirar las dos cosas que se
            // arreglaron ese día —que quede bajo su párrafo y que se lea fila
            // por fila— y es ancha a propósito, para ver el scroll horizontal.
            // La forma es la capturada en `tests/api/chat.test.ts`.
            if (i === 2) {
              controller.enqueue(
                encoder.encode(
                  trama('data', {
                    shape: 'tabular',
                    data: {
                      shape: 'tabular',
                      columns: [
                        { key: 'label', title: 'Plataforma', numeric: false },
                        { key: 'investment', title: 'Inversión', numeric: true },
                        { key: 'revenue', title: 'Ingresos', numeric: true },
                        { key: 'roas', title: 'ROAS', numeric: true },
                        { key: 'clicks', title: 'Clics', numeric: true },
                        { key: 'impressions', title: 'Impresiones', numeric: true },
                        { key: 'ctr', title: 'CTR %', numeric: true },
                        { key: 'cpc', title: 'CPC', numeric: true },
                        { key: 'share_pct', title: 'Participación %', numeric: true },
                      ],
                      rows: [
                        { label: 'Google', investment: 63777.61, revenue: 412300.4, roas: 6.46, clicks: 182340, impressions: 4120330, ctr: 4.43, cpc: 0.35, share_pct: 57.36 },
                        { label: 'Meta', investment: 33562.86, revenue: 131562.74, roas: 3.92, clicks: 96120, impressions: 3820110, ctr: 2.52, cpc: 0.35, share_pct: 30.19 },
                        { label: 'TikTok', investment: 9120.4, revenue: 21880.1, roas: 2.4, clicks: 40110, impressions: 2210400, ctr: 1.81, cpc: 0.23, share_pct: 8.2 },
                        { label: 'Pinterest', investment: 2399.13, revenue: 5120.9, roas: 2.13, clicks: 8120, impressions: 610220, ctr: 1.33, cpc: 0.3, share_pct: 2.16 },
                        { label: 'Bing', investment: 2320.5, revenue: 9020.3, roas: 3.89, clicks: 6420, impressions: 240110, ctr: 2.67, cpc: 0.36, share_pct: 2.09 },
                      ],
                    },
                    provenance: {
                      source: 'cortex_agent', metric_key: '', period: '2026-09', sql_available: true,
                      base: '', base_source: '', family: '', layer: '', source_system: '',
                      catalog_version: 0, freshness: '', queried_at: new Date().toISOString(),
                    },
                  }),
                ),
              )
            }
          }
          // La cifra, con su procedencia completa · F3.6.
          controller.enqueue(
            encoder.encode(
              trama('data', {
                shape: 'scalar',
                data: { shape: 'scalar', v: 128400 },
                provenance: {
                  source: 'cortex_agent', tool: 'cortex_analyst',
                  metric_key: 'ventas_dia', period: '2026-09', sql_available: true,
                  base: '312 SKU críticos sobre 18.240 activos', base_source: 'catalog',
                  family: 'demand', layer: 'GOLD', source_system: 'ERP',
                  catalog_version: 4,
                  freshness: '2026-09-21T08:00:00Z',
                  queried_at: new Date().toISOString(),
                },
              }),
            ),
          )
          // **El gráfico del agente, como lo manda `7b717aa`** · 2026-10-07.
          // `response.chart` sale como `raw` con el spec Vega-Lite adentro, y
          // en la PESTAÑA la procedencia viaja sin familia: es lo que hace
          // `provenanceFromContext`, y por eso ahí se ve declarado.
          controller.enqueue(
            encoder.encode(
              trama('data', {
                shape: 'raw',
                data: {
                  shape: 'chart',
                  chart_spec: JSON.stringify({
                    title: 'Ventas diarias · últimas cuatro semanas',
                    mark: { type: 'line', color: '#E11A2B' },
                    encoding: {
                      x: { field: 'SEMANA', type: 'temporal' },
                      y: { field: 'VENTAS', type: 'quantitative' },
                    },
                    data: {
                      values: [
                        { SEMANA: '2026-09-01', VENTAS: '146200' },
                        { SEMANA: '2026-09-08', VENTAS: '141800' },
                        { SEMANA: '2026-09-15', VENTAS: '133900' },
                        { SEMANA: '2026-09-22', VENTAS: '128400' },
                      ],
                    },
                  }),
                },
                provenance: {
                  source: 'cortex_agent', tool: 'data_to_chart',
                  metric_key: tab_context === undefined ? 'ventas_dia' : '',
                  period: '2026-09', sql_available: true,
                  base: tab_context === undefined ? 'Pedidos completados' : '',
                  base_source: tab_context === undefined ? 'catalog' : '',
                  family: tab_context === undefined ? 'demand' : '',
                  layer: tab_context === undefined ? 'GOLD' : '',
                  source_system: tab_context === undefined ? 'ERP' : '',
                  catalog_version: 4,
                  freshness: '',
                  queried_at: new Date().toISOString(),
                },
              }),
            ),
          )
          controller.enqueue(
            encoder.encode(
              trama('sql', {
                sql: 'select sku, cobertura_dias\n  from gold.inventario\n where periodo = :periodo\n   and cobertura_dias < 7',
                tool: 'cortex_analyst',
              }),
            ),
          )
          controller.enqueue(encoder.encode(trama('done', {})))
          controller.close()
        },
      }),
      { headers: { 'content-type': 'text/event-stream' } },
    )
  }),

  /* ── Admin y builder ────────────────────────────────────────────────────── */
  http.get(`${API}/admin/tenants`, () => ok(tenants)),
  /* ── EL CLIENTE EN ALTA DEVUELVE VACÍO EN SUS DOS RUTAS · §PEN:A2, F5.20 ───
   *
   * **Las dos, y por eso el `if` está acá y no en el componente.** El estado de
   * alta se DERIVA de no tener roles ni catálogo: si el catálogo siguiera
   * respondiendo las treinta métricas de arriba, el cliente daría «Activo» y el
   * frame que se quiere mirar no se podría mirar. Es la misma razón por la que
   * hay un tercer cliente: contra el servicio este estado no existe. */
  http.get(`${API}/admin/tenants/:id/catalog`, ({ params }) =>
    ok(params['id'] === TENANT_EN_ALTA ? [] : catalogo),
  ),
  /** **Y tampoco tiene layout** · lo encontró MIRAR la pantalla: con los layouts
   *  compartidos, la cabecera del cliente en alta decía «0 rol(es) · 3 pestaña(s)
   *  · 24 paneles», o sea que un cliente sin nada mostraba las pestañas de otro.
   *  Un cliente en alta no publicó todavía; ése es el punto del estado. */
  http.get(`${API}/admin/tenants/:id/layouts`, ({ params }) =>
    ok(params['id'] === TENANT_EN_ALTA ? [] : estado.layouts),
  ),

  /** **Igual que el servicio desde el 2026-10-07**: `dashboard_id` omitido es
   *  el por defecto, y el borrador nace VACÍO —la copia la hace el front con un
   *  `PUT`, ver `crearBorrador`—. Antes este mock copiaba solo y ponía todo en
   *  `DASH_A`, que escondía el defecto de no mandar el dashboard. */
  http.post(`${API}/admin/tenants/:id/layouts`, async ({ request }) => {
    const { version_id, dashboard_id } = (await request.json()) as { version_id?: string; dashboard_id?: string }
    const nuevo = {
      id: crypto.randomUUID(), tenant_id: tenants[0]!.id,
      dashboard_id: dashboard_id ?? estado.dashboards.find((d) => d.is_default)?.id ?? DASH_A,
      status: 'draft' as string,
      version_id: version_id ?? '', published_at: null as string | null,
    }
    estado.layouts = [nuevo, ...estado.layouts]
    estado.detalles.set(nuevo.id, { layout: nuevo, tabs: [] })
    return HttpResponse.json({ success: true, data: nuevo }, { status: 201 })
  }),

  http.get(`${API}/admin/tenants/:id/dashboards`, ({ params }) =>
    ok(params['id'] === TENANT_EN_ALTA ? [] : estado.dashboards),
  ),

  http.post(`${API}/admin/tenants/:id/dashboards`, async ({ request }) => {
    const { name, is_default } = (await request.json()) as { name: string; is_default?: boolean }
    const nuevo = {
      id: crypto.randomUUID(), tenant_id: tenants[0]!.id, name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), is_default: is_default === true, is_archived: false,
      history_months: 12,
    }
    // **Un archivado sigue ocupando su slug**, igual que en el servicio.
    if (estado.dashboards.some((d) => d.slug === nuevo.slug)) return mal('ya existe un dashboard con ese slug', 409)
    if (nuevo.is_default) estado.dashboards = estado.dashboards.map((d) => ({ ...d, is_default: false }))
    estado.dashboards = [...estado.dashboards, nuevo]
    return HttpResponse.json({ success: true, data: nuevo }, { status: 201 })
  }),

  /** **Como `ArchiveDashboard` de `f1ccbbe`**: 404 si no existe, idempotente
   *  si ya estaba, 409 con su texto si es el por defecto. Y la consola deja de
   *  verlo, que acá es sacarlo de `contexto.dashboards`. */
  http.post(`${API}/admin/dashboards/:id/archive`, ({ params }) => {
    const d = estado.dashboards.find((x) => x.id === params['id'])
    if (d === undefined) return mal('dashboard no encontrado', 404)
    if (d.is_archived === true) return ok(d)
    if (d.is_default) return mal('no se puede archivar el dashboard default: marque otro como default antes', 409)
    const archivado: WireDashboard = { ...d, is_archived: true, archived_at: new Date().toISOString() }
    estado.dashboards = estado.dashboards.map((x) => (x.id === d.id ? archivado : x))
    contexto.dashboards = contexto.dashboards.filter((x) => x.id !== d.id)
    return ok(archivado)
  }),

  http.get(`${API}/admin/layouts/:id`, ({ params }) => {
    const d = estado.detalles.get(params['id'] as string)
    return d === undefined ? mal('layout not found', 404) : ok(d)
  }),

  /* ── B6 · el historial y la reversión · §PEN:B6 ──────────────────────────
   *
   * **Es la ruta de `dashboards` y no la de `layouts`**, igual que en el
   * servicio: aquella filtra por layout y devuelve una fila sola, porque
   * revertir COPIA a un layout nuevo y cada layout se publica una vez. Sin este
   * handler B6 en modo mock pintaba «no se pudo traer el historial», que es un
   * fallo nuestro leído como uno del servicio.
   */
  http.get(`${API}/admin/dashboards/:id/publications`, ({ params }) =>
    ok(estado.publicaciones.filter((p) => p.dashboard_id === params['id'])),
  ),

  /** Revertir **publica una versión nueva**, no reactiva la archivada. El estado
   *  en memoria hace lo mismo: el destino pasa a `published`, el que estaba se
   *  archiva, y queda una fila más con `action: 'rollback'`. Sin eso el botón se
   *  apretaría y la lista no cambiaría, que es el defecto silencioso que el hook
   *  describe. */
  http.post(`${API}/admin/layouts/:id/revert`, async ({ params, request }) => {
    const desde = params['id'] as string
    const { to_layout_id } = (await request.json()) as { to_layout_id?: string }
    const destino = estado.layouts.find((l) => l.id === to_layout_id)
    if (destino === undefined) return mal('layout not found', 404)
    if (destino.id === desde) return mal('no se puede revertir a sí mismo', 409)
    estado.layouts = estado.layouts.map((l) =>
      l.id === desde
        ? { ...l, status: 'archived' }
        : l.id === destino.id
          ? { ...l, status: 'published' }
          : l,
    )
    estado.publicaciones = [
      {
        ...estado.publicaciones[0]!,
        id: crypto.randomUUID(),
        layout_id: destino.id,
        version_id: `rollback-${destino.version_id}`,
        action: 'rollback',
        previous_layout_id: desde,
        created_at: new Date().toISOString(),
      },
      ...estado.publicaciones,
    ]
    return ok(estado.layouts.find((l) => l.id === destino.id))
  }),

  http.put(`${API}/admin/layouts/:id`, async ({ params, request }) => {
    const id = params['id'] as string
    const layout = estado.layouts.find((l) => l.id === id)
    // **El 409 de verdad**, que es el que hace útil a la barra de guardado: el
    // servicio solo deja editar borradores.
    if (layout?.status === 'published') return mal('layout is published', 409)

    const cuerpo = (await request.json()) as {
      tabs: { id?: string; name: string; key?: string; operational_question: string; sort_order: number; role_ids?: string[]; panels?: unknown[] }[]
    }
    await delay(300)
    const d = {
      layout: layout ?? estado.layouts[0]!,
      // **Una pestaña sin `id` gana uno nuevo**, como el servicio: es lo que
      // hace que el segundo guardado no duplique.
      tabs: cuerpo.tabs.map((t) => ({
        tab: {
          id: t.id ?? crypto.randomUUID(),
          layout_version_id: id,
          name: t.name,
          // **La `key` se SLUGIFICA, y omitirla la deriva del nombre.** Medido
          // el 2026-09-28 contra `f70cec2`: `"  MI-Clave  "` se guarda como
          // `mi-clave`, y `"Visión General"` sin key queda `vision-general` —
          // los acentos se van. Su documento decía sólo «recortado».
          //
          // **El mock lo replica en vez de guardar lo que le llegó**, porque un
          // mock que devuelve el valor tal cual esconde justo la transformación:
          // el builder mandaría `"Visión General"` y vería `"Visión General"`,
          // y el día que se compare contra el real no coincidiría.
          key: slug(t.key ?? t.name),
          operational_question: t.operational_question,
          sort_order: t.sort_order,
          role_ids: t.role_ids ?? [],
        },
        panels: (t.panels ?? []).map((p) => {
          const q = p as { id?: string; metric_id: string; type: string; col_start: number; col_span: number; row_span: number; options?: unknown; chart?: string; note?: string }
          return {
            id: q.id ?? crypto.randomUUID(), tab_id: t.id ?? '', metric_id: q.metric_id,
            type: q.type, col_start: q.col_start, col_span: q.col_span, row_span: q.row_span,
            // **Recortado y en minúsculas**, medido: `"  Waterfall  "` →
            // `waterfall`. Ausente queda cadena vacía, que es el gráfico por
            // defecto del bloque y lo que salen los doce publicados.
            chart: (q.chart ?? '').trim().toLowerCase(),
            note: (q.note ?? '').trim(),
            // **Siempre va, vacío si no hay** · alineado el 2026-09-29 con lo
            // medido: el servicio manda `"options": {}` en el panel de prosa,
            // no omite la clave. El spread condicional de antes hacía que el
            // tipo saliera opcional acá y requerido en `datos.ts`.
            options: (q.options ?? {}) as Record<string, unknown>,
          }
        }),
      })),
    }
    estado.detalles.set(id, d)
    return ok(d)
  }),

  http.post(`${API}/admin/layouts/:id/validate`, async ({ params }) => {
    await delay(500)
    const d = estado.detalles.get(params['id'] as string)
    // **200 aunque sea inválido** · el 200 dice que la validación corrió. Y lo
    // que marca es una pestaña sin pregunta operativa, que es la regla dura.
    const errors = (d?.tabs ?? [])
      .filter((t) => t.tab.operational_question.trim() === '')
      .map((t) => ({
        tab_id: t.tab.id,
        field: 'operational_question',
        message: 'una pestaña que no contesta una pregunta no se compone',
      }))
    return ok({ valid: errors.length === 0, errors })
  }),

  http.post(`${API}/admin/layouts/:id/publish`, async ({ params }) => {
    const id = params['id'] as string
    await delay(400)
    const d = estado.detalles.get(id)
    if ((d?.tabs ?? []).some((t) => t.tab.operational_question.trim() === '')) {
      return mal('invalid panels', 422)
    }
    // Publicar **demota al anterior**: solo hay uno publicado por tenant.
    estado.layouts = estado.layouts.map((l) => ({
      ...l,
      status: l.id === id ? 'published' : l.status === 'published' ? 'draft' : l.status,
      published_at: l.id === id ? new Date().toISOString() : l.published_at,
    }))
    return ok(estado.layouts.find((l) => l.id === id))
  }),

  /* ── B4.8 y B4.9 · del fork ─────────────────────────────────────────────── */
  /** El agente del cliente · F4.4. **Con toda la plomería**, que es lo que hay
   *  que poder mirar: si `snowflake_db` o el warehouse aparecen en la pantalla,
   *  se ven acá. Uno inactivo, para que los dos estados se vean. */
  // A5 · las tres saludes, para poder MIRAR la pantalla. Contra el servicio real
  // las cuatro fuentes llegan sin carga, así que `DEGRADADA` y `AL_DIA` sólo se
  // ven acá — y la degradada es el ejemplo literal del `.pen`: 31 h sobre una
  // fuente horaria con tolerancia 2×.
  // ── A3 · LOS USUARIOS · agregados el 2026-09-26 ───────────────────────────
  //
  // **No había handler de usuarios y A3 nunca se pudo MIRAR con datos acá.** El
  // modo mock existe para ver pantallas, y ésta salía con su vacío de alta.
  //
  // Los números son los del dibujo —«17 usuarios · 2 clientes con usuarios»— y
  // por eso `total` NO coincide con el largo de la lista: es lo que pasa cuando
  // la ruta pagina, y con los dos iguales nadie vería la diferencia entre el
  // conteo del servicio y un `length` nuestro.
  //
  // Los tres estados que el dibujo pinta: activo con acceso, activo que **nunca
  // entró** —`last_login_at: null`, que no es lo mismo que suspendido— y
  // suspendido. El tercero del dibujo, «invitación pendiente», no está: el cable
  // no lo distingue y **inventarlo acá sería inventarlo en la pantalla**.
  http.get(`${API}/admin/users`, () => ok({
    total: 17,
    tenants: 2,
    users: [
      {
        id: 'u-1', tenant_id: 't-1', tenant_name: 'Under Armour México',
        email: 'sofia.marin@underarmour.com', first_name: 'Sofía', last_name: 'Marín',
        role: 'planner', role_id: 'r-pla', last_login_at: '2026-09-25T14:10:00Z',
        is_active: true, created_at: '2026-08-14T10:00:00Z',
      },
      {
        id: 'u-2', tenant_id: 't-1', tenant_name: 'Under Armour México',
        email: 'gerardo.riarte@buentipo.com', first_name: 'Gerardo', last_name: 'Riarte',
        role: 'admin', role_id: 'r-adm', last_login_at: '2026-09-26T08:02:00Z',
        is_active: true, created_at: '2026-07-01T10:00:00Z',
      },
      {
        id: 'u-3', tenant_id: 't-1', tenant_name: 'Under Armour México',
        email: 'nuevo.ingreso@underarmour.com', first_name: 'Nuevo', last_name: 'Ingreso',
        role: 'planner', role_id: 'r-pla', last_login_at: null,
        is_active: true, created_at: '2026-09-24T09:00:00Z',
      },
      {
        id: 'u-4', tenant_id: 't-2', tenant_name: 'Cliente Dos',
        email: 'ana.paz@clientedos.com', first_name: 'Ana', last_name: 'Paz',
        role: 'ceo', role_id: 'r-ceo', last_login_at: '2026-09-20T11:00:00Z',
        is_active: false, created_at: '2026-06-02T10:00:00Z',
      },
    ],
  })),

  // La por-cliente, que sirve a A2 · sin `tenant_name`, igual que el servicio.
  http.get(`${API}/admin/tenants/:id/users`, () => ok([
    {
      id: 'u-1', tenant_id: 't-1',
      email: 'sofia.marin@underarmour.com', first_name: 'Sofía', last_name: 'Marín',
      role: 'planner', role_id: 'r-pla', last_login_at: '2026-09-25T14:10:00Z',
      is_active: true, created_at: '2026-08-14T10:00:00Z',
    },
  ])),

  http.get(`${API}/admin/tenants/:id/feeds`, () => ok([
    {
      key: 'merchant_center', name: 'Merchant Center', gold_table: 'shopping_feed',
      cadence_hours: 1, tolerance_factor: 2, source_labels: ['merchant center'],
      last_load_at: '2026-08-14T08:12:00Z', rows_processed: 48210, rows_failed: 0,
      freshness_hours: 31, status: 'degraded', metric_count: 4,
      metric_keys: ['feed_coverage', 'feed_quality', 'feed_vs_sales', 'feed_gap'],
      is_active: true,
    },
    {
      key: 'erp', name: 'ERP', gold_table: 'ecomm',
      cadence_hours: 24, tolerance_factor: 3, source_labels: ['erp'],
      last_load_at: '2026-09-25T06:00:00Z', rows_processed: 120440, rows_failed: 12,
      freshness_hours: 4, status: 'ok', metric_count: 5,
      metric_keys: ['sales', 'visits', 'executive_summary', 'goals_vs_actual', 'twelve_month_efficiency'],
      is_active: true,
    },
    {
      key: 'ga4', name: 'GA4', gold_table: '',
      cadence_hours: 24, tolerance_factor: 3, source_labels: ['ga4'],
      last_load_at: null, rows_processed: null, rows_failed: null,
      freshness_hours: null, status: 'unknown', metric_count: 1,
      metric_keys: ['visits'], is_active: true,
    },
  ])),

  /** **El historial arranca como QA el 2026-10-07**: sólo septiembre y octubre,
   *  que es lo único que el scheduler calcula —mes en curso y el anterior—. Lo
   *  demás hay que pedirlo desde A5, que es lo que este mock deja recorrer. */
  http.get(`${API}/admin/materialize/runs`, () => ok([...CORRIDAS].reverse())),

  /** **202 y la fila llega después**, como en el servicio: medido contra
   *  `7b717aa` el 2026-10-07, aparece a los ~5 s en `running` y termina a los
   *  ~8 s. Acá es más corto para mirarlo sin esperar, pero en el mismo orden. */
  http.post(`${API}/admin/tenants/:id/materialize`, async ({ request, params }) => {
    const { periods } = (await request.json()) as { periods?: string[] }
    const pedidos = periods ?? []
    pedidos.forEach((periodo, i) => {
      const fila = corrida(String(params.id), periodo, 'manual')
      setTimeout(() => CORRIDAS.push(fila), 1500 + i * 1200)
      setTimeout(() => terminar(fila), 3000 + i * 1200)
    })
    return HttpResponse.json(
      { success: true, data: { started: true, trigger: 'manual', tenant_id: params.id, role: 'admin', periods: pedidos } },
      { status: 202 },
    )
  }),

  /** **El cliente en alta tampoco tiene agente**, y que igual salga `BLOQUEADO`
   *  es lo que hay que poder mirar: la condición del bloqueo son los ROLES, no
   *  los agentes, y con los dos en cero las dos lecturas se ven idénticas. Para
   *  distinguirlas a mano, cambiá este `[]` por la lista de abajo: el bloque
   *  tiene que seguir diciendo `BLOQUEADO`. */
  http.get(`${API}/admin/tenants/:id/agents`, ({ params }) =>
    params['id'] === TENANT_EN_ALTA ? ok([]) : ok([
    {
      id: 'ag-1', tenant_id: 't-1', name: 'Agente UA MX', target_role: 'Planner',
      snowflake_db: 'DB_BT_UA', snowflake_schema: 'BT_UA_MART_ANALYTICS',
      snowflake_cortex_agent_name: 'SYNAPSE_AGENT', warehouse: 'WH_SYNAPSE',
      semantic_views: ['SYNAPSE_METRIC_CATALOG', 'SYNAPSE_SALES'],
      system_prompt_base: 'Sos el analista de UA MX.', is_active: true,
      created_at: '2026-09-01T10:00:00Z', updated_at: '2026-09-15T10:00:00Z',
    },
    {
      id: 'ag-2', tenant_id: 't-1', name: 'Agente de dirección', target_role: 'CEO',
      snowflake_db: 'DB_BT_UA', snowflake_schema: 'BT_UA_MART_ANALYTICS',
      snowflake_cortex_agent_name: 'SYNAPSE_AGENT_CEO', warehouse: 'WH_SYNAPSE',
      semantic_views: ['SYNAPSE_METRIC_CATALOG'],
      system_prompt_base: '', is_active: false,
      created_at: '2026-08-01T10:00:00Z', updated_at: '2026-09-02T10:00:00Z',
    },
  ])),

  http.get(`${API}/admin/tenants/:id/roles/composition`, async ({ params }) => {
    await delay(200)
    // Sin roles, que es lo que pone al cliente en alta · ver el catálogo arriba.
    return ok(params['id'] === TENANT_EN_ALTA ? [] : estado.roles)
  }),
  http.post(`${API}/admin/tenants/:id/roles`, async ({ request }) => {
    const r = (await request.json()) as { name: string; tab_ids?: string[]; hidden_metric_ids?: string[] }
    if (estado.roles.some((x) => x.name === r.name)) return mal('ya existe un rol con ese nombre', 409)
    const nuevo = {
      id: crypto.randomUUID(), tenant_id: tenants[0]!.id, name: r.name,
      tab_ids: r.tab_ids ?? [], hidden_metric_ids: r.hidden_metric_ids ?? [],
      layout_overrides: {}, user_count: 0,
    }
    estado.roles = [...estado.roles, nuevo]
    return HttpResponse.json({ success: true, data: nuevo }, { status: 201 })
  }),
  http.put(`${API}/admin/roles/:roleId`, async ({ params, request }) => {
    const r = (await request.json()) as { name: string; tab_ids?: string[]; hidden_metric_ids?: string[] }
    const id = params['roleId'] as string
    estado.roles = estado.roles.map((x) =>
      x.id === id ? { ...x, name: r.name, tab_ids: r.tab_ids ?? [], hidden_metric_ids: r.hidden_metric_ids ?? [] } : x,
    )
    return ok(estado.roles.find((x) => x.id === id))
  }),
  http.delete(`${API}/admin/roles/:roleId`, ({ params }) => {
    const id = params['roleId'] as string
    const r = estado.roles.find((x) => x.id === id)
    // **Con usuarios no se borra**, y el mensaje dice cuántos · es la regla de
    // B4.8 y lo que la pantalla muestra antes de ofrecer el botón.
    if (r !== undefined && r.user_count > 0) {
      return mal(`el rol tiene ${String(r.user_count)} usuario(s) asignado(s) · reasignalos antes de borrarlo`, 409)
    }
    estado.roles = estado.roles.filter((x) => x.id !== id)
    return new HttpResponse(null, { status: 204 })
  }),

  /** **La forma medida contra `7b717aa` el 2026-10-07**, no la del fork.
   *
   *  Hasta ese día leía `roleId` —el servicio pide `role_id` y da 400 sin él—
   *  y devolvía pestañas envueltas en `{tab, panels}` con `without_payloads`,
   *  que es la forma de nuestro fork de septiembre. **La vista previa del modo
   *  mock no podía funcionar con el cliente actual**, y nadie lo notó porque B5
   *  no dibujaba nada que se viera roto.
   *
   *  Con `include=payloads` arma el dato con `payloadDelMock`, el mismo del
   *  batch: en el servicio los dos salen de `batchForRole`. */
  http.get(`${API}/admin/layouts/:id/preview`, async ({ params, request }) => {
    await delay(300)
    const url = new URL(request.url)
    const rolId = url.searchParams.get('role_id') ?? ''
    if (rolId === '') return mal('role_id es requerido y debe ser un uuid', 400)
    const include = url.searchParams.get('include')
    if (include !== null && include !== 'payloads') return mal('include solo admite el valor payloads', 400)
    const rol = estado.roles.find((r) => r.id === rolId)
    if (rol === undefined) return mal('el rol no existe o no pertenece al tenant del layout', 404)
    const d = estado.detalles.get(params['id'] as string)

    // **El recorte lo hace el servidor** · acá se simula con las mismas reglas:
    // `tab_ids` vacío ve todas, y `hidden_metric_ids` saca paneles.
    const tabs = (d?.tabs ?? [])
      .filter((t) => rol.tab_ids.length === 0 || rol.tab_ids.includes(t.tab.id))
      .map((t) => ({
        id: t.tab.id,
        name: t.tab.name,
        key: t.tab.id,
        operational_question: t.tab.operational_question,
        sort_order: t.tab.sort_order,
        icon: '',
        chat_suggestions: [],
        panels: t.panels
          .filter((p) => !rol.hidden_metric_ids.includes(p.metric_id))
          .map((p) => ({
            id: p.id, metric_id: p.metric_id, type: p.type,
            col_start: p.col_start, col_span: p.col_span, row_span: p.row_span,
            options: p.options ?? {}, note: '', chart: p.chart ?? '',
          })),
      }))

    const ids = tabs.flatMap((t) => t.panels.map((p) => p.id))
    return ok({
      layout_id: params['id'],
      dashboard_id: d?.layout?.dashboard_id ?? '',
      status: d?.layout?.status ?? 'draft',
      role: { id: rol.id, name: rol.name },
      tabs,
      ...(include === 'payloads'
        ? { period: '2026-09', payloads: Object.fromEntries(ids.map((id, i) => [id, payloadDelMock(id, i)])) }
        : {}),
    })
  }),

  /* ── DOS RUTAS DE ADMIN QUE EL MOCK NO ATENDÍA · 2026-11-18 ─────────────────
   *
   * **Se iban al servicio local y contestaban 401**, y un 401 cierra la sesión y
   * manda a `/login` de la entrada REAL: administración no se podía abrir en
   * `dev:mock`. Lo encontró abrir la pantalla de reportes. Sin solicitudes
   * pendientes y sin llave de servicio, que son los estados de un cliente común. */
  http.get(`${API}/admin/access-requests`, () => ok({ items: [], total: 0, page: 1, page_size: 100 })),
  http.get(`${API}/admin/tenants/:id/service-key`, () => mal('sin llave', 404)),

  /* ── LOS REPORTES POR CORREO · F6.6, F6.7 y F6.10 · 2026-11-18 ──────────────
   *
   * **Las rutas no están en QA**: este es el único lugar donde las pantallas se
   * pueden mirar. La forma es la de `Report` en el cable de administración. */
  http.get(`${API}/admin/tenants/:id/reports`, async () => {
    await delay(200)
    return ok(reportes.lista)
  }),
  http.post(`${API}/admin/tenants/:id/reports`, async ({ params, request }) => {
    const r = (await request.json()) as Record<string, unknown>
    const q = (r['questions'] as string[] | undefined) ?? []
    if (q.length < 3 || q.length > 5) return mal('un reporte lleva de 3 a 5 preguntas', 400)
    const nuevo = reporteMock({
      id: crypto.randomUUID(), tenant_id: String(params['id']), name: String(r['name']), role_id: String(r['role_id']),
      questions: q, frequency: String(r['frequency']), weekday: (r['weekday'] as number | undefined) ?? null,
      month_day: (r['month_day'] as number | undefined) ?? null, send_time: String(r['send_time']), status: 'draft',
      recipients: destinatariosMock((r['user_ids'] as string[] | undefined) ?? [], (r['emails'] as string[] | undefined) ?? []),
    })
    reportes.lista = [...reportes.lista, nuevo]
    return HttpResponse.json({ success: true, data: nuevo }, { status: 201 })
  }),
  http.put(`${API}/admin/tenants/:id/reports/:rid`, async ({ params, request }) => {
    const cambio = (await request.json()) as Record<string, unknown>
    const viejo = reportes.lista.find((x) => x.id === params['rid'])
    if (viejo === undefined) return mal('reporte no encontrado', 404)
    const preguntas = (cambio['questions'] as string[] | undefined) ?? viejo.questions
    const aBorrador = cambio['questions'] !== undefined || cambio['role_id'] !== undefined
    const nuevo = {
      ...viejo,
      ...(cambio['name'] === undefined ? {} : { name: String(cambio['name']) }),
      questions: preguntas,
      ...(cambio['frequency'] === undefined ? {} : { frequency: String(cambio['frequency']) }),
      ...(cambio['send_time'] === undefined ? {} : { send_time: String(cambio['send_time']) }),
      ...(cambio['emails'] === undefined && cambio['user_ids'] === undefined
        ? {}
        : {
            recipients: destinatariosMock(
              (cambio['user_ids'] as string[] | undefined) ?? viejo.recipients.flatMap((d) => (d.kind === 'user' ? [d.user_id ?? ''] : [])),
              (cambio['emails'] as string[] | undefined) ?? viejo.recipients.flatMap((d) => (d.kind === 'external' ? [d.email ?? ''] : [])),
            ),
          }),
      ...(aBorrador ? { status: 'draft', validated_at: null, next_run_at: null } : {}),
      updated_at: new Date().toISOString(),
    }
    reportes.lista = reportes.lista.map((x) => (x.id === nuevo.id ? nuevo : x))
    return ok(nuevo)
  }),
  http.post(`${API}/admin/tenants/:id/reports/:rid/validate`, async ({ params }) => {
    await delay(900)
    const r = reportes.lista.find((x) => x.id === params['rid'])
    if (r === undefined) return mal('reporte no encontrado', 404)
    const validado = { ...r, status: 'validated', validated_at: new Date().toISOString() }
    reportes.lista = reportes.lista.map((x) => (x.id === r.id ? validado : x))
    const answers = respuestasMock(r.questions)
    // **La validación queda en los envíos**, como en QA (`validation/ok`, el
    // 2026-12-17): «Validar» la lee de ahí al volver a la pantalla.
    reportes.pruebas = [
      { id: crypto.randomUUID(), report_id: r.id, tenant_id: r.tenant_id, kind: 'validation', status: 'ok', answers, sent_to: [], actor_user_id: 'u-1', created_at: validado.validated_at },
      ...reportes.pruebas,
    ]
    return ok({ report: validado, validated: true, answers })
  }),
  /* **«Enviarme una prueba»** · `5b917f7`. Llega al correo de quien la pide
     —acá, el del contexto—, no cambia el estado y queda en los envíos con
     `kind: test`. */
  http.post(`${API}/admin/tenants/:id/reports/:rid/test`, async ({ params }) => {
    await delay(900)
    const r = reportes.lista.find((x) => x.id === params['rid'])
    if (r === undefined) return mal('reporte no encontrado', 404)
    const answers = respuestasMock(r.questions)
    // El correo del usuario del contexto mock: la prueba va a quien la pide.
    const sentTo = 'admin@lobueno.co'
    reportes.pruebas = [
      { id: crypto.randomUUID(), report_id: r.id, tenant_id: r.tenant_id, kind: 'test', status: 'ok', answers, sent_to: [sentTo], actor_user_id: 'u-1', created_at: new Date().toISOString() },
      ...reportes.pruebas,
    ]
    return ok({ report: r, sent_to: sentTo, answers, run_kind: 'test' })
  }),
  /* **Los externos de todos los clientes** · P6.4. Sale de los reportes en
     memoria, más uno de otro cliente y uno que ya no lo recibe. */
  http.get(`${API}/admin/report-external-notices`, () =>
    ok([
      ...reportes.lista.flatMap((r) =>
        r.recipients
          .filter((d) => d.kind === 'external')
          .map((d) => ({
            recipient_id: d.id, tenant_id: r.tenant_id, tenant_name: tenants.find((t) => t.id === r.tenant_id)?.name ?? '',
            report_id: r.id, report_name: r.name, email: d.email ?? '', added_by: 'u-1', added_by_email: 'maria.benitez@ejemplo.co',
            created_at: d.created_at, ...(d.notified_at === undefined ? {} : { notified_at: d.notified_at }), is_active: true,
          })),
      ),
      {
        recipient_id: 'ext-viejo', tenant_id: tenants[1]!.id, tenant_name: tenants[1]!.name, report_id: 'rep-otro',
        report_name: 'Cierre de campañas', email: 'director@consultora.co', created_at: '2026-09-22T15:00:00Z', is_active: false,
      },
    ]),
  ),
  http.post(`${API}/admin/tenants/:id/reports/:rid/activate`, ({ params }) => {
    const r = reportes.lista.find((x) => x.id === params['rid'])
    if (r === undefined) return mal('reporte no encontrado', 404)
    if (r.status === 'draft') return mal('el reporte no está validado', 409)
    const activo = { ...r, status: 'active', next_run_at: '2026-12-03T13:00:00Z' }
    reportes.lista = reportes.lista.map((x) => (x.id === r.id ? activo : x))
    return ok(activo)
  }),
  http.post(`${API}/admin/tenants/:id/reports/:rid/pause`, ({ params }) => {
    const r = reportes.lista.find((x) => x.id === params['rid'])
    if (r === undefined) return mal('reporte no encontrado', 404)
    const pausado = { ...r, status: 'paused', next_run_at: null }
    reportes.lista = reportes.lista.map((x) => (x.id === r.id ? pausado : x))
    return ok(pausado)
  }),
  http.get(`${API}/admin/tenants/:id/reports/:rid/runs`, ({ params }) =>
    ok([
      ...reportes.pruebas.filter((p) => p.report_id === params['rid']),
      ...(params['rid'] === 'rep-1'
        ? [
            // **Desde `ccef94f`** · F6.12: un envío que no salió porque ninguna
            // pregunta tenía respuesta, y otro que salió sin todas.
            {
              id: 'run-4', report_id: 'rep-1', tenant_id: tenants[0]!.id, kind: 'delivery', status: 'skipped',
              answers: null,
              skipped: [
                { question: '¿Cuánto invertimos?', reason: 'stale', source: 'GLD_PAID_MEDIA', freshness: '2026-11-28T11:10:00Z' },
                { question: '¿Cuántos clics?', reason: 'stale', source: 'GLD_PAID_MEDIA', freshness: '2026-11-28T11:10:00Z' },
                { question: '¿Qué deberíamos hacer el próximo mes?', reason: 'no_data' },
              ],
              sent_to: [], actor_user_id: null, error: 'sin preguntas entregables', created_at: '2026-11-30T13:00:05Z',
            },
            {
              id: 'run-3', report_id: 'rep-1', tenant_id: tenants[0]!.id, kind: 'delivery', status: 'partial',
              answers: [
                { question: '¿Cuánto invertimos?', answer: 'Se invirtieron COP 588,1 M en pauta digital en octubre, el 95,0 % del presupuesto.', sources: [fuenteMock('GLD_PAID_MEDIA', '2026-10', '2026-11-03T11:10:00Z')] },
                { question: '¿Cuántos clics?', answer: 'La pauta trajo 198,7 M de impresiones y 2,91 M de clics: un CTR de 1,5 %.', sources: [fuenteMock('GLD_PAID_MEDIA', '2026-10', '2026-11-03T11:10:00Z')] },
              ],
              skipped: [{ question: '¿Qué deberíamos hacer el próximo mes?', reason: 'no_data' }],
              sent_to: ['laura.mendez@ejemplo.co', 'gerencia.mercadeo@terpel.com'], actor_user_id: null, created_at: '2026-11-29T13:00:05Z',
            },
            {
              id: 'run-1', report_id: 'rep-1', tenant_id: tenants[0]!.id, kind: 'delivery', status: 'ok',
              answers: [
                { question: '¿Cuánto invertimos?', answer: 'Se invirtieron COP 603,7 M en pauta digital en septiembre, el 97,3 % del presupuesto.', sources: [fuenteMock('GLD_PAID_MEDIA', '2026-09', '2026-10-03T11:10:00Z')] },
                { question: '¿Cuántos clics?', answer: 'La pauta trajo 212,4 M de impresiones y 3,06 M de clics: un CTR de 1,4 %.', sources: [fuenteMock('GLD_PAID_MEDIA', '2026-09', '2026-10-03T11:10:00Z')] },
                // Una corrida de antes de `5b917f7`: no guardó fuentes.
                { question: '¿Qué plataforma?', answer: 'YouTube concentró la inversión, con el 21 % del gasto.' },
              ],
              sent_to: ['laura.mendez@ejemplo.co', 'gerencia.mercadeo@terpel.com'], actor_user_id: null, created_at: '2026-11-03T13:00:05Z',
            },
            {
              id: 'run-2', report_id: 'rep-1', tenant_id: tenants[0]!.id, kind: 'delivery', status: 'error',
              answers: [], sent_to: [], actor_user_id: null, error: 'el servicio de correo no respondió', created_at: '2026-09-03T13:00:05Z',
            },
          ]
        : []),
    ]),
  ),

)
