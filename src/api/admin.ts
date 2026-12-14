/** El cliente de admin y builder · F4.23
 *
 *  Las ocho operaciones de `/admin/*` sobre layouts, más el adaptador que
 *  traduce sus respuestas.
 *
 *  ── POR QUÉ HACE FALTA UN ADAPTADOR ACÁ TAMBIÉN ─────────────────────────────
 *
 *  Por lo mismo que en la consola y con una vuelta de tuerca: las respuestas de
 *  admin **mezclan dos convenciones**. Los DTO del builder llevan etiquetas
 *  `json:` y salen en snake_case —`valid`, `errors`, `layout`, `tabs`—, y los
 *  structs de DOMINIO no llevan ninguna, así que Go los serializa con el nombre
 *  del campo: `ID`, `TenantID`, `Status`, `ColStart`.
 *
 *  **Eso rompe los propios tests de Postman del backend** —`scriptCreateDraft`
 *  compara `lv.status` contra `'draft'` y lo que llega es `Status`—, que es la
 *  evidencia de que es un descuido y no una convención. Está pedido en B4.10.
 *  Mientras tanto se absorbe acá, igual que el resto del cable.
 *
 *  ── LA FORMA QUE SALE DE ACÁ ES UNA PROPUESTA ───────────────────────────────
 *
 *  **El contrato NO declara admin todavía.** `contracts/synapse-api.yaml` lo dice
 *  en su alcance: «Administración y builder se agregan cuando esas superficies
 *  prueben qué necesitan, no antes». Así que lo que este archivo devuelve no es
 *  «el contrato» sino **la propuesta**, igual que nació el de la consola — la
 *  pantalla corre contra esta forma y eso demuestra que alcanza.
 *
 *  Sigue las convenciones del contrato: español, camelCase, y **reusa
 *  `PanelConfig`** — un panel del builder es el mismo panel que la consola
 *  dibuja, y darle dos formas sería garantizar que se separen. Es lo que se
 *  propondrá en B0.6.
 */
import { ApiError, SIN_CODIGO } from './types'
import type { PanelConfig } from './types'
import { adaptCatalog, adaptPayload, paramsAlCable, traducirParams } from './adapt'
import type { AdaptedCatalog, WireMetric, WirePayload } from './adapt'
import type { NetworkPayload } from './types'
import type { components as admin } from './admin-generated'
import { conSesion } from './sesion'
import { apiBase } from './base'

type A = admin['schemas']

export type WireLayoutVersion = A['LayoutVersion']
export type WireLayoutDetail = A['LayoutDetail']
export type WireValidationResult = A['ValidationResult']
export type WireTenantOption = A['TenantOption']
/** **Del FORK** · B4.8 y B4.9. El servicio desplegado no sirve estas rutas: hoy
 *  devuelven 404. Están en el cable marcadas `x-origen: fork` para que F4.3 y
 *  F4.12 se puedan construir contra MSW, igual que se construyó la consola. */
export type WireRole = A['Role']
export type WirePreview = A['Preview']

const BASE = apiBase()

/** El mismo desenvolvimiento que `client.ts`, y por las mismas razones: el
 *  envelope se lee en un solo lugar, `error` es una cadena en este servicio, y
 *  un 502 del proxy no devuelve JSON.
 *
 *  **No se reusa `client.ts` porque devolvería el tipo del contrato de consola.**
 *  El día que los dos hablen la misma forma, este archivo se funde con aquel —
 *  la misma nota que lleva `auth.ts`. */
async function pedir<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${ruta}`, {
    ...opciones,
    headers: {
      ...conSesion({ 'Content-Type': 'application/json' }),
      ...opciones.headers,
    },
  })

  let cuerpo: { success: boolean; data?: T; error?: string }
  try {
    cuerpo = (await res.json()) as typeof cuerpo
  } catch {
    throw new ApiError(SIN_CODIGO, `El servicio respondió ${String(res.status)} sin cuerpo.`, res.status)
  }

  if (!cuerpo.success) {
    // **El 409 tiene nombre propio y no es decoración.** Es «este layout ya está
    // publicado»: el servicio solo deja editar borradores. Sin distinguirlo, el
    // builder diría «error al guardar» sobre algo que tiene una salida concreta
    // —duplicar el layout— y quien compone no la encontraría.
    throw new ApiError(
      res.status === 409 ? 'REGLA_LAYOUT_PUBLICADO' : SIN_CODIGO,
      cuerpo.error ?? '',
      res.status,
    )
  }
  return cuerpo.data as T
}

/* ── Lo que sale de acá · la propuesta ─────────────────────────────────────── */

/** Un cliente, con lo que A1 necesita para su banda · B4.1 · desde `6e521cc`.
 *
 *  **Era `{ id, nombre }` hasta el 2026-09-26.** `GET /admin/tenants` servía
 *  `TenantPublicOption` —«public option» porque nació para llenar un selector— y
 *  A1 declaraba cinco columnas ausentes. Llegaron tres.
 *
 *  `estado` y `vertical` siguen en `null`, y **no porque falte el campo**: el
 *  servicio los manda vacíos esperando que definamos sus valores. Es una
 *  pregunta nuestra sin contestar, no un hueco de ellos. */
export type Tenant = {
  id: string
  nombre: string
  /** **La forma corta** · `label`. Vacía cuando nadie la cargó, y entonces la
   *  pantalla muestra el id: dos clientes con el mismo nombre —los dos «Under
   *  Armour México» de la base local, 2026-10-08— tienen que poder distinguirse
   *  en la fila. */
  formaCorta: string
  locale: string
  moneda: string
  zonaHoraria: string
  /** Usuarios ACTIVOS. **Cero es válido**: un cliente nuevo no tiene ninguno. */
  usuarios: number
  /** `null` si nunca se publicó un layout. */
  publicadoEn: string | null
  /** Ya reducido por el servicio sobre todas las fuentes del cliente.
   *
   *  **`unknown` no es lo mismo que vencido**: quiere decir que ninguna fuente
   *  cargó nunca. Colapsarlos pintaría un cliente sin datos como uno al día. */
  peorFuente: string
  /** Horas desde la última carga de la peor fuente. **`null` es «nunca cargó» y
   *  `0` es «recién»** — la misma distinción que `saludDeFuente` sostiene en A5,
   *  y confundirlas pinta una fuente muerta como sana. */
  peorFuenteHoras: number | null
  /** `null` hasta que definamos los valores · pedido abierto. */
  estado: string | null
  /** `null` hasta que definamos los valores · pedido abierto. */
  vertical: string | null
  /** Cuándo se dio de alta el cliente · lo que A2 pinta en `ALTA`.
   *
   *  **No es opcional y no cae a `null`**: en el cable `created_at` es
   *  obligatorio y del lado del servicio es un `time.Time`, no un puntero, así
   *  que llega siempre. Un `?? null` acá inventaría un caso que no existe.
   *
   *  Llega como instante con huso —`2026-09-22T09:18:45.919012-05:00`, medido el
   *  2026-09-30— y **se formatea en la pantalla, no acá**: el adaptador renombra,
   *  no reformatea fechas para mostrar. */
  creadoEn: string
}

/** ── `archivado` ES EL TERCERO, Y FALTABA · 2026-09-30 ──────────────────────
 *
 *  Este tipo declaraba dos estados y el dominio del servicio tiene **tres**:
 *  `LayoutStatusArchived` son «versiones reemplazadas por una publicación
 *  posterior. Nunca se borran: quedan para auditoría y rollback».
 *
 *  **Y es el estado más común.** Medido el 2026-09-30 contra `:4010`:
 *  `GET /admin/tenants/{tenantId}/layouts` devuelve **7** versiones — 4
 *  `archived`, 2 `published`, 1 `draft`.
 *
 *  **Lo que faltaba no era un valor: era una mentira.** Con el enum en dos,
 *  `ESTADOS['archived']` es `undefined` y el `?? 'borrador'` de `adaptarVersion`
 *  entregaba **`'borrador'` para las cuatro versiones archivadas** — o sea que
 *  `ContextView` ofrecía editar cuatro versiones que no se pueden editar. Es el
 *  mismo modo de falla que el PascalCase documenta abajo, con otra causa: un
 *  fallback escrito como «la lectura SEGURA» que con la clave ausente pasa a ser
 *  una afirmación falsa con cara de prudencia.
 *
 *  Sin esto B6 no puede distinguir un borrador de una versión archivada, que es
 *  justo la distinción que el historial existe para mostrar. */
export type EstadoDeLayout = 'borrador' | 'publicado' | 'archivado'

/** Un rol del tenant · B4.8.
 *
 *  **`pestanas` vacío significa «ve todas»**, no «no ve ninguna», y el nombre en
 *  singular de cada campo importa: `metricasOcultas` OCULTA y no impide. El
 *  servidor vuelve a verificar en `/config/catalog` y en el batch, así que un
 *  rol que oculta una métrica no es un rol que no pueda pedirla · §1.4.20. */
export type Rol = {
  id: string
  tenantId: string
  nombre: string
  pestanas: string[]
  metricasOcultas: string[]
  overrides: Record<string, unknown>
  /** Con uno o más, borrar da 409. Viaja en el listado para que la pantalla lo
   *  diga antes de ofrecer el botón, y no después del rechazo. */
  usuarios: number
}

export type RolParaGuardar = {
  nombre: string
  pestanas: string[]
  metricasOcultas: string[]
  overrides?: Record<string, unknown>
}

/** El layout como lo vería un rol · B4.9. **Sin payloads**, y lo declara. */
/** ── LA FORMA CAMBIÓ Y ES MÁS CHICA · 2026-09-26 ────────────────────────────
 *
 *  Este tipo describía la respuesta de NUESTRO fork, que devolvía cada pestaña
 *  con **sus paneles ya filtrados** por `hidden_metric_ids`. Upstream tomó B4.9
 *  en `8633b10` con una forma distinta, medida: devuelve QUÉ PESTAÑAS ve el rol
 *  y nada más — ni paneles, ni `without_payloads`.
 *
 *  **Y no hay otra ruta que lo dé.** `GET /config/tabs/{tabId}` resuelve el rol
 *  desde el token y no acepta lente, así que un admin no puede pedir una pestaña
 *  «con los ojos de otro rol». Está medido y anotado en el cable.
 *
 *  Lo que se pierde es el nivel de panel, que es la mitad de §7.2. Queda pedido
 *  a backend; hasta entonces `RolePreview` declara el hueco en vez de pintar una
 *  grilla vacía. */
/** Un dashboard del cliente · `GET /admin/tenants/{tenantId}/dashboards`.
 *
 *  **Dashboard es lo que se elige; layout es su composición** —la palabra la
 *  fijó C6 del `.pen`—. Desde el 2026-10-07 el builder se organiza por acá:
 *  Cliente → Dashboard → Editor. */
export type Dashboard = {
  id: string
  tenantId: string
  nombre: string
  /** El que resuelve cuando el rol no declara preferencia. */
  porDefecto: boolean
  /** **Archivado** · `is_archived`, desde `5b917f7`. La lista los trae y la
   *  consola no: quien la lee los separa. Ausente en el cable es `false`, que
   *  es lo que manda un servicio anterior al campo. */
  archivado: boolean
  /** ISO · `null` si no está archivado: el cable lo omite (`omitempty`). */
  archivadoEn: string | null
}

/** `LayoutDashboard` → `Dashboard` · un solo lugar, para las tres rutas que lo
 *  devuelven. Con tres `map` escritos a mano, el campo nuevo llegaba a uno. */
function adaptarDashboard(d: A['LayoutDashboard']): Dashboard {
  return {
    id: d.id,
    tenantId: d.tenant_id,
    nombre: d.name,
    porDefecto: d.is_default,
    archivado: d.is_archived === true,
    archivadoEn: d.archived_at ?? null,
  }
}

export type PreviewDeRol = {
  layoutId: string
  dashboardId: string
  /** El del layout previsualizado: un borrador se puede previsualizar. */
  estado: EstadoDeLayout
  /** Anidado en el cable, y acá también: son un par, no dos campos sueltos. */
  rol: { id: string; nombre: string }
  /** **Con sus paneles desde el 2026-09-28** · B4.9 llegó. Vienen filtrados por
   *  `hidden_metric_ids` y con los `layout_overrides` aplicados — el servidor
   *  usa el mismo código que sirve la consola, así que no pueden divergir. */
  tabs: { tab: TabDeLayout; paneles: PanelConfig[] }[]
  /** **El dato de cada panel** · sólo si se pidió `conDatos` · 2026-10-07.
   *
   *  `include=payloads` existe desde `d9147c3` y no se había transcripto: B5,
   *  el lienzo y el selector de gráfico se dibujaban sin dato con una razón
   *  —«el preview va sin payloads»— que venció ese día. Ver
   *  `docs/AUDITORIA-2026-10-07-editor-sin-previsualizacion.md`.
   *
   *  **Por panel, adaptado con el MISMO `adaptPayload` de la consola**: es el
   *  mismo `Payload` del mismo código, y dos adaptadores de un hecho se
   *  separan. */
  datos?: { periodo: string; porPanel: ReadonlyMap<string, NetworkPayload> }
}

export type LayoutVersion = {
  id: string
  tenantId: string
  /** **De qué dashboard es esta versión** · el cable lo manda desde el
   *  multi-dashboard y este adaptador lo tiraba.
   *
   *  No es un campo de adorno: el historial de publicaciones se pide **por
   *  dashboard** —`GET /admin/dashboards/{dashboardId}/publications`— y sin esto
   *  B6 no sabe qué historial pedir a partir de la versión que el builder tiene
   *  abierta. */
  dashboardId: string
  estado: EstadoDeLayout
  versionId: string
  /** `null` mientras sea borrador: un borrador no tiene fecha de publicación, y
   *  poner la de creación sería decir que se publicó cuando no. */
  publicadoEn: string | null
}

export type TabDeLayout = {
  id: string
  /** **La identidad ESTABLE de la pestaña** · el `id` se recrea en cada versión
   *  publicada y esto no. Es con lo que la consola de roles restringe. */
  clave: string
  nombre: string
  pregunta: string
  orden: number
  /** Vacío significa «la ven todos los roles». */
  roles: string[]
  /** El ícono y las preguntas sugeridas · se leen para que guardar no los borre
   *  (2026-10-19): el `PUT` deja vacío lo que no llega. */
  icono: string
  sugerencias: string[]
}

export type LayoutDetalle = {
  layout: LayoutVersion
  tabs: { tab: TabDeLayout; panels: PanelConfig[] }[]
}

/** Un problema de composición, **atado al panel que lo tiene**.
 *
 *  `tabId` y `panelId` vienen del servicio, y por eso el builder puede pintar el
 *  error SOBRE el panel en vez de en una lista al pie — que es la diferencia
 *  entre «arreglá esto» y «buscá cuál de los doce». */
export type ProblemaDeComposicion = {
  tabId: string | null
  panelId: string | null
  campo: string
  mensaje: string
}

export type ResultadoDeValidacion = {
  valido: boolean
  problemas: ProblemaDeComposicion[]
}

/* ── B6 · EL HISTORIAL DE PUBLICACIONES · §PEN:B6 ────────────────────────────
 *
 *  **La fila del historial, y es sólo de lectura.** El comentario de su struct lo
 *  dice: «Solo se inserta, nunca se edita». Una publicación es una foto de lo que
 *  pasó, no del estado de hoy — por eso `estado` NO está en este tipo: qué
 *  versión está en producción hoy se contesta cruzando `layoutId` contra los
 *  `status` de `GET /admin/tenants/{tenantId}/layouts`, que es un cruce entre dos
 *  respuestas y no un cálculo sobre una.
 */

/** Las tres que definen el lugar del panel en la grilla. **No hay fila de
 *  inicio**: el layout la resuelve por orden. */
export type GeometriaDePanel = {
  colStart: number
  colSpan: number
  rowSpan: number
}

/** A qué panel se refiere una entrada del diff.
 *
 *  **`pestana` es el NOMBRE normalizado de la pestaña, no su `key` ni su id.**
 *  No se deduce del JSON: está leído en `internal/core/dashboard/diff.go`, donde
 *  `tabKey(name) = strings.ToLower(strings.TrimSpace(name))` y `indexTabs` la
 *  aplica sobre `t.Name`. Medido: `["repertorio con dato real"]`.
 *
 *  Importa porque **el plan decía otra cosa** —«`tabs_added` trae la `key` de la
 *  pestaña»—, escrito de una lectura y no de la fuente. Con la `key` uno
 *  intentaría cruzarlo contra `TabDeLayout.clave` y no encontraría nada.
 *
 *  **Y no trae nombre de métrica**, sólo `metricId`: el nombre sale del catálogo,
 *  que es otra ruta. Resolverlo acá obligaría al adaptador a pedir una segunda
 *  cosa. */
export type RefDePanel = {
  pestana: string
  tipo: string
  metricId: string
}

export type PanelMovido = RefDePanel & {
  desde: GeometriaDePanel
  hasta: GeometriaDePanel
}

export type PanelRetipado = RefDePanel & {
  /** El tipo que tenía. El nuevo es el `tipo` de siempre. */
  tipoAnterior: string
}

/** **Cinco contadores para ocho listas**, y eso es lo que hay que declarar.
 *
 *  `panelesCambiados` es la SUMA de tres —movidos + retipados + con parámetro
 *  cambiado—, leída en `DiffLayouts` y comprobada en las dos direcciones el
 *  2026-09-30: `3` con las tres en 1, `0` con las tres vacías. **Se LEE del
 *  cable, no se suma acá**: el adaptador no calcula.
 *
 *  **No hay contador de pestañas reordenadas.** Un reordenamiento es un cambio
 *  que el resumen no ve, así que una pantalla que dijera «sin cambios» mirando
 *  sólo estos cinco mentiría sobre ese caso. */
export type ContadoresDeDiff = {
  pestanasAnadidas: number
  pestanasQuitadas: number
  panelesAnadidos: number
  panelesQuitados: number
  panelesCambiados: number
}

/** Qué cambió respecto de la versión anterior · ocho listas y el resumen. */
export type DiffDePublicacion = {
  contadores: ContadoresDeDiff
  pestanasAnadidas: string[]
  pestanasQuitadas: string[]
  /** Las pestañas cuyo orden cambió. **El resumen no las cuenta.** */
  pestanasReordenadas: string[]
  panelesAnadidos: RefDePanel[]
  panelesQuitados: RefDePanel[]
  panelesMovidos: PanelMovido[]
  panelesRetipados: PanelRetipado[]
  panelesConParametroCambiado: RefDePanel[]
}

/** Una fila del historial · lo que `GET /admin/dashboards/{id}/publications` da.
 *
 *  ── QUÉ CAMPOS DEL DIBUJO **NO** ESTÁN ACÁ, Y POR QUÉ ──────────────────────
 *
 *  El `.pen` pinta cuatro cosas que el cable no manda, y **ninguna se compone**:
 *  el adaptador renombra y reformatea, no escribe copy de producto.
 *
 *  · **`resumen`** — el renglón de 13px «Medidores de composición en los seis
 *    KPI». Es un título redactado por una persona. El cable manda `versionId` y
 *    contadores; armar una frase con ellos sería inventar copy.
 *  · **`razon`** — la línea `!` «RAZÓN · los kpi repetían lo que ya muestra…».
 *    Es el porqué de una decisión humana. No hay campo.
 *  · **`autorNombre`** — el cable manda el uuid. Lo resuelve la SUPERFICIE
 *    contra `GET /admin/users`; meterlo acá obligaría al adaptador a pedir una
 *    segunda cosa.
 *  · **`direccionSemanticaCambiada`** — el diff cubre pestañas, posición, tipo y
 *    `options`; `semantic_direction` es atributo de la MÉTRICA y vive en el
 *    catálogo, no en el layout. No hay nada que pintar.
 *
 *  Las cuatro tienen una prueba que atestigua su AUSENCIA, y no un comentario:
 *  una prueba que afirma que la clave no está rompe el día que alguien la
 *  rellene con una frase compuesta, que es exactamente lo que hay que impedir.
 *  Van pedidas en `docs/PROPUESTA-2026-09-30-b6-prosa-del-historial.md`. */
export type Publicacion = {
  id: string
  tenantId: string
  dashboardId: string
  /** La versión que quedó publicada por este evento. */
  layoutId: string
  /** La etiqueta de esa versión · `v-1790712673`, `rollback-v-1790630106`. Vacía
   *  si nunca se puso. **No se renumera a `v1..vN`**: sería inventar una etiqueta
   *  que el servicio no tiene. */
  versionId: string
  /** **El valor del enumerado NO se traduce**: es clave del contrato. */
  accion: 'publish' | 'rollback'
  /** `null` cuando el servicio no lo guardó · el campo es puntero con
   *  `omitempty`, así que puede venir AUSENTE. */
  autorId: string | null
  /** Con qué rol publicó · medido `"admin"`. */
  autorRol: string
  /** La versión que se reemplazó. **`null` en la primera publicación de un
   *  dashboard**, medido en la fila más vieja de «Marca». Ausente no es
   *  «ninguna»: es «no había anterior». */
  layoutAnteriorId: string | null
  /** **`null` cuando el servicio no guardó diff.** No es un descuido: el campo es
   *  `JSONRaw` y su `MarshalJSON` emite `null` con el valor vacío.
   *
   *  **`null` no se colapsa a un diff en cero.** «No hay registro de qué cambió»
   *  y «no cambió nada» son dos cosas distintas, y pintar la segunda por la
   *  primera es la clase de mentira que el `?? 0` de A5 ya documentó. */
  diff: DiffDePublicacion | null
  /** ISO tal cual. El formateo es del locale del tenant y vive en
   *  `render/format.ts`. */
  creadoEn: string
}

export type WireLayoutPublication = A['LayoutPublication']

/** **El único normalizado del adaptador, y es obligatorio.**
 *
 *  Cada lista del diff se lee con `?? []`. No es defensa genérica: está MEDIDO
 *  que la misma clave vuelve `[]` en las filas nuevas y `null` en las viejas.
 *  `de881e13` inicializa las ocho y dejó escrito «Las colecciones vacías se
 *  serializan como [] (nunca null)» — pero **el diff se persiste en `jsonb`**,
 *  así que las filas escritas antes de ese commit se sirven con `null` para
 *  siempre. **No es transitorio: es la base.**
 *
 *  Normalizar a `[]` es reformatear, que es lo que el adaptador puede hacer. */
const lista = <T,>(xs: readonly T[] | null | undefined): T[] => (xs === null || xs === undefined ? [] : [...xs])

const refDePanel = (r: A['PanelRef']): RefDePanel => ({
  pestana: r.tab,
  tipo: r.type,
  metricId: r.metric_id,
})

const geometria = (g: A['PanelGeometry']): GeometriaDePanel => ({
  colStart: g.col_start,
  colSpan: g.col_span,
  rowSpan: g.row_span,
})

function adaptarDiff(w: A['LayoutDiff']): DiffDePublicacion {
  return {
    // Los cinco se LEEN. `panelesCambiados` es la suma de tres listas del lado
    // del servicio y acá no se recalcula: si algún día dejaran de coincidir,
    // sumarlo nosotros esconderia la diferencia en vez de mostrarla.
    contadores: {
      pestanasAnadidas: w.summary.tabs_added,
      pestanasQuitadas: w.summary.tabs_removed,
      panelesAnadidos: w.summary.panels_added,
      panelesQuitados: w.summary.panels_removed,
      panelesCambiados: w.summary.panels_changed,
    },
    pestanasAnadidas: lista(w.tabs_added),
    pestanasQuitadas: lista(w.tabs_removed),
    pestanasReordenadas: lista(w.tabs_reordered),
    panelesAnadidos: lista(w.panels_added).map(refDePanel),
    panelesQuitados: lista(w.panels_removed).map(refDePanel),
    panelesMovidos: lista(w.panels_moved).map((m) => ({
      ...refDePanel(m),
      desde: geometria(m.from),
      hasta: geometria(m.to),
    })),
    panelesRetipados: lista(w.panels_retyped).map((r) => ({
      ...refDePanel(r),
      tipoAnterior: r.from_type,
    })),
    panelesConParametroCambiado: lista(w.panels_options_changed).map(refDePanel),
  }
}

export function adaptarPublicacion(w: WireLayoutPublication): Publicacion {
  return {
    id: w.id,
    tenantId: w.tenant_id,
    dashboardId: w.dashboard_id,
    layoutId: w.layout_id,
    versionId: w.version_id,
    accion: w.action,
    // `?? null` en los dos punteros, y **nunca `?? ''`**: una cadena vacía se
    // pinta y un `null` no, así que un `?? ''` haría que «no hubo anterior» se
    // vea como un id que no se pudo leer.
    autorId: w.actor_user_id ?? null,
    autorRol: w.actor_role,
    layoutAnteriorId: w.previous_layout_id ?? null,
    // **`null` pasa como `null`.** Ver el comentario del campo: no se sustituye
    // por un diff en cero, que diría «no cambió nada» sobre «no sé qué cambió».
    diff: w.diff === null ? null : adaptarDiff(w.diff),
    creadoEn: w.created_at,
  }
}


const ESTADOS: Readonly<Record<string, EstadoDeLayout>> = {
  draft: 'borrador',
  published: 'publicado',
  // Leído del enum del cable, que salió de `domain.LayoutStatusArchived`. Ver el
  // comentario de `EstadoDeLayout`: sin esta línea las cuatro versiones
  // archivadas del tenant se leían como borradores.
  archived: 'archivado',
}

/** ── LOS QUINCE CAMPOS PASARON A snake_case · 2026-09-26 ────────────────────
 *
 *  Los tres adaptadores de abajo leían PascalCase —`w.ID`, `p.MetricID`,
 *  `t.tab.SortOrder`— porque hasta `6e595e3` los structs de dominio de Go **no
 *  tenían etiquetas `json:`** y Go serializaba con el nombre del campo. Estaba
 *  medido y escrito: «el PascalCase quedó confirmado y no deducido».
 *
 *  **`8633b10` les puso etiquetas** —B4.10— y los quince pasaron a `undefined`.
 *
 *  **Y no rompía: mentía.** Trece de los quince dan `undefined`, que se ve como
 *  un hueco. El catorceavo es el que enseña:
 *
 *      estado: ESTADOS[w.Status] ?? 'borrador'
 *
 *  `ESTADOS[undefined]` es `undefined`, así que el `??` entregaba `'borrador'`
 *  **para todo layout, incluido el publicado**. El fallback estaba escrito como
 *  «la lectura SEGURA», y con la clave cambiada dejó de ser una lectura segura y
 *  pasó a ser una afirmación falsa con cara de prudencia.
 *
 *  No lo vio el compilador —el tipo venía del yaml, que también decía
 *  PascalCase—, ni el lint, ni las pruebas, que corren contra fixtures hechos
 *  del mismo yaml. Lo encontró `humo` la primera vez que supo comparar los
 *  campos que el servicio manda contra los que el cable declara. */
function adaptarVersion(w: WireLayoutVersion): LayoutVersion {
  return {
    id: w.id,
    tenantId: w.tenant_id,
    dashboardId: w.dashboard_id,
    // Un estado que no es de los TRES del enum no se sustituye por uno: cae en
    // `borrador`, que es la lectura SEGURA — un layout que no se sabe si está
    // publicado no se trata como publicado.
    //
    // **Ese «seguro» depende de que la clave exista.** Ver el comentario de
    // arriba: con `Status` en vez de `status` este `??` afirmaba «borrador» sobre
    // el layout publicado durante un día entero.
    estado: ESTADOS[w.status] ?? 'borrador',
    versionId: w.version_id,
    publicadoEn: w.published_at ?? null,
  }
}

function adaptarPanel(p: A['LayoutPanel']): PanelConfig {
  return {
    id: p.id,
    tipo: p.type as PanelConfig['tipo'],
    metricId: p.metric_id,
    colStart: p.col_start,
    colSpan: p.col_span,
    rowSpan: p.row_span,
    // ── **`chart` SE LEE, Y NO LEERLO BORRABA** · 2026-09-29 ──────────────
    //
    // El cable lo declara desde `f70cec2` en `LayoutPanel` y en `PanelInput`, y
    // este adaptador no lo tocaba en ninguno de los dos sentidos. Eso no era un
    // hueco: **el `PUT` del layout es un REEMPLAZO COMPLETO** —«se envía el
    // layout entero y lo que no venga se borra», dice el cable— así que abrir en
    // el builder un layout con gráficos y guardarlo **los borraba todos**, en
    // silencio y sin que nada fallara.
    //
    // Se descubrió al construir el selector de F4.21: el borrador no tenía dónde
    // poner lo elegido.
    ...(p.chart === undefined || p.chart === '' ? {} : { grafico: p.chart as NonNullable<PanelConfig['grafico']> }),
    // **En los nombres del front, como la consola** · 2026-11-10. Se leían
    // crudos —`meter`, `cut`— y se validaban contra `PARAM_SCHEMAS`, que habla
    // en español: el builder marcaba TODA opción de todo panel como «no es de
    // este tipo». Lo vio el humano en Overview. La vuelta es `paramsAlCable`.
    ...(p.options === undefined ? {} : { opciones: traducirParams(p.options) }),
    // **La nota de lectura se lee, por la misma razón que el gráfico** ·
    // 2026-10-14. No leerla hacía que guardar desde el builder la BORRARA:
    // `dd_layout_builder_service.go:587` guarda `Note: panelIn.Note`, y sin el
    // campo en el cuerpo queda vacía. Vacía se omite, igual que en la consola.
    ...(p.note === undefined || p.note === '' ? {} : { nota: p.note }),
  }
}

export function adaptarDetalle(w: WireLayoutDetail): LayoutDetalle {
  return {
    layout: adaptarVersion(w.layout),
    tabs: w.tabs.map((t) => ({
      tab: {
        id: t.tab.id,
        clave: t.tab.key,
        nombre: t.tab.name,
        pregunta: t.tab.operational_question ?? '',
        orden: t.tab.sort_order,
        roles: t.tab.role_ids ?? [],
        icono: t.tab.icon ?? '',
        sugerencias: t.tab.chat_suggestions ?? [],
      },
      // **`null` es «sin paneles»** · 2026-10-19. Una pestaña vacía llega con
      // `"panels": null`: el servicio arma la lista con `byTab[tab.ID]` y una
      // clave ausente es un slice nil de Go. Leerlo con `.map` reventaba el
      // detalle entero, y con él el editor del borrador · medido en QA, con
      // «+ Pestaña» como único paso. La consola y la vista previa no lo
      // necesitan: las arma `make(…, 0)` y siempre llega `[]`.
      panels: (t.panels ?? []).map(adaptarPanel),
    })),
  }
}

export function adaptarValidacion(w: WireValidationResult): ResultadoDeValidacion {
  return {
    valido: w.valid,
    // **`errors` llega `null` cuando no hay ninguno**, no `[]` — es un slice de
    // Go sin inicializar. El cable lo declara así desde el 2026-10-01; hasta ese
    // día decía `array` y acá se hacía `w.errors.map(...)`, así que **un layout
    // VÁLIDO reventaba al validarlo** y la barra decía «no se pudo validar ·
    // cannot read properties of null». El camino del error andaba bien, que es
    // por qué sobrevivió: las pruebas probaban el caso con problemas.
    problemas: (w.errors ?? []).map((e) => ({
      tabId: e.tab_id ?? null,
      panelId: e.panel_id ?? null,
      campo: e.field ?? '',
      mensaje: e.message,
    })),
  }
}

/* ── Lo que entra · el cuerpo del PUT ──────────────────────────────────────── */

/** **El `PUT` es un REEMPLAZO COMPLETO**, no un parche: se envía el layout entero
 *  y lo que no venga se borra. Y **una tab sin `id` genera una NUEVA** en vez de
 *  editar la existente — la diferencia entre editar y duplicar, que el servicio
 *  no avisa.
 *
 *  Por eso `id` es opcional acá **y quien llama tiene que decidirlo a
 *  conciencia**: omitirlo no es «no sé», es «creá una».
 *
 *  *Nota del 2026-09-15:* el spread condicional de `aCuerpo` es una garantía de
 *  TIPO —`exactOptionalPropertyTypes`— y no de cable: `JSON.stringify` descarta
 *  las claves `undefined`, así que mandar `id: undefined` produce el mismo JSON.
 *  Verificado, porque la mutación que lo quitaba no rompió ninguna prueba y hubo
 *  que averiguar si era una prueba débil o un cambio sin efecto. Era lo segundo. */
export type TabParaGuardar = {
  id?: string
  /** **La clave estable** · 2026-10-19. Sin ella el servicio la deriva del
   *  nombre en cada guardado, y renombrar una pestaña la cambiaba: un rol con
   *  `tab_keys` dejaba de verla. Ausente sólo en una pestaña nueva. */
  clave?: string
  icono: string
  sugerencias: string[]
  nombre: string
  pregunta: string
  orden: number
  roles: string[]
  panels: { id?: string; metricId: string; tipo: string; colStart: number; colSpan: number; rowSpan: number; grafico?: NonNullable<PanelConfig['grafico']>; opciones?: Record<string, unknown>; nota?: string }[]
}

/** Una pestaña y sus paneles **sin los ids del layout de origen** · ver
 *  `crearBorrador`. Se escribe con destructuring y no borrando claves: así el
 *  día que `TabParaGuardar` gane un campo, el compilador obliga a decidir si
 *  viaja o no. */
const sinIds = (t: TabParaGuardar): TabParaGuardar => {
  const { id: _id, panels, ...resto } = t
  return { ...resto, panels: panels.map(({ id: _p, ...p }) => p) }
}

function aCuerpo(tabs: readonly TabParaGuardar[]): A['LayoutUpdateRequest'] {
  return {
    tabs: tabs.map((t) => ({
      ...(t.id === undefined ? {} : { id: t.id }),
      ...(t.clave === undefined ? {} : { key: t.clave }),
      name: t.nombre,
      operational_question: t.pregunta,
      sort_order: t.orden,
      role_ids: t.roles,
      // **Explícitos, aunque vacíos** · como `chart` y `note`: el `PUT` arma la
      // pestaña con lo que llega, y lo que no viaja queda vacío.
      icon: t.icono,
      chat_suggestions: t.sugerencias,
      panels: t.panels.map((p) => ({
        ...(p.id === undefined ? {} : { id: p.id }),
        metric_id: p.metricId,
        type: p.tipo,
        col_start: p.colStart,
        col_span: p.colSpan,
        row_span: p.rowSpan,
        // **Vacío cuando no hay, y no ausente.** El servicio recorta y baja a
        // minúsculas, y omitir la clave deja cadena vacía igual — pero mandarla
        // explícita hace que el cuerpo diga qué se quiso: sin gráfico elegido,
        // el de por defecto del tipo.
        chart: p.grafico ?? '',
        ...(p.opciones === undefined ? {} : { options: paramsAlCable(p.opciones) }),
        // **Explícita, aunque vacía** · igual que `chart`: el `PUT` reemplaza el
        // panel entero, y el cuerpo tiene que decir qué nota se quiso.
        note: p.nota ?? '',
      })),
    })),
  }
}

function adaptarUsuario(w: WireUser): Usuario {
  return {
    id: w.id,
    // El nombre completo se arma acá y no en la pantalla: el cable manda las dos
    // mitades y quien las junta tiene que ser uno solo.
    nombre: `${w.first_name} ${w.last_name}`.trim(),
    email: w.email,
    rol: w.role,
    rolId: w.role_id,
    // `?? null` y no una cadena vacía: «nunca entró» es un hecho, no un texto.
    ultimoAccesoEn: w.last_login_at ?? null,
    activo: w.is_active,
    altaEn: w.created_at,
    clienteId: w.tenant_id,
    // `?? null` por la misma razón que arriba: ausente es una procedencia —vino
    // de la ruta por cliente— y no un nombre vacío.
    clienteNombre: w.tenant_name ?? null,
  }
}

/** Una corrida de materialización · lo que `GET /admin/materialize/runs` devuelve.
 *
 *  **Los cinco contadores no se suman**, y por eso viajan los cinco: `preservadas`
 *  es la regla de preservación del servicio —un `AVAILABLE` previo que no se
 *  pisó— así que una métrica puede contarse ahí **y seguir disponible**. Sumarlos
 *  para sacar un total daría más métricas de las que el cliente tiene. */
export type Corrida = {
  id: string
  tenantId: string
  periodo: string
  /** `manual` la disparó una persona; `schedule`, el reloj. */
  disparo: string
  estado: string
  disponibles: number
  bloqueadas: number
  errores: number
  salteadas: number
  preservadas: number
  /** `null` mientras corre · es lo que distingue en vuelo de terminada. */
  terminadaEn: string | null
  arrancadaEn: string
  /** Vacío cuando no falló · el servicio no lo omite. */
  error: string
}

function adaptarCorrida(w: WireMaterializeRun): Corrida {
  return {
    id: w.id,
    tenantId: w.tenant_id,
    periodo: w.period,
    disparo: w.trigger,
    estado: w.status,
    disponibles: w.available,
    bloqueadas: w.blocked,
    errores: w.errors,
    // **`?? 0` acá SÍ, y es la excepción que conviene razonar.** En `Fuente` el
    // `?? null` existe porque cero y ausente significan cosas distintas. Un
    // contador de una corrida terminada no tiene ese problema: el servicio los
    // manda siempre y «ninguna salteada» es cero. El contrato los deja
    // opcionales porque no están en `required`, no porque falten.
    salteadas: w.skipped ?? 0,
    preservadas: w.preserved ?? 0,
    // `?? null` y no `?? ''`: mientras corre NO hay fin, y una cadena vacía se
    // formatearía como una fecha inválida en vez de decir «en curso».
    terminadaEn: w.finished_at ?? null,
    arrancadaEn: w.started_at,
    error: w.error ?? '',
  }
}

function adaptarFuente(w: WireFeed): Fuente {
  return {
    clave: w.key,
    nombre: w.name,
    tablaGold: w.gold_table ?? '',
    cadenciaHoras: w.cadence_hours,
    toleranciaFactor: w.tolerance_factor,
    // `?? null` y no `?? 0`: cero horas de frescura es «cargó recién», que es lo
    // contrario de «nunca cargó». Confundirlos diría que una fuente sin estrenar
    // está al día.
    ultimaCargaEn: w.last_load_at ?? null,
    frescuraHoras: w.freshness_hours ?? null,
    filasProcesadas: w.rows_processed ?? null,
    filasFallidas: w.rows_failed ?? null,
    metricas: w.metric_keys ?? [],
    activa: w.is_active,
  }
}

function adaptarRol(w: WireRole): Rol {
  return {
    id: w.id,
    tenantId: w.tenant_id,
    nombre: w.name,
    // ── LA RESTRICCIÓN SE LEE POR CLAVE, CON RESPALDO ──────────────────────
    //
    // **`tab_ids` apunta a `dd_tabs.id`, que se recrea en cada versión
    // publicada**, así que un rol restringido por id pierde sus pestañas en la
    // primera publicación real desde el builder. `tab_keys` es estable.
    //
    // **El respaldo no es cortesía, es el orden del backend**: su regla es «si
    // hay `tab_keys` manda la key; si está vacía cae a `tab_ids`». Leerlo al
    // revés dejaría sin restricción a un rol que todavía no migró.
    //
    // Lo que el front escribe es **siempre `tab_keys`** · ver `cuerpoDeRol`.
    pestanas: (w.tab_keys ?? []).length > 0 ? w.tab_keys : w.tab_ids,
    metricasOcultas: w.hidden_metric_ids,
    overrides: (w.layout_overrides ?? {}) as Record<string, unknown>,
    usuarios: w.user_count,
  }
}

/** El preview sale de su propio servicio y ya no de `GetTab`, así que su forma
 *  es la suya: `role` anidado y pestañas planas.
 *
 *  **`roles: []` en cada pestaña no es un hueco**: la pregunta «qué roles ven
 *  esta pestaña» ya está contestada — es la pestaña de ESTE rol.
 *
 *  **Los paneles volvieron el 2026-09-28** · medido contra `5924bf2b`: lente
 *  `admin` 12 paneles, lente `planner` 9 con `col_span` 4. Los dos recortes que
 *  §7.2 pide —qué pestañas y qué paneles— en una sola respuesta. */
function adaptarPreview(w: WirePreview): PreviewDeRol {
  return {
    layoutId: w.layout_id,
    dashboardId: w.dashboard_id,
    estado: ESTADOS[w.status] ?? 'borrador',
    rol: { id: w.role.id, nombre: w.role.name },
    tabs: w.tabs.map((t) => ({
      tab: {
        id: t.id,
        clave: t.key,
        nombre: t.name,
        pregunta: t.operational_question ?? '',
        orden: t.sort_order,
        roles: [],
        icono: t.icon ?? '',
        sugerencias: t.chat_suggestions ?? [],
      },
      paneles: t.panels.map((x) => ({
        id: x.id,
        tipo: x.type as PanelConfig['tipo'],
        metricId: x.metric_id,
        colStart: x.col_start,
        colSpan: x.col_span,
        rowSpan: x.row_span,
        // Se dibuja con los cuerpos de la consola: en sus nombres.
        ...(x.options === undefined ? {} : { opciones: traducirParams(x.options) }),
        // La nota vacía se omite · misma regla que en el cable de consola.
        ...(x.note === '' ? {} : { nota: x.note }),
        // **El gráfico, que este adaptador tiraba** · 2026-10-07. El cable lo
        // trae desde `f70cec2` y su descripción dice por qué importa: «si el
        // preview no trajera el gráfico mostraría una cascada como dona». Sin
        // dato no se notaba; con dato, B5 dibujaba el de por defecto.
        ...(x.chart === undefined || x.chart === '' ? {} : { grafico: x.chart as NonNullable<PanelConfig['grafico']> }),
      })),
    })),
    // **Sin `payloads` pero con `period` también hay datos: vacíos** · 2026-11-17.
    // Medido en QA: con un lente que no ve la pestaña del borrador, el servicio
    // contesta `tabs: []`, manda `period` y omite `payloads`. Tirar el período
    // dejaba al editor sin el mes, y sin el mes no se pide el dato del catálogo
    // que podía dibujar esos paneles.
    ...(w.payloads === undefined && w.period === undefined
      ? {}
      : {
          datos: {
            periodo: w.period ?? '',
            porPanel: new Map(
              Object.entries(w.payloads ?? {}).map(([id, x]) => [id, adaptPayload(x as unknown as WirePayload)]),
            ),
          },
        }),
  }
}

const cuerpoDeRol = (r: RolParaGuardar): A['RoleInput'] => ({
  name: r.nombre,
  // **Se escribe `tab_keys` y NO `tab_ids`** · desde el 2026-09-29, cuando el
  // backend lo habilitó en `de881e1`. Mandar ids era escribir una restricción
  // con fecha de vencimiento: la próxima publicación los recrea.
  //
  // **No se mandan los dos.** El backend prioriza `tab_keys`, así que un
  // `tab_ids` al lado sería ruido que alguien va a leer como la fuente.
  tab_keys: r.pestanas,
  hidden_metric_ids: r.metricasOcultas,
  ...(r.overrides === undefined ? {} : { layout_overrides: r.overrides }),
})

export const adminApi = {
  tenants: async (): Promise<Tenant[]> =>
    (await pedir<WireTenantOption[]>('/admin/tenants')).map((t) => ({
      id: t.id,
      nombre: t.name,
      formaCorta: t.label,
      locale: t.locale,
      moneda: t.currency,
      zonaHoraria: t.timezone,
      usuarios: t.user_count,
      // `?? null` en los tres, y **nunca `?? 0` ni `?? ''`**: un cero que
      // significa «no sé» es el defecto que A5 ya documentó.
      publicadoEn: t.last_published_at ?? null,
      peorFuente: t.worst_feed_status ?? 'unknown',
      peorFuenteHoras: t.worst_feed_freshness_hours ?? null,
      estado: t.status ?? null,
      vertical: t.vertical ?? null,
      // **La única línea que este adaptador gana con A2 en alta** · F5.20. El
      // campo ya estaba en el cable y acá se tiraba; lo que lo hizo falta fue
      // que una pantalla lo pidiera.
      creadoEn: t.created_at,
    })),

  /** **El catálogo SIN filtrar por rol** · es la diferencia con
   *  `/config/catalog`. Quien compone tiene que poder asignar una métrica que
   *  después un rol no verá; filtrarla acá escondería la mitad del inventario.
   *
   *  Devuelve el mismo `Metric` del contrato, así que reusa el adaptador de la
   *  consola: una métrica es una métrica, y darle dos formas garantizaría que se
   *  separen. Y por lo mismo devuelve también `rejected` — una métrica con una
   *  familia fuera del enumerado tampoco se puede dibujar en el builder. */
  catalogo: async (tenantId: string): Promise<AdaptedCatalog> =>
    adaptCatalog(await pedir<WireMetric[]>(`/admin/tenants/${encodeURIComponent(tenantId)}/catalog`)),

  /** **El dato de cada métrica del catálogo, esté o no en un panel** ·
   *  `a80c318`, 2026-11-10. Lo pidió la biblioteca de datos del editor: el
   *  dato se guarda por métrica y período, y hasta ese commit sólo se servía a
   *  través de un panel.
   *
   *  **Indexado por `metric_id`**, que es como la biblioteca lo busca. Cada
   *  entrada es el payload del lote de la consola, así que va por el MISMO
   *  `adaptPayload`: un `BLOCKED` sin fila trae su razón y se dibuja como
   *  cualquier otro estado. */
  datoDelCatalogo: async (tenantId: string, periodo: string): Promise<ReadonlyMap<string, NetworkPayload>> => {
    const w = await pedir<A['DatoDelCatalogo']>(
      `/admin/tenants/${encodeURIComponent(tenantId)}/catalog/data?period=${encodeURIComponent(periodo)}`,
    )
    return new Map(w.metrics.map((m) => [m.metric_id, adaptPayload(m as unknown as WirePayload)]))
  },

  /* ── B4.8 y B4.9 · del FORK · el servicio desplegado devuelve 404 ──────── */

  /** Los agentes del cliente · B3.9, del commit `82da946` del upstream.
   *
   *  **No es del fork**, a diferencia de `roles` y `preview`: esta ruta la
   *  escribieron ellos. Lo que sí falta es el esquema — las tres columnas que
   *  el CRUD escribe no existen en la base compartida, medido el 2026-09-21—,
   *  así que contra el servicio esto da **500, no 404**. Ver B3.11. */
  agentes: async (tenantId: string): Promise<Agente[]> =>
    (await pedir<WireAgent[]>(`/admin/tenants/${encodeURIComponent(tenantId)}/agents`)).map(
      adaptAgent,
    ),

  /** Los usuarios de UN cliente · servida desde `1e080ee`.
   *
   *  Sigue existiendo aunque haya alcance de plataforma: es la que sirve a la
   *  ficha de cliente (A2), donde la pregunta ya es de un cliente. */
  usuarios: async (tenantId: string): Promise<Usuario[]> =>
    (await pedir<WireUser[]>(`/admin/tenants/${encodeURIComponent(tenantId)}/users`)).map(
      adaptarUsuario,
    ),

  /** **Todos los usuarios de la plataforma** · B4.17 · desde `6e521cc`.
   *
   *  Es la que A3 pedía y no existía. Los conteos vienen del servicio: ver
   *  `UsuariosDePlataforma`.
   *
   *  **No reemplaza a `usuarios`** — la de arriba sirve a A2, donde el cliente ya
   *  está elegido y pedir toda la plataforma para filtrar uno sería traer N veces
   *  lo que no se usa. */
  usuariosDePlataforma: async (): Promise<UsuariosDePlataforma> => {
    const w = await pedir<WireUsersPlatform>('/admin/users')
    return {
      total: w.total,
      clientes: w.tenants,
      usuarios: w.users.map(adaptarUsuario),
    }
  },

  /** Verificar el acceso a los datos del cliente · tarda segundos y consulta
   *  Snowflake cada vez, así que se llama a pedido. Ver el cable. */
  verificarAcceso: async (tenantId: string): Promise<VerificacionDeAcceso> =>
    adaptarVerificacion(
      await pedir<WireSchemaCheck>(`/admin/tenants/${encodeURIComponent(tenantId)}/schema-check`),
    ),

  /** Cambiar el rol de un usuario, o suspenderlo y reactivarlo · 2026-10-09.
   *
   *  **Suspender es `activo: false`**, y no un `DELETE`: el `DELETE` del
   *  servicio hace exactamente lo mismo —baja lógica— y no se usa, para que la
   *  pantalla no ofrezca dos acciones que son una. */
  editarUsuario: async (tenantId: string, userId: string, cambio: CambioDeUsuario): Promise<Usuario> =>
    adaptarUsuario(
      await pedir<WireUser>(
        `/admin/tenants/${encodeURIComponent(tenantId)}/users/${encodeURIComponent(userId)}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            ...(cambio.rolId === undefined ? {} : { role_id: cambio.rolId }),
            ...(cambio.activo === undefined ? {} : { is_active: cambio.activo }),
          }),
        },
      ),
    ),

  /** **El nombre y la forma corta del cliente** · F5.47, 2026-10-20 · y el
   *  nombre desde el 2026-11-10 · `PUT /admin/tenants/{tenantId}`.
   *
   *  **Viaja sólo lo que cambió**: para el servicio, ausente es «sin cambio».
   *  La forma corta vacía la saca —el cliente vuelve a no tenerla y la pantalla
   *  muestra el id corto—; **el nombre vacío es 400**, medido contra `4192041`,
   *  así que no se manda. **No se devuelve nada**: la respuesta trae la
   *  infraestructura del cliente, y lo que se refresca es la lista, que es de
   *  donde leen la barra, el selector y las cards. */
  editarIdentidad: async (tenantId: string, cambio: CambioDeIdentidad): Promise<void> => {
    const nombre = cambio.nombre?.trim()
    await pedir<WireTenantSettings>(`/admin/tenants/${encodeURIComponent(tenantId)}`, {
      method: 'PUT',
      body: JSON.stringify({
        ...(nombre === undefined || nombre === '' ? {} : { name: nombre }),
        ...(cambio.formaCorta === undefined ? {} : { label: cambio.formaCorta.trim() }),
      }),
    })
  },

  /** **Apagar el cliente** · 2026-11-10 · el `DELETE` del cliente, desde
   *  `b7c4534`. No lo borra: sale de las listas y del programador, y la fila,
   *  los usuarios y el catálogo se quedan. Sólo superadmin. */
  apagarCliente: async (tenantId: string): Promise<void> => {
    await pedir<unknown>(`/admin/tenants/${encodeURIComponent(tenantId)}`, { method: 'DELETE' })
  },

  /** **La conexión de Snowflake del cliente** · F5.55, 2026-10-21 · el mismo
   *  `PUT` de la forma corta, desde `26eae4b`.
   *
   *  **Viaja sólo lo que se escribió.** Para el servicio, ausente es «sin
   *  cambio» y la cadena vacía es un 400, así que un campo que se deja en
   *  blanco no se manda: mandarlo vacío no borraría nada y daría error.
   *
   *  **Devuelve cómo quedó**, que es la única forma de leer la cuenta y la URL:
   *  `GET /admin/tenants` no trae la conexión. */
  editarConexion: async (tenantId: string, cambio: CambioDeConexion): Promise<ConexionGuardada> => {
    const cuerpo: Record<string, string> = {}
    for (const [campo, clave] of CAMPOS_DE_CONEXION) {
      const valor = cambio[campo]?.trim() ?? ''
      if (valor !== '') cuerpo[clave] = valor
    }
    return adaptarConexion(
      await pedir<WireTenantSettings>(`/admin/tenants/${encodeURIComponent(tenantId)}`, {
        method: 'PUT',
        body: JSON.stringify(cuerpo),
      }),
    )
  },

  /** **La llave del usuario de servicio** · F5.56, 2026-10-23 · `null` si el
   *  cliente no tiene.
   *
   *  **Un 404 acá es «sin llave»**: el servicio contesta 404 también si el
   *  cliente no existe, pero a esta lectura se llega desde la ficha de un
   *  cliente que la lista acaba de traer. Cualquier otro error se propaga. */
  llaveDeServicio: async (tenantId: string): Promise<LlaveDeServicio | null> => {
    try {
      return adaptarLlave(
        await pedir<WireServiceKey>(`/admin/tenants/${encodeURIComponent(tenantId)}/service-key`),
      )
    } catch (e) {
      if (e instanceof ApiError && e.httpStatus === 404) return null
      throw e
    }
  },

  /** **Generar el par de llaves del cliente** · F5.56.
   *
   *  El servicio genera el par, guarda la privada cifrada y devuelve la
   *  pública: **la privada no sale nunca del servidor**. `reemplazar` manda
   *  `rotate`, y es explícito porque reemplazar corta la conexión hasta que
   *  datos registre la pública nueva. Sin él, con llave, el servicio da 409. */
  generarLlave: async (tenantId: string, reemplazar: boolean): Promise<LlaveDeServicio> =>
    adaptarLlave(
      await pedir<WireServiceKey>(`/admin/tenants/${encodeURIComponent(tenantId)}/service-key`, {
        method: 'POST',
        body: JSON.stringify({ rotate: reemplazar }),
      }),
    ),

  /** **Los agentes con su warehouse** · F5.56 · la misma ruta que `agentes`,
   *  con otro adaptador. `agentes` recorta el warehouse por §7.3; éste lo
   *  conserva y lo lee sólo la sección del equipo interno. */
  warehousesDeAgentes: async (tenantId: string): Promise<WarehouseDeAgente[]> =>
    (await pedir<WireAgent[]>(`/admin/tenants/${encodeURIComponent(tenantId)}/agents`)).map(
      adaptarWarehouse,
    ),

  /** **Cambiar el warehouse de un agente** · F5.56 · `PUT …/agents/{agentId}`.
   *
   *  **Se recorta y no viaja en blanco**, porque el servicio no lo hace:
   *  medido el 2026-10-23, `""` da 200 y deja el agente sin warehouse. */
  editarWarehouse: async (tenantId: string, agentId: string, warehouse: string): Promise<WarehouseDeAgente> => {
    const valor = warehouse.trim()
    if (valor === '') throw new ApiError(SIN_CODIGO, 'El almacén virtual no puede ir vacío.', 400)
    return adaptarWarehouse(
      await pedir<WireAgent>(
        `/admin/tenants/${encodeURIComponent(tenantId)}/agents/${encodeURIComponent(agentId)}`,
        { method: 'PUT', body: JSON.stringify({ warehouse: valor }) },
      ),
    )
  },

  /** Las solicitudes PENDIENTES · la cola de A3. Una página de 100: la cola
   *  pendiente es corta por naturaleza, y si algún día no entra, el total que
   *  manda el servicio lo va a decir. */
  solicitudes: async (): Promise<{ total: number; solicitudes: SolicitudDeAcceso[] }> => {
    const w = await pedir<WireAccessRequestPage>('/admin/access-requests?status=pending&page_size=100')
    return { total: w.total, solicitudes: w.items.map(adaptarSolicitud) }
  },

  /** Aprobar · para un alta pide cliente y agente, y **el rol sale del agente**
   *  —medido el 2026-10-09—. La contraseña temporal que el servicio devuelve no
   *  se lee: va por correo a la persona y nadie más la ve. */
  aprobarSolicitud: async (id: string, destino?: { tenantId: string; agenteId: string }): Promise<void> => {
    await pedir<unknown>(`/admin/access-requests/${encodeURIComponent(id)}/approve`, {
      method: 'POST',
      body: JSON.stringify(destino === undefined ? {} : { tenant_id: destino.tenantId, agent_id: destino.agenteId }),
    })
  },

  rechazarSolicitud: async (id: string): Promise<void> => {
    await pedir<unknown>(`/admin/access-requests/${encodeURIComponent(id)}/reject`, { method: 'POST' })
  },

  /** El historial de materializaciones · transcripta el 2026-10-01.
   *
   *  **El `limit` lo topea el servicio en 100**, leído de su handler. Se pide por
   *  cliente porque la pantalla es de un cliente; sin el parámetro devuelve las
   *  de todos. */
  corridas: async (tenantId: string, limite = 60): Promise<Corrida[]> =>
    (
      await pedir<WireMaterializeRun[]>(
        `/admin/materialize/runs?tenant_id=${encodeURIComponent(tenantId)}&limit=${String(limite)}`,
      )
    ).map(adaptarCorrida),

  /** Calcula las métricas del cliente para los meses pedidos · 2026-10-07.
   *
   *  **Asíncrona**: el servicio contesta 202 y la corrida aparece después en
   *  `corridas`, una fila por mes. Devuelve los períodos que el servicio dice
   *  que arrancó, que es lo único que la respuesta afirma.
   *
   *  **Una lista vacía no sale de acá.** El servicio la acepta y cae a sus
   *  meses por defecto —el en curso y el anterior—, o sea que «cargar nada»
   *  calcularía dos meses que nadie eligió. Se corta antes del viaje. */
  cargarPeriodos: async (tenantId: string, periodos: readonly string[]): Promise<string[]> => {
    if (periodos.length === 0) throw new Error('No hay meses elegidos para cargar.')
    const r = await pedir<A['MaterializeStarted']>(`/admin/tenants/${encodeURIComponent(tenantId)}/materialize`, {
      method: 'POST',
      body: JSON.stringify({ periods: periodos }),
    })
    return r.periods
  },

  /** Las fuentes del cliente y su salud · B2.13, servida desde `1e080ee`. */
  /* ── LOS REPORTES POR CORREO · F6.6, F6.7 y F6.10 · desde `49ebb26` ──────
   *
   * Transcriptos al cable en F6.4 desde `fb3ca0c`; **todavía no están en QA**,
   * así que estas llamadas se construyeron contra MSW. Nada se borra: pausar
   * es la baja (P6.9). */
  reportes: async (tenantId: string): Promise<Reporte[]> =>
    (await pedir<A['Report'][]>(`/admin/tenants/${encodeURIComponent(tenantId)}/reports`)).map(adaptarReporte),

  crearReporte: async (tenantId: string, r: ReporteParaGuardar): Promise<Reporte> =>
    adaptarReporte(
      await pedir<A['Report']>(`/admin/tenants/${encodeURIComponent(tenantId)}/reports`, {
        method: 'POST',
        body: JSON.stringify(reporteAlCable(r)),
      }),
    ),

  /** **Parcial**, como el `PUT` de ellos: sólo viaja lo que cambió. Mandar las
   *  preguntas sin tocarlas no lo devuelve a borrador —comparan—, pero mandar
   *  menos es lo que el contrato describe. */
  editarReporte: async (tenantId: string, reporteId: string, cambio: Partial<ReporteParaGuardar>): Promise<Reporte> =>
    adaptarReporte(
      await pedir<A['Report']>(
        `/admin/tenants/${encodeURIComponent(tenantId)}/reports/${encodeURIComponent(reporteId)}`,
        { method: 'PUT', body: JSON.stringify(reporteAlCable(cambio)) },
      ),
    ),

  /** **Genera las respuestas y, si todas contestan, lo deja validado.** No hay
   *  forma de ver las respuestas sin validar: la ruta hace las dos cosas. */
  validarReporte: async (tenantId: string, reporteId: string): Promise<ValidacionDeReporte> => {
    const w = await pedir<A['ReportValidation']>(
      `/admin/tenants/${encodeURIComponent(tenantId)}/reports/${encodeURIComponent(reporteId)}/validate`,
      { method: 'POST' },
    )
    return { reporte: adaptarReporte(w.report), validado: w.validated, respuestas: w.answers.map(adaptarRespuesta) }
  },

  activarReporte: async (tenantId: string, reporteId: string): Promise<Reporte> =>
    adaptarReporte(
      await pedir<A['Report']>(
        `/admin/tenants/${encodeURIComponent(tenantId)}/reports/${encodeURIComponent(reporteId)}/activate`,
        { method: 'POST' },
      ),
    ),

  pausarReporte: async (tenantId: string, reporteId: string): Promise<Reporte> =>
    adaptarReporte(
      await pedir<A['Report']>(
        `/admin/tenants/${encodeURIComponent(tenantId)}/reports/${encodeURIComponent(reporteId)}/pause`,
        { method: 'POST' },
      ),
    ),

  /** **El envío de prueba** · `5b917f7`. Llega sólo a quien la pide —el
   *  servicio busca el correo del usuario del token—, no cambia el estado ni el
   *  próximo envío, y queda en los envíos con `kind: test`. */
  enviarPrueba: async (tenantId: string, reporteId: string): Promise<PruebaDeReporte> => {
    const w = await pedir<A['ReportTestResult']>(
      `/admin/tenants/${encodeURIComponent(tenantId)}/reports/${encodeURIComponent(reporteId)}/test`,
      { method: 'POST' },
    )
    return { reporte: adaptarReporte(w.report), enviadaA: w.sent_to, respuestas: w.answers.map(adaptarRespuesta) }
  },

  /** **Los externos de TODOS los clientes** · P6.4, para Clientes (A1). La ruta
   *  no filtra por cliente: quien llama decide pedirla sólo con alcance de
   *  plataforma. */
  avisosPorExternos: async (): Promise<AvisoPorExterno[]> =>
    (await pedir<A['ReportExternalNotice'][]>('/admin/report-external-notices')).map(adaptarAvisoPorExterno),

  /** Las últimas 20 validaciones y envíos · el tope es del servicio. */
  corridasDeReporte: async (tenantId: string, reporteId: string): Promise<CorridaDeReporte[]> =>
    (
      await pedir<A['ReportRun'][]>(
        `/admin/tenants/${encodeURIComponent(tenantId)}/reports/${encodeURIComponent(reporteId)}/runs`,
      )
    ).map(adaptarCorridaDeReporte),

  fuentes: async (tenantId: string): Promise<Fuente[]> =>
    (await pedir<WireFeed[]>(`/admin/tenants/${encodeURIComponent(tenantId)}/feeds`)).map(
      adaptarFuente,
    ),

  roles: async (tenantId: string): Promise<Rol[]> =>
    // `/roles/composition` y NO `/roles` · 2026-09-25. `168a761` puso SU listado
    // en `/roles`, que contesta otra pregunta —qué dashboards ve un rol— y con
    // otra forma. Mientras pedimos `/roles`, el servicio real devolvía la suya,
    // `pestanas` quedaba `undefined` donde el tipo promete `string[]` y la
    // pantalla de admin salía en NEGRO. El `POST` sigue en `/roles`.
    (
      await pedir<WireRole[]>(
        `/admin/tenants/${encodeURIComponent(tenantId)}/roles/composition`,
      )
    ).map(
      adaptarRol,
    ),

  crearRol: async (tenantId: string, rol: RolParaGuardar): Promise<Rol> =>
    adaptarRol(
      await pedir<WireRole>(`/admin/tenants/${encodeURIComponent(tenantId)}/roles`, {
        method: 'POST',
        body: JSON.stringify(cuerpoDeRol(rol)),
      }),
    ),

  editarRol: async (rolId: string, rol: RolParaGuardar): Promise<Rol> =>
    adaptarRol(
      await pedir<WireRole>(`/admin/roles/${encodeURIComponent(rolId)}`, {
        method: 'PUT',
        body: JSON.stringify(cuerpoDeRol(rol)),
      }),
    ),

  /** **204 sin cuerpo**, así que no pasa por `pedir`: aquel exige JSON y un 204
   *  no lo trae. Leerlo con `res.json()` tiraría, y el catch diría «respondió
   *  204 sin cuerpo» — que es cierto y es exactamente lo correcto. */
  borrarRol: async (rolId: string): Promise<void> => {
    const res = await fetch(`${BASE}/admin/roles/${encodeURIComponent(rolId)}`, {
      method: 'DELETE',
      headers: conSesion(),
    })
    if (res.status === 204) return
    // Un 409 trae cuerpo y su mensaje dice cuántos usuarios tiene el rol.
    let cuerpo: { error?: string } = {}
    try {
      cuerpo = (await res.json()) as typeof cuerpo
    } catch {
      throw new ApiError(SIN_CODIGO, `El servicio respondió ${String(res.status)} sin cuerpo.`, res.status)
    }
    throw new ApiError(
      res.status === 409 ? 'REGLA_ROL_CON_USUARIOS' : SIN_CODIGO,
      cuerpo.error ?? '',
      res.status,
    )
  },

  /** `conDatos` pide `include=payloads` · ver `PreviewDeRol.datos`.
   *
   *  **`periodo`, `YYYY-MM`, sólo con datos** · 2026-12-01. Sin él el servicio
   *  usa el mes en curso (`dd_config_service.go`, `PreviewLayout`, en
   *  `d1922808`), que el día 1 no tiene filas: el editor lo pasa para caer al
   *  mes anterior, como la consola. */
  previewPorRol: async (layoutId: string, rolId: string, conDatos = false, periodo?: string): Promise<PreviewDeRol> =>
    adaptarPreview(
      await pedir<WirePreview>(
        // **`role_id`, snake_case** · corregido el 2026-09-26. Mandaba `roleId`
        // y el servicio contesta **400 · «role_id es requerido y debe ser un
        // uuid»**, medido: F4.12 no pudo haber funcionado nunca contra el
        // servicio real.
        //
        // No se deduce del resto: `/config/tabs` usa `layoutId` y `dashboardId`
        // en camelCase, en el mismo binario. Y **MSW no podía verlo** — su
        // handler leía la misma grafía que mandábamos, así que respondía igual.
        // Ahora el mock exige `role_id` y devuelve 400 sin él.
        `/admin/layouts/${encodeURIComponent(layoutId)}/preview?role_id=${encodeURIComponent(rolId)}${conDatos ? '&include=payloads' : ''}${conDatos && periodo !== undefined ? `&period=${encodeURIComponent(periodo)}` : ''}`,
      ),
    ),

  dashboards: async (tenantId: string): Promise<Dashboard[]> =>
    (
      await pedir<A['LayoutDashboard'][]>(
        `/admin/tenants/${encodeURIComponent(tenantId)}/dashboards`,
      )
    ).map(adaptarDashboard),

  /** **`is_default` va SIEMPRE explícito.** Omitido, el servicio lo pone en
   *  `true` si es el primero del tenant; y en `true` **desplaza al anterior** en
   *  la misma transacción. Un dashboard nuevo no debería cambiar lo que ven
   *  los usuarios al entrar, así que se manda `false` salvo cuando no hay otro.
   *  Ver el cable, `createDashboard`. */
  crearDashboard: async (tenantId: string, nombre: string, primero: boolean): Promise<Dashboard> => {
    const d = await pedir<A['LayoutDashboard']>(
      `/admin/tenants/${encodeURIComponent(tenantId)}/dashboards`,
      { method: 'POST', body: JSON.stringify({ name: nombre, is_default: primero }) },
    )
    return adaptarDashboard(d)
  },

  /** **Archivar es irreversible por API** · `5b917f7`, leído contra `f1ccbbe`.
   *  No hay ruta para desarchivar, así que quien llama confirma antes.
   *
   *  El por defecto no se archiva: el servicio contesta 409 con su texto —de
   *  usted y con «default»— y la pantalla lo reemplaza por el suyo. El texto
   *  de producto no se escribe acá. Archivar dos veces es 200. */
  archivarDashboard: async (dashboardId: string): Promise<Dashboard> =>
    adaptarDashboard(
      await pedir<A['LayoutDashboard']>(`/admin/dashboards/${encodeURIComponent(dashboardId)}/archive`, {
        method: 'POST',
      }),
    ),

  layouts: async (tenantId: string): Promise<LayoutVersion[]> =>
    (await pedir<WireLayoutVersion[]>(`/admin/tenants/${encodeURIComponent(tenantId)}/layouts`)).map(
      adaptarVersion,
    ),

  /** ── **EL `POST` CREA UN BORRADOR VACÍO, Y LA COMPOSICIÓN LA COPIAMOS ACÁ** ──
   *
   *  **El cable lo dice con todas las letras** —«Crear un borrador vacío»— y
   *  `version_id` es sólo cómo se va a llamar, no de dónde sale. Durante un
   *  tiempo el front le pasaba el `versionId` de la versión abierta **como si
   *  eso la duplicara**, detrás de un botón que dice «Crear borrador desde esta
   *  versión».
   *
   *  **El resultado era un borrador de CERO pestañas**, y lo grave no es que no
   *  copiara: es lo que viene después. Quien aprieta ese botón está por componer
   *  y publicar, y publicar un layout vacío **reemplaza el dashboard entero por
   *  nada**. Medido contra el servicio el 2026-10-01 sobre un layout de 14
   *  paneles: `POST` → `tabs: 0`.
   *
   *  **No lo encontró ninguna prueba**: la del hook afirma que el `POST` sale y
   *  devuelve una versión, que es exactamente lo que pasaba. Lo encontró
   *  apretarlo.
   *
   *  La copia son dos llamadas porque el servicio no tiene una sola: `POST` crea
   *  el borrador y `PUT` lo reemplaza entero —que es cómo guarda el builder—.
   *  **Si el `PUT` falla, el borrador vacío ya existe**, así que el error se
   *  propaga tal cual: un borrador vacío visible es mejor que uno que se cree en
   *  silencio y nadie sepa de dónde salió. */
  crearBorrador: async (
    tenantId: string,
    versionId?: string,
    tabs?: readonly TabParaGuardar[],
    dashboardId?: string,
  ): Promise<LayoutVersion> => {
    const creado = adaptarVersion(
      await pedir<WireLayoutVersion>(`/admin/tenants/${encodeURIComponent(tenantId)}/layouts`, {
        method: 'POST',
        // **Con su dashboard** · 2026-10-07. Sin `dashboard_id` el servicio
        // usa el POR DEFECTO, y duplicar una versión de otro dashboard dejaba
        // el borrador en el equivocado.
        body: JSON.stringify({
          version_id: versionId ?? '',
          ...(dashboardId === undefined ? {} : { dashboard_id: dashboardId }),
        }),
      }),
    )
    // Sin pestañas que copiar es un borrador nuevo de verdad, y el `PUT` de más
    // sería un viaje para no escribir nada.
    if (tabs === undefined || tabs.length === 0) return creado
    // ── **LOS IDS NO VIAJAN EN UNA COPIA** ────────────────────────────────
    //
    // Los `id` de pestaña y de panel son del layout de ORIGEN, y mandarlos al
    // borrador nuevo hace que el servicio intente actualizar filas de otro
    // layout: contesta **500**, medido el 2026-10-01 con el `PUT` ya saliendo.
    // Una copia es composición nueva — los ids los pone quien la guarda.
    await pedir<WireLayoutDetail>(`/admin/layouts/${encodeURIComponent(creado.id)}`, {
      method: 'PUT',
      body: JSON.stringify(aCuerpo(tabs.map(sinIds))),
    })
    return creado
  },

  layout: async (layoutId: string): Promise<LayoutDetalle> =>
    adaptarDetalle(await pedir<WireLayoutDetail>(`/admin/layouts/${encodeURIComponent(layoutId)}`)),

  guardar: async (layoutId: string, tabs: readonly TabParaGuardar[]): Promise<LayoutDetalle> =>
    adaptarDetalle(
      await pedir<WireLayoutDetail>(`/admin/layouts/${encodeURIComponent(layoutId)}`, {
        method: 'PUT',
        body: JSON.stringify(aCuerpo(tabs)),
      }),
    ),

  /** **Responde 200 aunque la composición sea inválida**: el 200 dice que la
   *  validación corrió, no que el layout esté bien. Lo que decide es `valido`. */
  validar: async (layoutId: string): Promise<ResultadoDeValidacion> =>
    adaptarValidacion(
      await pedir<WireValidationResult>(`/admin/layouts/${encodeURIComponent(layoutId)}/validate`, {
        method: 'POST',
      }),
    ),

  publicar: async (layoutId: string, versionId?: string): Promise<LayoutVersion> =>
    adaptarVersion(
      await pedir<WireLayoutVersion>(`/admin/layouts/${encodeURIComponent(layoutId)}/publish`, {
        method: 'POST',
        body: JSON.stringify({ version_id: versionId ?? '' }),
      }),
    ),

  /** El historial de publicaciones del dashboard · §PEN:B6.
   *
   *  ── **ES LA DE `dashboards`, Y NO LA DE `layouts`** ──────────────────────
   *
   *  Las dos rutas existen y devuelven la misma forma, así que la elección se ve
   *  arbitraria y no lo es. Está leída en
   *  `internal/adapters/repository/dd_layout_publication_repository.go`:
   *
   *      ListByLayout     WHERE layout_id = ? OR previous_layout_id = ?
   *      ListByDashboard  WHERE dashboard_id = ?
   *
   *  La primera contesta «dónde participó ESTA versión» y devuelve **una fila**,
   *  porque revertir **copia** a un layout nuevo y nunca reactiva el archivado:
   *  cada layout se publica exactamente una vez. Medido el 2026-09-30 —
   *  `16009187-…` → 1 fila, su dashboard → **5**.
   *
   *  Con la de `layouts` B6 pintaría una tarjeta sola y quien la mire creería que
   *  el servicio está pobre. **Sólo se transcribió la que la pantalla llama**:
   *  una ruta transcripta que nadie llama envejece sin que nadie lo note.
   *
   *  **Un historial vacío no es un error.** «Overview» tiene su `v1` publicado y
   *  devuelve cero filas: la auditoría se empezó a escribir con `168a761` y lo
   *  publicado antes no dejó fila. */
  publicaciones: async (dashboardId: string): Promise<Publicacion[]> =>
    (
      await pedir<WireLayoutPublication[]>(
        `/admin/dashboards/${encodeURIComponent(dashboardId)}/publications`,
      )
    ).map(adaptarPublicacion),

  /** Volver a una versión anterior · B4.2.
   *
   *  **El `{layoutId}` del path NO es el destino.** Leído en
   *  `dd_layout_builder_service.go:228-291`: el path sólo acota tenant+dashboard
   *  y sirve para el chequeo de sí-mismo —`CONFLICT_REVERT_SELF`—, y **el destino
   *  es `to_layout_id` en el CUERPO**. Confundirlos revertiría al layout
   *  equivocado sin que nada falle.
   *
   *  Copia las pestañas y paneles del destino a un draft nuevo, lo valida contra
   *  el catálogo de HOY —de ahí el 422— y lo publica con `action=rollback`. **La
   *  versión de destino sigue `archived`**, y es lo que hace cierto el literal
   *  que la cabecera de B6 imprime: «REVERTIR NO PIERDE LO POSTERIOR».
   *
   *  **El 200 no está medido** y el cable lo dice: correrlo cambia el layout que
   *  la consola está sirviendo. Lo medido son las dos compuertas de 409. */
  revertir: async (layoutId: string, toLayoutId: string): Promise<LayoutVersion> =>
    adaptarVersion(
      await pedir<WireLayoutVersion>(`/admin/layouts/${encodeURIComponent(layoutId)}/revert`, {
        method: 'POST',
        body: JSON.stringify({ to_layout_id: toLayoutId }),
      }),
    ),
}

/* ── B3.9 · el agente por tenant · F4.4 ─────────────────────────────────────
 *
 *  **Acá se decide qué NO cruza la frontera, y es la mitad de la tarea.**
 *  `AgentAdminDTO` trae `snowflake_db`, `snowflake_schema` y `warehouse`, y
 *  §7.3 de `design.md` los prohíbe en esta superficie: «no se muestra
 *  vocabulario de infraestructura — ni base, ni rol técnico, ni grants, ni
 *  warehouse. Se declara la consecuencia, no la plomería».
 *
 *  **Se recortan en el adaptador y no en el componente.** Si llegaran hasta el
 *  render, taparlos sería una decisión de cada pantalla que los use, y alcanza
 *  con que una se olvide. Acá no existen: el tipo no los tiene.
 *
 *  `semantic_views` tampoco pasa — son nombres de objeto de Snowflake, o sea la
 *  misma plomería con otro nombre. Lo que sí pasa es **cuántas son**, que
 *  responde «¿tiene datos asignados?» sin nombrar ninguno.
 */

export type WireAgent = A['AgentAdmin']
export type WireFeed = A['Feed']
export type WireMaterializeRun = A['MaterializeRun']
export type WireUser = A['User']
/** Lo que la ficha cambia de la identidad del cliente. Ausente es «sin cambio». */
export type CambioDeIdentidad = { nombre?: string; formaCorta?: string }

/** Lo que `PUT /admin/tenants/{tenantId}` devuelve y el front lee · F5.47 y,
 *  la conexión, F5.55. Opcionales porque un servicio anterior a `26eae4b`
 *  igual las manda, pero el yaml no las exige. */
export type WireTenantSettings = {
  id: string
  name: string
  label: string
  snowflake_url?: string
  snowflake_account?: string
  snowflake_user?: string
  snowflake_role?: string
  has_private_key?: boolean
}

/** **La conexión de Snowflake del cliente** · F5.55, 2026-10-21.
 *
 *  **Es vocabulario de infraestructura, y por eso tiene tipo propio**: §7.3
 *  la saca de administración, y la única pantalla que la lee es la sección
 *  del equipo interno, que se pinta sólo con alcance de plataforma. */
export type ConexionGuardada = {
  cuenta: string
  usuario: string
  rol: string
  url: string
  /** Si hay clave privada cargada. La clave no viaja nunca. */
  tieneClave: boolean
}

/** Lo que se quiere cambiar · un campo ausente o en blanco no se manda. */
export type CambioDeConexion = Partial<Record<'cuenta' | 'usuario' | 'rol' | 'url', string>>

/** Las claves del cuerpo del `PUT` · se mandan, no se muestran. */
const CAMPOS_DE_CONEXION = [
  ['cuenta', 'snowflake_account'],
  ['usuario', 'snowflake_user'],
  // design-lint-ok: L11 · clave del cuerpo del `PUT`, no texto en pantalla
  ['rol', 'snowflake_role'],
  ['url', 'snowflake_url'],
] as const

function adaptarConexion(w: WireTenantSettings): ConexionGuardada {
  return {
    cuenta: w.snowflake_account ?? '',
    usuario: w.snowflake_user ?? '',
    rol: w.snowflake_role ?? '',
    url: w.snowflake_url ?? '',
    tieneClave: w.has_private_key ?? false,
  }
}
export type WireServiceKey = A['ServiceKey']

/** **La llave del usuario de servicio** · F5.56, 2026-10-23. Sólo la pública:
 *  la privada no viaja nunca. */
export type LlaveDeServicio = {
  /** En PEM, como la manda el servicio. */
  publica: string
  /** **La pública sin los delimitadores ni saltos**, que es como la pide
   *  `ALTER USER … SET RSA_PUBLIC_KEY`. Se arma acá para que datos la pegue
   *  tal cual y no haya que editarla a mano. */
  paraRegistrar: string
  /** `SHA256:…` · la que Snowflake muestra en `DESC USER` como
   *  `RSA_PUBLIC_KEY_FP`. Es cómo se confirma que se registró la correcta. */
  huella: string
  /** Sólo al generarla · `null` al leerla. */
  generadaEn: string | null
}

export function adaptarLlave(w: WireServiceKey): LlaveDeServicio {
  return {
    publica: w.public_key_pem,
    paraRegistrar: w.public_key_pem.replace(/-----(BEGIN|END) PUBLIC KEY-----/g, '').replace(/\s+/g, ''),
    huella: w.fingerprint,
    generadaEn: w.generated_at ?? null,
  }
}

/** **Un agente y el warehouse con el que consulta** · F5.56. Es vocabulario de
 *  infraestructura y por eso no está en `Agente`: lo lee sólo la sección del
 *  equipo interno, con alcance de plataforma. */
export type WarehouseDeAgente = {
  id: string
  nombre: string
  /** El rol de PRODUCTO que atiende, para distinguir dos agentes. */
  rol: string
  activo: boolean
  warehouse: string
}

function adaptarWarehouse(w: WireAgent): WarehouseDeAgente {
  return { id: w.id, nombre: w.name, rol: w.target_role, activo: w.is_active, warehouse: w.warehouse }
}
export type WireUsersPlatform = A['UsersPlatform']
export type WireSchemaCheck = A['SchemaCheck']

/** La verificación del acceso a los datos del cliente · A2 · 2026-10-14.
 *
 *  **Sin nombres de base, esquema ni tablas** · §7.3: el cable los manda y acá
 *  se recortan, igual que `adaptAgent` hace con el agente. Lo que sobrevive es
 *  la consecuencia: si están todos los datos, qué métricas quedan sin datos por
 *  lo que falta, y cuáles no tienen cálculo. */
export type VerificacionDeAcceso = {
  /** Todas las tablas y columnas que el producto lee están. */
  datosCompletos: boolean
  /** Claves del catálogo que quedan sin datos por lo que falta. */
  afectadas: string[]
  /** Claves del catálogo sin cálculo · no es un problema de acceso. */
  sinCalculo: string[]
  verificadoEn: string
  /** **Lo que sólo ve el equipo interno** · F5.55, 2026-10-21.
   *
   *  Va aparte y con este nombre para que leerlo sea una decisión visible: lo
   *  lee sólo la sección «Conexión · equipo interno», que se pinta con alcance
   *  de plataforma. La base y el esquema siguen sin pasar — el rol y los
   *  objetos alcanzan para saber qué falta. */
  infraestructura: {
    /** `null` con un servicio anterior a `26eae4b`, que no lo dice. */
    usuario: string | null
    rol: string | null
    objetos: { nombre: string; tipo: 'tabla' | 'vista'; existe: boolean; faltan: string[] }[]
  }
}

export function adaptarVerificacion(w: WireSchemaCheck): VerificacionDeAcceso {
  return {
    datosCompletos: w.objects.every((o) => o.exists && o.missing.length === 0),
    afectadas: w.affected_metrics,
    sinCalculo: w.keys_without_query,
    verificadoEn: w.checked_at,
    infraestructura: {
      // **Vacío es «no lo dijo»**, igual que ausente: el servicio recorta el
      // rol, y un rol vacío es el por defecto del usuario, que no se nombra.
      usuario: w.snowflake_user === undefined || w.snowflake_user === '' ? null : w.snowflake_user,
      rol: w.snowflake_role === undefined || w.snowflake_role === '' ? null : w.snowflake_role,
      objetos: w.objects.map((o) => ({
        nombre: o.name,
        tipo: o.kind === 'view' ? 'vista' : 'tabla',
        existe: o.exists,
        faltan: o.missing,
      })),
    },
  }
}

export type WireAccessRequest = A['AccessRequest']
export type WireAccessRequestPage = A['AccessRequestPage']

/** Una solicitud de acceso · la cola que alimenta el login · 2026-10-09.
 *
 *  **Dos tipos que se aprueban por la misma ruta**: alguien que pide entrar y
 *  alguien que olvidó su contraseña. La pantalla los separa porque aprobar
 *  significa cosas distintas: crear una cuenta, o mandarle una contraseña
 *  temporal a una que ya existe. */
export type SolicitudDeAcceso = {
  id: string
  tipo: 'alta' | 'contrasena'
  nombre: string
  email: string
  /** **La empresa que la persona ESCRIBIÓ**, texto libre. No es un cliente: el
   *  cliente lo elige quien aprueba. */
  empresa: string
  cargo: string
  telefono: string
  /** Para qué dice que va a usar la información. */
  uso: string
  estado: 'pendiente' | 'aprobada' | 'rechazada'
  creadaEn: string
  /** El cliente con el que se aprobó · `null` mientras está pendiente. */
  clienteNombre: string | null
}

function adaptarSolicitud(w: WireAccessRequest): SolicitudDeAcceso {
  return {
    id: w.id,
    tipo: w.type === 'password_reset' ? 'contrasena' : 'alta',
    nombre: w.full_name,
    email: w.email,
    empresa: w.company_name,
    cargo: w.job_title,
    telefono: w.phone,
    uso: w.info_use,
    estado: w.status === 'approved' ? 'aprobada' : w.status === 'rejected' ? 'rechazada' : 'pendiente',
    creadaEn: w.created_at,
    // `?? null` y no `?? ''`: pendiente NO tiene cliente, y eso es un hecho.
    clienteNombre: w.tenant_name ?? null,
  }
}

/** Lo que se le cambia a un usuario · cada campo por separado. Lo ausente no
 *  cambia. **El cliente no está**: el usuario es del tenant de la URL. */
export type CambioDeUsuario = { rolId?: string; activo?: boolean }

/** El agente, en el vocabulario del producto. */
/** Un usuario del cliente · A3 · F4.3.
 *
 *  **`estado` es derivado y son DOS, no los tres que el dibujo pinta.** A3
 *  dibuja `ACTIVO`, `SUSPENDIDO` e `INVITACIÓN PENDIENTE`, y el cable sólo trae
 *  `is_active`. El tercero se declara como hueco en la pantalla: inferirlo de
 *  «nunca entró» sería inventarlo — alguien puede tener cuenta activa y no haber
 *  entrado todavía, que es otra cosa. */
export type Usuario = {
  id: string
  nombre: string
  email: string
  /** El nombre del rol. `rolId` sirve para enlazar con la ficha. */
  rol: string
  rolId: string
  /** `null` cuando nunca entró · el dibujo lo pinta «Nunca». */
  ultimoAccesoEn: string | null
  activo: boolean
  altaEn: string
  /** **El cliente al que pertenece** · llega en las dos rutas. Es lo que filtra
   *  por cliente en A3 y lo que va en la URL para cambiarle el rol o
   *  suspenderlo: el usuario es del tenant de la URL y de ningún otro. */
  clienteId: string
  /** **El nombre del cliente, y sólo llega en el alcance de PLATAFORMA.**
   *
   *  `GET /admin/tenants/{id}/users` no lo trae —sería redundante, el cliente es
   *  el de la URL— y `GET /admin/users` sí. `null` dice «esta fila vino de la
   *  ruta por cliente», que es una procedencia y no un dato faltante. */
  clienteNombre: string | null
}

/** El listado de plataforma · B4.17.
 *
 *  **Los dos conteos los cuenta el SERVICIO**, y por eso viajan en vez de
 *  derivarse de `usuarios.length`: `clientes` es «clientes con al menos un
 *  usuario», que de la lista no se deduce sin agrupar, y un total nuestro bajaría
 *  en silencio si una consulta fallara. Es la razón que `UserList` escribió
 *  cuando la ruta no existía. */
export type UsuariosDePlataforma = {
  total: number
  clientes: number
  usuarios: Usuario[]
}

/** Una fuente de datos del tenant · A5 · F4.24.
 *
 *  **No trae estado.** El cable manda `status` y acá no está a propósito: el
 *  estado se deriva de `frescura > cadencia × tolerancia` —§PEN:A5, al pie— y
 *  tenerlo en el tipo invitaría a leerlo. Ver `surfaces/admin/saludDeFuente.ts`.
 *
 *  **Tampoco trae capa**, y el dibujo la pone como columna: el cable no la
 *  manda. Declarado como hueco en F4.24 y pedido; acá no se inventa. */
export type Fuente = {
  clave: string
  nombre: string
  /** Vacío mientras la fuente no tenga tabla Gold. */
  tablaGold: string
  cadenciaHoras: number
  toleranciaFactor: number
  /** `null` cuando nunca cargó · no es un error, es una fuente sin estrenar. */
  ultimaCargaEn: string | null
  frescuraHoras: number | null
  filasProcesadas: number | null
  filasFallidas: number | null
  /** Las métricas que dependen de esta fuente. */
  metricas: string[]
  activa: boolean
}

export type Agente = {
  id: string
  nombre: string
  /** El rol de PRODUCTO que atiende — «Planner», «CEO»—, no un rol técnico. */
  rol: string
  /** Baja lógica. **No es «el acceso funciona»**, ver `EstadoDeAcceso`. */
  activo: boolean
  /** Cuántas vistas tiene asignadas. Sin los nombres · §7.3. */
  vistas: number
  /** Cuándo se editó la fila. **No es «cuándo se verificó el acceso»**. */
  editadoEn: string
}

export function adaptAgent(w: WireAgent): Agente {
  return {
    id: w.id,
    nombre: w.name,
    rol: w.target_role,
    activo: w.is_active,
    vistas: w.semantic_views.length,
    editadoEn: w.updated_at,
  }
}

/* ── LOS REPORTES POR CORREO · F6.6, F6.7 y F6.10 ─────────────────────────────
 *
 * Del cable de `49ebb26`, transcripto en F6.4. **Las claves del contrato no se
 * traducen; los nombres de acá, sí**, como en el resto de la administración. */

export type FrecuenciaDeReporte = 'diaria' | 'semanal' | 'mensual'
export type EstadoDeReporte = 'borrador' | 'validado' | 'activo' | 'pausado'

const FRECUENCIAS: Record<string, FrecuenciaDeReporte> = { daily: 'diaria', weekly: 'semanal', monthly: 'mensual' }
const FRECUENCIAS_AL_CABLE: Record<FrecuenciaDeReporte, 'daily' | 'weekly' | 'monthly'> = {
  diaria: 'daily',
  semanal: 'weekly',
  mensual: 'monthly',
}
const ESTADOS_DE_REPORTE: Record<string, EstadoDeReporte> = {
  draft: 'borrador',
  validated: 'validado',
  active: 'activo',
  paused: 'pausado',
}

/** Un destinatario **activo**: la lista ya viene filtrada por el servicio. Un
 *  usuario suspendido sigue en la lista —deja de recibir al enviar—, y eso no
 *  se ve acá: la ficha no trae el estado del usuario. */
export type DestinatarioDeReporte = {
  id: string
  tipo: 'usuario' | 'externo'
  /** Sólo en un usuario. */
  usuarioId: string | null
  /** Sólo en un externo · el de un usuario se resuelve con `usuarioId`. */
  correo: string
  /** **Cuándo se avisó a los superadmins** · sólo en un externo. `null` si el
   *  aviso no salió, que el servicio deja en el log. */
  avisadoEn: string | null
  agregadoEn: string
}

export type Reporte = {
  id: string
  clienteId: string
  nombre: string
  /** **El rol decide qué datos ve el reporte**: las respuestas las da el agente
   *  de este rol, y un usuario destinatario tiene que tenerlo. */
  rolId: string
  preguntas: string[]
  frecuencia: FrecuenciaDeReporte
  /** 0 es domingo · sólo en semanal. */
  diaDeSemana: number | null
  /** 1 a 28 · sólo en mensual. */
  diaDelMes: number | null
  /** `HH:MM` en la zona del **cliente**, no la del navegador. */
  hora: string
  estado: EstadoDeReporte
  proximoEnvio: string | null
  ultimoEnvio: string | null
  validadoEn: string | null
  validadoPor: string | null
  creadoEn: string
  actualizadoEn: string
  destinatarios: DestinatarioDeReporte[]
}

/** Lo que el admin escribe · el alta lo pide entero y la edición, parcial. */
export type ReporteParaGuardar = {
  nombre: string
  rolId: string
  preguntas: string[]
  frecuencia: FrecuenciaDeReporte
  diaDeSemana?: number
  diaDelMes?: number
  hora: string
  usuarioIds: string[]
  correos: string[]
}

/** **De dónde salió una cifra** · `5b917f7` (B6.5). Una por tabla Gold que
 *  el SQL del agente citó. */
export type FuenteDeRespuesta = {
  /** **El nombre de la tabla**, como lo manda el servicio —`GLD_ECOMM_…`—. No
   *  se traduce acá: el nombre del catálogo es un pedido, no una tabla nuestra. */
  fuente: string
  /** `YYYY-MM` · el mes que el SQL consultó, o el en curso del cliente. */
  periodo: string
  /** **`null` cuando no se sabe**: el cable manda `''`, y una fecha vacía no
   *  es «cargado hace nada». Sólo las tablas con feed la traen. */
  cargadaEn: string | null
  /** El feed estaba vencido al generar la respuesta · el cable omite el
   *  `false`. */
  vencida: boolean
}

export type RespuestaDeReporte = {
  pregunta: string
  respuesta: string
  /** `null` cuando contestó · el servicio omite el campo. */
  error: string | null
  /** **Vacía cuando el agente no consultó datos** en esa respuesta: el
   *  servicio no inventa procedencia, y la pantalla tampoco. */
  fuentes: FuenteDeRespuesta[]
}

/** El resultado de «Enviarme una prueba». */
export type PruebaDeReporte = {
  reporte: Reporte
  /** **Un correo, el de quien la pidió**: el servicio no deja elegir otro. */
  enviadaA: string
  respuestas: RespuestaDeReporte[]
}

/** **Un externo agregado a un reporte** · P6.4 · la lista de Clientes. */
export type AvisoPorExterno = {
  id: string
  clienteId: string
  cliente: string
  reporteId: string
  reporte: string
  correo: string
  /** El correo de quien lo agregó · `null` si el servicio no lo encontró. */
  agregadoPor: string | null
  agregadoEn: string
  /** Cuándo salió el aviso a los superadmins · `null` si no salió. */
  avisadoEn: string | null
  /** **`false` no dice por qué**: quitado en el editor o dado de baja desde
   *  el correo se guardan igual. */
  activo: boolean
}

export type ValidacionDeReporte = {
  reporte: Reporte
  validado: boolean
  respuestas: RespuestaDeReporte[]
}

/** Una pregunta que no entró al correo · `ports.DDReportSkippedQuestion`. */
export type PreguntaFuera = {
  pregunta: string
  motivo: 'sin-dato' | 'error' | 'vencida'
  /** La fuente vencida y su última carga · sólo con `vencida`. */
  fuente: string | null
  cargadaEn: string | null
}

export type CorridaDeReporte = {
  id: string
  /** `prueba` desde `5b917f7`: un envío a quien lo pidió, marcado aparte. */
  tipo: 'validacion' | 'envio' | 'prueba'
  /** `saltado` desde `ccef94f`: ninguna pregunta tenía respuesta y **el correo
   *  no salió** (P6.13). No es una falla, y no se rotula como una. */
  estado: 'ok' | 'parcial' | 'error' | 'saltado'
  respuestas: RespuestaDeReporte[]
  /** Las preguntas que quedaron fuera del correo y por qué (P6.12, P6.14).
   *  Vacío en una corrida de antes de `ccef94f`, que no lo guardaba. */
  fuera: PreguntaFuera[]
  /** Los correos a los que salió · vacío en una validación. **No hay resultado
   *  por destinatario ni rebotes**: el servicio guarda la lista y un error. */
  enviadoA: string[]
  /** Quién la disparó · `null` en un envío del programador. */
  actorId: string | null
  error: string
  creadaEn: string
}

function adaptarDestinatario(w: A['ReportRecipient']): DestinatarioDeReporte {
  return {
    id: w.id,
    tipo: w.kind === 'external' ? 'externo' : 'usuario',
    usuarioId: w.user_id ?? null,
    correo: w.email ?? '',
    avisadoEn: w.notified_at ?? null,
    agregadoEn: w.created_at,
  }
}

function adaptarReporte(w: A['Report']): Reporte {
  return {
    id: w.id,
    clienteId: w.tenant_id,
    nombre: w.name,
    rolId: w.role_id,
    preguntas: w.questions,
    frecuencia: FRECUENCIAS[w.frequency] ?? 'semanal',
    diaDeSemana: w.weekday ?? null,
    diaDelMes: w.month_day ?? null,
    hora: w.send_time,
    estado: ESTADOS_DE_REPORTE[w.status] ?? 'borrador',
    proximoEnvio: w.next_run_at ?? null,
    ultimoEnvio: w.last_sent_at ?? null,
    validadoEn: w.validated_at ?? null,
    validadoPor: w.validated_by ?? null,
    creadoEn: w.created_at,
    actualizadoEn: w.updated_at,
    destinatarios: w.recipients.map(adaptarDestinatario),
  }
}

function adaptarFuenteDeRespuesta(w: A['ReportAnswerSource']): FuenteDeRespuesta {
  return {
    fuente: w.source,
    periodo: w.period,
    // **Ausente y vacía son lo mismo: «sin fecha».** Desde `79d2e68` el campo
    // falta cuando la tabla no tiene feed; las corridas guardadas antes traen
    // `''`. Sólo mirar `''` dejaba pasar `undefined`, y formatearlo tiraba la
    // pantalla de envíos entera (QA, 2026-12-14).
    cargadaEn: w.freshness === undefined || w.freshness === '' ? null : w.freshness,
    vencida: w.stale === true,
  }
}

function adaptarRespuesta(w: A['ReportAnswer']): RespuestaDeReporte {
  return {
    pregunta: w.question,
    respuesta: w.answer,
    error: w.error === undefined || w.error === '' ? null : w.error,
    fuentes: (w.sources ?? []).map(adaptarFuenteDeRespuesta),
  }
}

function adaptarAvisoPorExterno(w: A['ReportExternalNotice']): AvisoPorExterno {
  return {
    id: w.recipient_id,
    clienteId: w.tenant_id,
    cliente: w.tenant_name,
    reporteId: w.report_id,
    reporte: w.report_name,
    correo: w.email,
    agregadoPor: w.added_by_email === undefined || w.added_by_email === '' ? null : w.added_by_email,
    agregadoEn: w.created_at,
    avisadoEn: w.notified_at ?? null,
    activo: w.is_active,
  }
}

const TIPOS_DE_CORRIDA: Record<string, CorridaDeReporte['tipo']> = {
  validation: 'validacion',
  delivery: 'envio',
  test: 'prueba',
}

const ESTADOS_DE_CORRIDA: Record<A['ReportRun']['status'], CorridaDeReporte['estado']> = {
  ok: 'ok',
  partial: 'parcial',
  error: 'error',
  skipped: 'saltado',
}

const MOTIVOS: Record<A['ReportSkippedQuestion']['reason'], PreguntaFuera['motivo']> = {
  no_data: 'sin-dato',
  error: 'error',
  stale: 'vencida',
}

function adaptarPreguntaFuera(w: A['ReportSkippedQuestion']): PreguntaFuera {
  return {
    pregunta: w.question,
    motivo: MOTIVOS[w.reason] ?? 'error',
    fuente: w.source === undefined || w.source === '' ? null : w.source,
    cargadaEn: w.freshness === undefined || w.freshness === '' ? null : w.freshness,
  }
}

function adaptarCorridaDeReporte(w: A['ReportRun']): CorridaDeReporte {
  return {
    id: w.id,
    tipo: TIPOS_DE_CORRIDA[w.kind] ?? 'envio',
    // **Un estado que no se conoce es un error, no un éxito** · igual que antes
    // de `ccef94f`, cuando `skipped` caía acá y se leía «Falló».
    estado: ESTADOS_DE_CORRIDA[w.status] ?? 'error',
    respuestas: (w.answers ?? []).map((a) => adaptarRespuesta(a as A['ReportAnswer'])),
    fuera: (w.skipped ?? []).map(adaptarPreguntaFuera),
    enviadoA: w.sent_to,
    actorId: w.actor_user_id ?? null,
    error: w.error ?? '',
    creadaEn: w.created_at,
  }
}

/** **Sólo lo que llega**: una edición parcial no manda lo que no tocó. El día
 *  que no corresponde a la frecuencia no viaja, y el servicio lo exige así. */
function reporteAlCable(r: Partial<ReporteParaGuardar>): Record<string, unknown> {
  return {
    ...(r.nombre === undefined ? {} : { name: r.nombre }),
    ...(r.rolId === undefined ? {} : { role_id: r.rolId }),
    ...(r.preguntas === undefined ? {} : { questions: r.preguntas }),
    ...(r.frecuencia === undefined ? {} : { frequency: FRECUENCIAS_AL_CABLE[r.frecuencia] }),
    ...(r.diaDeSemana === undefined ? {} : { weekday: r.diaDeSemana }),
    ...(r.diaDelMes === undefined ? {} : { month_day: r.diaDelMes }),
    ...(r.hora === undefined ? {} : { send_time: r.hora }),
    ...(r.usuarioIds === undefined ? {} : { user_ids: r.usuarioIds }),
    ...(r.correos === undefined ? {} : { emails: r.correos }),
  }
}
