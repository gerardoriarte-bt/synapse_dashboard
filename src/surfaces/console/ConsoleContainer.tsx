/** Los datos de la consola, fuera del componente que pinta · F1.6
 *
 *  §4 separa contenedor de presentacional, y no por gusto: `Console` sin hooks
 *  se puede montar con datos fijos en el builder y en la vista previa por rol
 *  sin tocar la red. Acá viven `useQuery`, el estado de UI y la decisión de qué
 *  se muestra mientras el contexto vuela — que es F1.26: **ningún componente de
 *  `render/` lee `isLoading` ni `isError`**.
 */
import { useEffect, useMemo, useState } from 'react'
import {
  useBlocks,
  useDrillSupport,
  usePlots,
  useCatalog,
  useMe,
  usePanelsBatch,
  useRetryPanel,
  useSaveTheme,
  useSelectDashboard,
  useTab,
  useChatAgents,
  useTenants,
} from '../../api/hooks'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { conParams, problemaDeGrafico } from '../resolverPanel'
import { blockTable } from '../../catalog/blocks'
import { plotTable } from '../../catalog/plots'
import type { PlotProblem } from '../../catalog/plots'
import { useTemaGuardado } from '../useTemaGuardado'
import { useNow } from '../useNow'
import { preloadBodies } from '../../render/bodies/registry'
import { createFormat, LOCALE_POR_DEFECTO } from '../../render/format'
import { currentTheme } from '../../tokens/theme'
import { markTabConfig } from '../../render/budget'
import { Console } from './Console'
import { marcarParcial } from './comparativoParcial'
import { ChatSheet } from './ChatSheet'
import { agentePorDefecto } from './agenteDeChat'
import { esAdmin } from '../../api/rol'
import { useClienteDeTrabajo } from '../useClienteDeTrabajo'
import { DrillSheet } from './DrillSheet'
import { useSaltoDeCliente } from './useSaltoDeCliente'
import { SurfaceMessage } from './SurfaceMessage'
import { BarraDeCliente } from '../BarraDeCliente'
import { avisoDeCaida, sinDatoCalculado } from '../mesSinDato'
import type { Metric, PanelType, Payload } from '../../api/types'

/** **El locale del tenant, y ya no un supuesto** · F1.13b, cerrado el 2026-09-26.
 *
 *  Acá había una constante `createFormat('es-MX')` con su supuesto declarado:
 *  «el contrato todavía no lo declara». Lo declara desde hoy y `/config/me` lo
 *  trae, así que el formateador se construye con el locale del tenant.
 *
 *  **Se cambió una línea, que es lo que el comentario viejo prometía.** El
 *  formateador ya bajaba por props hasta el último plot desde F1.13b, así que
 *  todo el trabajo de inyección estaba hecho y esto sólo cambia de dónde sale
 *  el argumento.
 *
 *  **El default vive en `render/format.ts`**, con el resto del formateo: lo
 *  usan la consola y admin, y ponerlo en una de las dos obligaba a la otra a
 *  importarla. */

export function ConsoleContainer() {
  const [tabId, setTabId] = useState<string | null>(null)
  /** **El período puede llegar en la dirección** · F6.13 · 2026-11-30. El
   *  correo del reporte enlaza `?period=2026-10`, y la consola lo ignoraba: el
   *  enlace abría el mes en curso con cualquier período. Cuenta como una
   *  elección de quien mira, que es lo que es: alguien pidió ese mes. */
  const [direccion, setDireccion] = useSearchParams()
  const [periodId, setPeriodId] = useState<string | null>(() => direccion.get('period'))
  /** Desde qué panel se preguntó · F3.3. **Un solo estado**, que es lo que hace
   *  estructuralmente imposible tener dos hojas abiertas — la red del contador
   *  de `ChatOverlay` es para quien monte una desde otro lado. */
  const [askingPanelId, setAskingPanelId] = useState<string | null>(null)
  /** **Un booleano y no un id**: el chat de pestaña es siempre el de la pestaña
   *  activa, y guardar su id abriría la puerta a preguntarle a una que ya no se
   *  está mirando. Cambiar de pestaña con la hoja abierta la cierra. */
  const [askingTab, setAskingTab] = useState(false)
  /** Desde qué panel se abrió el detalle · F3.9 · §PEN:C2.
   *
   *  **Un estado propio, y excluyente con el del chat.** No se apilan: el pie de
   *  la hoja de detalle ofrece «preguntar sobre esta cifra», que es exactamente el
   *  caso que dejaría dos hojas abiertas, y con dos el Escape cierra una sola y el
   *  usuario no sabe cuál. La exclusión se escribe en los dos manejadores, abajo. */
  const [drillingPanelId, setDrillingPanelId] = useState<string | null>(null)
  /** El «ahora» de la hoja de detalle · era `new Date()` en la prop, leído en
   *  cada render. Ver `surfaces/useNow.ts`. */
  const ahora = useNow()

  const context = useMe()
  /** **El agente del chat que eligió el admin** · 2026-10-06. Vive acá y no en
   *  la hoja porque la hoja se desmonta al cerrarla —y su `key` cambia con el
   *  panel—: elegir un agente para cada pregunta sería volver a elegirlo cada
   *  vez. `null` es «todavía no eligió», y ahí manda `agentePorDefecto`;
   *  `undefined` es «eligió que lo resuelva el servicio». */
  const [agenteElegido, setAgenteElegido] = useState<string | undefined | null>(null)
  const admin = esAdmin(context.data?.role)
  const navegar = useNavigate()
  /** **La barra del cliente activo** · 2026-10-20. Los clientes salen de
   *  `/admin/tenants`, así que sólo quien administra tiene a cuál cambiar; para
   *  el resto la barra nombra el cliente de su sesión, sin selector. */
  const tenants = useTenants(admin)
  const clientes = admin ? (tenants.data ?? []) : []
  const [clienteElegido, elegirCliente] = useClienteDeTrabajo(
    clientes,
    context.isPending ? undefined : (context.data?.tenant.id ?? null),
  )
  const agentesDeChat = useChatAgents(admin)
  /** Lo que la hoja necesita para pintar el selector, o nada. **Vacío para quien
   *  no es admin**, y entonces la hoja no lo pinta: ver la regla del CTA sin
   *  manejador. Mientras la lista carga tampoco, para no mostrar un selector
   *  con una sola opción que después cambia. */
  const selectorDeAgente =
    admin && agentesDeChat.data !== undefined && context.data !== undefined
      ? {
          agentes: agentesDeChat.data,
          agenteId:
            agenteElegido === null
              ? agentePorDefecto(agentesDeChat.data, context.data.tenant.id)
              : agenteElegido,
          onAgente: (id: string | undefined) => setAgenteElegido(id),
        }
      : {}
  const catalog = useCatalog()
  // La tabla de bloques trae `paramsDisponibles`: es la mitad del esquema de
  // params que sí declara el contrato · F1.29.
  const blocks = useBlocks()
  // **Arriba con los demás hooks, y no abajo donde se usa.** Puesto junto a su
  // lógica quedaba DESPUÉS de los retornos tempranos del contenedor —el estado
  // de carga, el dashboard sin componer— así que en unos renders se llamaba y en
  // otros no: React lo marcó como cambio en el orden de los hooks y el
  // contenedor entero dejó de montar. No lo vio el compilador; lo vio la primera
  // prueba que lo ejercitó.
  const plots = usePlots()
  const saveTheme = useSaveTheme()
  const selectDashboard = useSelectDashboard()

  /** **El formateador sale del locale del TENANT** · F1.13b.
   *
   *  `useMemo` y no una constante: el locale llega con `/config/me`, así que en
   *  el primer render no está. Y no se recrea en cada render porque `format`
   *  baja por props hasta el último plot — un objeto nuevo por render haría que
   *  cada memo de abajo se invalidara solo.
   *
   *  **Una cifra formateada con el locale de quien mira cambia según quién abre
   *  la consola**, y eso no es auditable. Por eso sale del tenant y no de
   *  `navigator.language`. */
  const format = useMemo(
    () => createFormat(context.data?.tenant.locale || LOCALE_POR_DEFECTO),
    [context.data?.tenant.locale],
  )

  // La pestaña y el período por defecto salen del backend, no de una constante.
  // Sin esto volvíamos a los `ua_mx` / `ceo` quemados que v2 arrastraba.
  const tabs = context.data?.tabs ?? []
  const activeTab = tabs.find((t) => t.id === tabId) ?? tabs[0]
  const periods = context.data?.periodos ?? []
  // **El mes abierto, para que el chat diga que su última cifra está
  // incompleta** · 2026-10-10. Es `open_period` renombrado por el adaptador: si
  // no llegó, ningún período lo es y no se marca nada.
  const mesEnCurso = periods.find((p) => p.enCurso === true)?.id
  /** **Sólo vale una elección que el cliente tiene.** Un `?period=` viejo o mal
   *  escrito no puede apagar la caída al mes anterior —que se desactiva cuando
   *  alguien eligió—: se trata como si no hubiera elección, y la consola abre
   *  como siempre, sin error. */
  const periodoElegido = periodId !== null && periods.some((p) => p.id === periodId) ? periodId : null
  /** Elegir a mano saca el período de la dirección: si no, al recargar volvería
   *  el mes del enlace y no el que se estaba mirando. */
  const quitarPeriodoDeLaDireccion = () => {
    if (!direccion.has('period')) return
    setDireccion(
      (antes) => {
        const despues = new URLSearchParams(antes)
        despues.delete('period')
        return despues
      },
      { replace: true },
    )
  }
  const elegirPeriodo = (id: string) => {
    setPeriodId(id)
    quitarPeriodoDeLaDireccion()
  }

  /** ── EL MES ABIERTO ARRANCA VACÍO, Y ASÍ LA CONSOLA NACÍA MUERTA ───────────
   *
   *  **Medido el 2026-10-01**, el día que la fecha cambió de mes: `/config/me`
   *  ofrece `2026-10` primero y lo declara `open_period`, y `dd_panel_data` tiene
   *  **cero filas** de ese período. El contenedor elegía `periods[0]`, así que
   *  los quince paneles salían `BLOQUEADO · No hay datos calculados para este
   *  período`. **Un cliente que abre el día 1 ve el dashboard entero apagado.**
   *
   *  ── POR QUÉ LO DECIDE EL FRONT, QUE ES LO QUE HAY QUE JUSTIFICAR ──────────
   *
   *  **El cable no dice si un período tiene dato.** `periods_detail` trae `key`,
   *  `grain`, `start` y `end`, y nada más — leído del servicio, no deducido. El
   *  único que lo sabe de verdad es el servicio, que tiene las filas, y pedirle
   *  la señal es lo correcto a futuro; está anotado como propuesta.
   *
   *  Mientras tanto **no se adivina: se mira**. Se pide el mes abierto, y si
   *  vuelve sin un solo panel con valor se muestra el anterior **y se dice que
   *  se hizo**. Eso no es calcular un dato que no llegó: es elegir cuál de los
   *  períodos que el servicio ofrece se abre primero, que siempre fue decisión
   *  de esta pantalla.
   *
   *  ── «VACÍO» ES ESTRICTO, Y ESO IMPORTA ───────────────────────────────────
   *
   *  **Ni un solo panel con valor.** `DISPONIBLE` y `DEGRADADO` llevan cifra; los
   *  otros tres no. Con el umbral estricto, apenas el mes nuevo materializa UN
   *  panel se deja de caer — que es exactamente lo pedido: mostrar el mes nuevo
   *  en cuanto se tenga, y el anterior mientras no.
   *
   *  ── Y SE LATCHEA, PORQUE SI NO OSCILA ────────────────────────────────────
   *
   *  Sin el `useState` esto es un lazo: el período activo decide el batch y el
   *  batch decidiría el período. Al caer a septiembre el batch trae dato, «vacío»
   *  se vuelve falso, y volvería a octubre — y otra vez. **El latch se escribe
   *  UNA vez**, mirando el batch del mes abierto, y no se vuelve a evaluar.
   *
   *  **Elegir un período a mano gana siempre**: `periodoElegido` se consulta antes, así
   *  que quien quiera ver octubre vacío lo ve, con sus paneles declarando por qué.
   *  La caída es sólo para el arranque. */
  const [caidoA, setCaidoA] = useState<string | null>(null)
  const abierto = periods[0]
  const activePeriod =
    periods.find((p) => p.id === periodoElegido) ??
    periods.find((p) => p.id === caidoA) ??
    abierto

  // ── EL LAYOUT ACTIVO SE PASA, Y SIN ESO EL MULTI-DASHBOARD NO ANDA ────────
  //
  // **Medido el 2026-09-29 contra `de881e1`**: publicando una pestaña en el
  // dashboard «Marca» y cambiando a él, `/config/me` devolvía la pestaña, la
  // consola pintaba su encabezado, y `GET /config/tabs/{ese mismo id}` contestaba
  // **404 «pestaña no encontrada»**. Pantalla con título y cero paneles.
  //
  // **No era del backend.** Su handler acepta `?layoutId=` y `?dashboardId=`, y
  // sin ninguno de los dos resuelve contra el layout del dashboard POR DEFECTO —
  // así que una pestaña que vive en otro dashboard no existe para esa consulta.
  // Acá se llamaba sin el parámetro desde siempre.
  //
  // **Andaba de casualidad**: mientras hubo un solo dashboard, el activo y el
  // de por defecto eran el mismo y la caída acertaba. Es el modo de falla que
  // este repositorio persigue — correcto por coincidencia, y el día que deja de
  // serlo no falla el código que está mal.
  //
  // `?? undefined` y no `?? ''`: el cliente omite el parámetro cuando es
  // `undefined`, y una cadena vacía viajaría como `?layoutId=` y daría 400.
  const layout = useTab(activeTab?.id ?? null, context.data?.layoutActivoId ?? undefined)
  const panels = layout.data?.panels ?? []

  const batch = usePanelsBatch(
    activeTab?.id ?? null,
    panels.map((p) => p.id),
    activePeriod?.id ?? '',
  )
  const retryPanel = useRetryPanel(activeTab?.id ?? null, activePeriod?.id ?? '')

  /** La caída al mes anterior · se decide UNA sola vez.
   *
   *  Las tres guardas que quedan, cada una con un caso que rompería algo:
   *
   *   · `periodoElegido !== null` — alguien eligió a mano y su elección manda.
   *   · ~~`caidoA !== null`~~ — desde el 2026-12-01 se sigue evaluando, pero
   *     sólo hacia atrás: ver abajo.
   *   · `siguiente === undefined` — en el último período no hay a dónde caer.
   *
   *  ── DOS GUARDAS MÁS SE ESCRIBIERON Y NO PODÍAN DISPARARSE · 2026-10-01 ────
   *
   *  **Las dos las encontró la mutación, no la lectura.** Borrarlas no rompía
   *  ninguna prueba, y al mirar por qué resultó que ninguna de las dos protegía
   *  nada:
   *
   *   · «sólo se juzga el mes abierto» — cuando `periodoElegido` y `caidoA` son los dos
   *     `null`, `activePeriod` **es** el abierto por construcción.
   *   · «una pestaña sin paneles no es un mes sin dato» — `usePanelsBatch` ya
   *     tiene `enabled: … && panelIds.length > 0`, así que sin paneles la
   *     consulta no corre y `isSuccess` nunca se pone en `true`.
   *
   *  **Una guarda que no puede fallar es peor que no tenerla**: su comentario
   *  afirma una protección que no existe, y el día que alguien cambie `enabled`
   *  creería que esto está cubierto. La protección real queda donde está —en el
   *  `enabled` del hook— y **la prueba del caso sigue escrita**, que es lo que
   *  la sostiene aunque el mecanismo se mude.
   *
   *  ── EN EL RENDER Y NO EN UN EFECTO · 2026-11-24 ─────────────────────────
   *
   *  Era un `useEffect` que llamaba a `setCaidoA`, y `oxlint` lo marcaba
   *  (`set-state-in-effect`): el mes abierto vacío se pintaba UNA vez y recién
   *  después el efecto lo cambiaba por el anterior. **No se puede derivar** —al
   *  caer, el batch pasa a ser el del mes anterior y ya no dice nada del
   *  abierto—, así que se queda como estado, ajustado durante el render: es la
   *  forma que React documenta para «guardar algo de un render anterior», y
   *  React vuelve a renderizar antes de pintar. **No hay lazo** por la misma
   *  guarda de siempre: con `caidoA` puesto no se vuelve a evaluar. Las pruebas
   *  de `mesNuevoSinDato.test.tsx` fijan el comportamiento, y pasan igual. */
  /*  ── Y RETROCEDE HASTA EL PRIMER MES CON CIFRA · 2026-12-01 ───────────────
   *
   *  Caía UNA vez, al segundo período, y con dos meses vacíos seguidos se
   *  quedaba en uno igual de vacío. **Decisión humana del 2026-12-01: puede
   *  retroceder todos los meses disponibles**, como el editor desde el #170.
   *  Recorre la lista que ofrece el servicio, en su orden.
   *
   *  **El latch sigue, con otra forma**: ya no es «se decide una vez» sino
   *  «sólo avanza hacia atrás». Cada paso mira el lote del mes que se está
   *  mostrando —el mes va en la clave del lote, así que `isSuccess` es de ése—
   *  y se detiene en el primero con cifra, en uno con falla o al final de la
   *  lista. No puede oscilar ni repetir: el siguiente siempre es otro mes. */
  //
  //  **Sólo entre períodos del mismo grano que el abierto**: la lista puede
  //  mezclar meses con semanas, y de un mes vacío se cae al mes anterior, no a
  //  la semana que esté al lado en la lista.
  const indiceActivo = activePeriod === undefined ? -1 : periods.indexOf(activePeriod)
  const siguiente =
    indiceActivo < 0 ? undefined : periods.slice(indiceActivo + 1).find((p) => p.grano === abierto?.grano)
  if (periodoElegido === null && batch.isSuccess && siguiente !== undefined) {
    // La regla —estricta, y un mes que falló no está vacío— es la misma del
    // editor, y vive en `mesSinDato.ts`.
    if (sinDatoCalculado(Object.values(batch.data ?? {}))) setCaidoA(siguiente.id)
  }

  /** Qué contarle a quien mira, cuando se cayó. Ausente si no se cayó: el aviso
   *  existe para explicar una sustitución, y sin sustitución sería ruido. */
  const avisoDePeriodo =
    caidoA !== null && periodoElegido === null && abierto !== undefined
      ? // **Con el nombre del mes, no con el id** · 2026-12-01. Decía «2026-12 …
        // se muestra 2026-10» con el selector diciendo «Octubre 2026» encima, y
        // el editor ya lo dice con el mes. `periodName` deja intacto lo que no
        // es un mes.
        avisoDeCaida(format.periodName(abierto.id), format.periodName(activePeriod?.id ?? ''))
      : undefined

  /** De qué paneles se puede abrir el detalle · F3.9.
   *
   *  **Una lectura por panel, y está declarada como ruido.** No hay ruta batch, y
   *  «un CTA sin manejador no se pinta» exige saberlo ANTES de dibujar el pie del
   *  panel. Son lecturas baratas —el servicio resuelve el rol, autoriza y consulta
   *  un mapa en memoria— y la caché las dedupe, pero el arreglo verdadero es que
   *  el catálogo llene el campo que ya declara: hoy llega vacío en las 21
   *  métricas. Ver `useDrillSupport`.
   *
   *  **Va arriba, con los demás hooks**, y no abajo donde se usa: puesto junto a
   *  su lógica quedaría después de los retornos tempranos del contenedor, así que
   *  en unos renders se llamaría y en otros no. Ya pasó con `usePlots`. */
  const panelIds = panels.map((p) => p.id)
  const canDrill = useDrillSupport(panelIds)

  // El catálogo resuelve `metricId` → métrica. Llega YA filtrado por rol: el
  // front no filtra nada · F1.27.
  const byId = new Map<string, Metric>((catalog.data?.metrics ?? []).map((m) => [m.id, m]))

  // **Lo que el adaptador NO pudo adaptar, con su razón** · F1.35. Una métrica
  // con una familia fuera del enumerado no se descarta en silencio: si pasara,
  // el color de su serie sería `var(--color-fam-vendors-1)` —un token que no
  // existe— y la serie se pintaría SIN COLOR sin que nada falle. Es el mismo
  // modo de silencio que una utilidad que nombra un token inexistente.
  const rejectedMetrics = new Map<string, string>(
    (catalog.data?.rejected ?? []).map((r) => [r.id, `${r.key} · ${r.razon}`]),
  )

  // El tema inicial llega en `/config/me` y lo aplica la superficie · F1.12. El
  // switcher visual no pasa por acá: escribe el atributo y ya.
  //
  // **El efecto se fue a `useTemaGuardado`** · 2026-10-02: era de esta
  // superficie y de ninguna otra, así que admin y el builder abrían en oscuro
  // aunque la persona hubiera elegido claro.
  useTemaGuardado(context.data?.user.preferencias?.tema)

  // Los chunks de los cuerpos viajan EN PARALELO con `panels:batch` · §8. Sin
  // esto `lazy` recién pide el chunk cuando ya llegó el dato, y el panel
  // parpadea en esqueleto por una descarga que se podía haber hecho mientras
  // tanto.
  //
  // La dependencia es la LISTA DE TIPOS serializada y no el arreglo de paneles:
  // `panels` sale de `layout.data?.panels ?? []` y estrena identidad en cada
  // render, así que con él en las dependencias el efecto corría siempre. Y
  // cambia con el layout, NO con el período — que es la garantía de §7.
  const types = panels.map((p) => p.tipo).join(',')
  useEffect(() => {
    preloadBodies(types === '' ? [] : (types.split(',') as PanelType[]))
  }, [types])

  // El reloj del presupuesto arranca cuando se sabe QUÉ paneles hay · F1.13j.
  useEffect(() => {
    if (types !== '') markTabConfig()
  }, [types])

  /* ── EL SALTO DE CLIENTE · 2026-10-20 · `d794a3e` ──────────────────────────
   *
   *  **Elegir otro cliente cambia el token**, y con él la consola entera. Sólo
   *  quien tiene alcance de plataforma —`scope.kind = multi_tenant`, que el
   *  servicio da únicamente al rol `superadmin`— puede saltar; para cualquier
   *  otro, un cliente elegido distinto del de la sesión sigue declarándose
   *  bloqueado, como antes.
   *
   *  **El salto lo dispara la diferencia, no el clic**: el cliente elegido es
   *  compartido con administración y builder, así que quien eligió otro allá y
   *  vuelve a la consola también tiene que llegar a ese cliente. Un solo camino
   *  para los dos casos —elegir acá o llegar con otro elegido—.
   *
   *  **Un salto que falló no se reintenta solo**, o la pantalla quedaría en un
   *  lazo de 403. Se declara, con su razón y la salida de vuelta. */
  const puedeSaltar = context.data?.alcance === 'plataforma'
  const deLaSesion = context.data?.tenant.id
  const { mutate: saltar, ...salto } = useSaltoDeCliente(() => {
    setTabId(null)
    setPeriodId(null)
    quitarPeriodoDeLaDireccion()
    setCaidoA(null)
    setAskingPanelId(null)
    setAskingTab(false)
    setDrillingPanelId(null)
    setAgenteElegido(null)
  })
  const saltoA =
    puedeSaltar && clienteElegido !== null && deLaSesion !== undefined && clienteElegido !== deLaSesion
      ? clienteElegido
      : null
  const falloElSalto = salto.isError && salto.variables === saltoA
  useEffect(() => {
    if (saltoA === null || salto.isPending || falloElSalto) return
    saltar(saltoA)
  }, [saltoA, salto.isPending, falloElSalto, saltar])

  /* ── F1.26 · la carga y el error viven ACÁ, no en los cuerpos ───────────── */

  if (saltoA !== null && !falloElSalto) {
    const destino = clientes.find((c) => c.id === saltoA)?.nombre ?? 'otro cliente'
    return <SurfaceMessage title={`Abriendo la consola de ${destino}`} detail="Cambiando la sesión de cliente" />
  }

  if (context.isLoading || catalog.isLoading) {
    return <SurfaceMessage title="Cargando la consola" detail="Contexto y catálogo" />
  }

  if (context.isError || context.data === undefined) {
    return (
      <SurfaceMessage
        title="No se pudo cargar tu contexto"
        detail={context.error?.message ?? 'Sin detalle del servidor'}
        onRetry={() => void context.refetch()}
      />
    )
  }

  if (catalog.isError) {
    // Sin catálogo no se puede resolver ni una métrica: la pantalla no tiene
    // nada que dibujar, y dibujar shells vacíos sería peor que decirlo.
    return (
      <SurfaceMessage
        title="No se pudo cargar el catálogo"
        detail={catalog.error?.message ?? 'Sin detalle del servidor'}
        onRetry={() => void catalog.refetch()}
      />
    )
  }

  /* ── UN DASHBOARD SIN COMPONER · F5.1 ────────────────────────────────────
   *
   * **Existe y no está compuesto, que no es un error.** `POST
   * /admin/tenants/{id}/dashboards` crea uno sin layout, y ése es su estado
   * normal hasta que alguien lo componga en el builder. Medido el 2026-09-26
   * creando «Marca»: `/config/me` devuelve `active_layout_id: null` y
   * `tabs: null`.
   *
   * **Antes de esto la consola decía «No se pudo cargar tu contexto · sin
   * detalle del servidor»**, porque el adaptador tiraba con `tabs: null`. Dos
   * cosas mal en una: se caía, y le atribuía al servicio un fallo nuestro.
   *
   * **Y NO es lo mismo que cero pestañas**, que es un rol al que no le
   * asignaron ninguna. Los dos muestran un dashboard vacío y la salida es
   * distinta: componer uno, pedir acceso el otro. Por eso se mira
   * `layoutActivoId` y no `tabs.length`. */
  if (context.data.layoutActivoId === null) {
    const activo = context.data.dashboards.find((d) => d.id === context.data?.dashboardActivoId)
    // **La salida es el default del tenant**, no «el anterior»: no guardamos
    // cuál era, y el default es el que con más probabilidad está compuesto.
    // Si el activo YA es el default, no se ofrece: volver a donde ya se está
    // es un botón que no hace nada.
    const porDefecto = context.data.dashboards.find((d) => d.esDefault)
    /** **Un cliente sin ningún dashboard no tiene a dónde volver** · 2026-10-20.
     *  Pasa al saltar a un cliente recién dado de alta: `4ceb36c` le crea el rol
     *  y el salto anda, pero `/config/me` llega con `dashboards: []`. La salida
     *  es la barra, con su selector, y componerlo en el builder. */
    const sesion = { id: context.data.tenant.id, nombre: context.data.tenant.nombre, formaCorta: context.data.tenant.etiqueta }
    const componer =
      porDefecto === undefined && admin ? { rotulo: 'Componer un dashboard en el builder', onAccion: () => void navegar('/builder') } : undefined
    return (
      <SurfaceMessage
        barra={
          <BarraDeCliente
            activo={clientes.find((c) => c.id === sesion.id) ?? sesion}
            clientes={clientes}
            onElegir={elegirCliente}
          />
        }
        title={
          activo === undefined
            ? 'Este cliente todavía no tiene un dashboard'
            : `«${activo.nombre}» todavía no se compuso`
        }
        detail="Un dashboard sin layout publicado no tiene pestañas que mostrar · se compone en el builder"
        {...(porDefecto === undefined || porDefecto.id === context.data.dashboardActivoId
          ? componer === undefined
            ? {}
            : { accion: componer }
          : {
              accion: {
                rotulo: `Volver a ${porDefecto.nombre}`,
                onAccion: () => {
                  setTabId(null)
                  selectDashboard.mutate({
                    theme: context.data?.user.preferencias?.tema ?? currentTheme(),
                    dashboardId: porDefecto.id,
                  })
                },
              },
            })}
      />
    )
  }

  // Un fallo del batch NO baja acá: los shells siguen visibles y cada panel
  // muestra su estado de error · F1.26. Por eso el payload cae a CARGANDO y no
  // a una pantalla de error.
  //
  // **Y en el mes abierto los comparativos se marcan parciales** · F5.22: el
  // servicio los calcula contra el período anterior completo. Ver
  // `comparativoParcial.ts`.
  const enMesAbierto = mesEnCurso !== undefined && activePeriod?.id === mesEnCurso
  const payloadOf = (panelId: string): Payload => {
    const p = batch.data?.[panelId]
    if (p !== undefined) return marcarParcial(p, enMesAbierto)
    return batch.isError
      ? { estado: 'ERROR', mensaje: batch.error?.message ?? 'No se pudieron traer los datos' }
      : { estado: 'CARGANDO' }
  }

  /* ── F1.29 · los params se validan ACÁ, en el adaptador de api/ ─────────── */

  /* ── F1.29 y F1.31 · params y repertorio · `resolverPanel.ts` ────────────
   *
   *  **La regla vive en `surfaces/resolverPanel.ts` desde el 2026-10-07**, que
   *  la comparte con el builder: el lienzo, la vista previa y el selector de
   *  gráfico dibujan con dato desde ese día, y cuatro copias de la misma regla
   *  se separan. Acá sólo se le pasa lo que el contenedor tiene. */
  const repertorio = plotTable(plots.data ?? [])
  const panelDe = (panelId: string) => panels.find((p) => p.id === panelId)

  const paramsOf = (panelId: string) => {
    const panel = panelDe(panelId)
    if (panel === undefined) return { params: {} }
    return { params: conParams(panel, payloadOf(panelId), blocks.data?.blocks).params }
  }

  const plotProblemOf = (panelId: string): PlotProblem | undefined => {
    const panel = panelDe(panelId)
    return panel === undefined ? undefined : problemaDeGrafico(repertorio, panel, payloadOf(panelId))
  }

  const payloadWithParams = (panelId: string): Payload => {
    const panel = panelDe(panelId)
    return panel === undefined ? payloadOf(panelId) : conParams(panel, payloadOf(panelId), blocks.data?.blocks).payload
  }

  /* ── F3.3 · «Preguntar» ──────────────────────────────────────────────────
   *
   *  **La hoja se monta sólo cuando hay panel**, y con él se resuelve su métrica
   *  para titularla. Si el panel dejó de existir —cambió la pestaña con la hoja
   *  abierta— no se monta: titular «Preguntar» sobre un panel que ya no está en
   *  pantalla es peor que cerrarla.
   *
   *  **El período sale del mismo lugar que el batch**, así que la pregunta habla
   *  del mismo período que la cifra que se está mirando. Si salieran de dos
   *  lados, alguien preguntaría por septiembre mirando agosto. */
  const askingPanel = panels.find((p) => p.id === askingPanelId)
  const askingMetric = askingPanel === undefined ? undefined : byId.get(askingPanel.metricId)

  /* ── F3.9 · «Ver detalle» · §PEN:C2 ───────────────────────────────────────
   *
   *  Mismo idioma que el chat: la hoja se monta sólo cuando hay panel Y su
   *  métrica resuelve. Si el panel dejó de existir —cambió la pestaña con la hoja
   *  abierta— no se monta: titular un detalle sobre un panel que ya no está en
   *  pantalla es peor que cerrarla.
   *
   *  **El payload entra por props**, y es lo que deja que el encabezado declare la
   *  BASE y la procedencia: la respuesta de la desagregación trae nueve campos y
   *  **ninguno es de procedencia**. Se pasa `payloadWithParams`, el mismo que ve la
   *  grilla, para que la cifra de la hoja y la del panel no puedan decir distinto. */
  const drillingPanel = panels.find((p) => p.id === drillingPanelId)
  const drillingMetric = drillingPanel === undefined ? undefined : byId.get(drillingPanel.metricId)

  return (
    <>
    <Console
      context={context.data}
      clientes={clientes}
      clienteActivo={clienteElegido ?? context.data.tenant.id}
      onElegirCliente={elegirCliente}
      {...(falloElSalto ? { motivoDelBloqueo: salto.error?.message ?? 'El servicio no dijo por qué.' } : {})}
      // Sin `?cliente=` a mano: el cliente ya es el elegido, y el proveedor lo
      // pone en la URL al entrar a administración. Escribirlo acá sería un
      // segundo lugar donde vive esa regla.
      onAbrirEnAdministracion={() => void navegar('/admin')}
      activeTab={activeTab}
      activePeriodId={activePeriod?.id}
      panels={panels}
      metricsById={byId}
      payloadOf={payloadWithParams}
      paramsOf={(id) => paramsOf(id).params}
      plotProblemOf={plotProblemOf}
      rejectedMetrics={rejectedMetrics}
      format={format}
      onSelectTab={setTabId}
      onSelectPeriod={elegirPeriodo}
      onChangeTheme={(theme) => saveTheme.mutate(theme)}
      onSelectDashboard={(dashboardId) => {
        // **Reiniciar la pestaña es el segundo bullet del criterio**, y su
        // razón: «la pestaña de un layout no existe en el otro». Sin esto,
        // `tabId` seguiría apuntando a una pestaña del dashboard anterior y
        // `/config/tabs/{tabId}` devolvería 404 — o peor, la pestaña de otro
        // dashboard si los ids colisionaran.
        //
        // Se limpia ANTES de la mutación: el `onSuccess` invalida `me` y la
        // pestaña por defecto sale de la respuesta nueva, que es la única que
        // sabe cuáles existen.
        setTabId(null)
        selectDashboard.mutate({
          // El tema viaja obligado —el cuerpo lo declara `required`— y sale del
          // que el usuario tiene, no de uno fijo: escribir uno acá lo pisaría.
          theme: context.data?.user.preferencias?.tema ?? currentTheme(),
          dashboardId,
        })
      }}
      onRetryPanel={(panelId) => retryPanel.mutate(panelId)}
      onRetryPanels={(panelIds) => retryPanel.mutate(panelIds)}
      onAskPanel={(panelId) => {
        // **Abrir el chat cierra el detalle**, y al revés también. Es la
        // exclusión que hace que no haya dos hojas abiertas, escrita en los
        // manejadores y no en la hoja: la hoja no sabe de la otra.
        setDrillingPanelId(null)
        setAskingPanelId(panelId)
      }}
      onDrillPanel={(panelId) => {
        setAskingPanelId(null)
        setAskingTab(false)
        setDrillingPanelId(panelId)
      }}
      canDrill={canDrill}
      {...(avisoDePeriodo === undefined ? {} : { avisoDePeriodo })}
      onAskTab={() => {
        setDrillingPanelId(null)
        setAskingTab(true)
      }}
    />

    {/* ── LA HOJA DE DETALLE · F3.9 · §PEN:C2 ───────────────────────────── */}
    {drillingPanel !== undefined && drillingMetric !== undefined && activePeriod !== undefined ? (
      <DrillSheet
        // **La `key` es el panel**, por la misma razón que en el chat: sin ella,
        // abrir el detalle de otro panel reutilizaría el mismo estado y la
        // dimensión elegida en el anterior quedaría debajo de un título nuevo —
        // y peor, podría no estar entre las que el panel nuevo declara.
        key={drillingPanel.id}
        panelId={drillingPanel.id}
        metric={drillingMetric}
        payload={payloadWithParams(drillingPanel.id)}
        periodo={activePeriod.id}
        format={format}
        now={ahora}
        onClose={() => setDrillingPanelId(null)}
        // **Cierra ésta y abre el chat: no se apilan.** Y sin este manejador el
        // botón del pie no se pintaría — la regla del CTA muerto.
        onAsk={() => {
          setDrillingPanelId(null)
          setAskingPanelId(drillingPanel.id)
        }}
      />
    ) : null}

    {askingPanel !== undefined && askingMetric !== undefined && activePeriod !== undefined ? (
      <ChatSheet
        // **La `key` es el panel, y no es decorativa.** Sin ella, abrir el chat
        // de otro panel reutilizaría el mismo `useChat` y los turnos de la
        // conversación anterior quedarían debajo de un título nuevo.
        key={askingPanel.id}
        contexto={{ panelId: askingPanel.id, periodo: activePeriod.id }}
        periodo={activePeriod.id}
        titulo={askingMetric.nombre}
        // **El tipo del panel es lo que decide con qué cuerpo se dibuja la
        // cifra del agente** · F3.6. Sale del panel desde el que se preguntó,
        // no de una elección: ver `ChatFigure`.
        panelTipo={askingPanel.tipo}
        bloques={blockTable(blocks.data?.blocks ?? [])}
        format={format}
        {...(mesEnCurso === undefined ? {} : { mesEnCurso })}
        onClose={() => setAskingPanelId(null)}
        {...selectorDeAgente}
      />
    ) : null}

    {/* ── LA HOJA DE PESTAÑA · F3.15 ─────────────────────────────────────
        **Es la misma hoja**, con el otro contexto: el servicio exige
        exactamente uno de los dos y la unión lo garantiza.

        **La `key` lleva la pestaña** por la misma razón que la de panel lleva
        el panel: sin ella, cambiar de pestaña con la hoja abierta reusaría el
        mismo `useChat` y los turnos de la conversación anterior quedarían bajo
        un título nuevo.

        **Sin `panelTipo`**, que no es un olvido: no hay panel de origen, así
        que no hay cuerpo con que dibujar una cifra. `ChatFigure` lo dice. */}
    {askingTab && activeTab !== undefined && activePeriod !== undefined ? (
      <ChatSheet
        key={`tab:${activeTab.id}`}
        contexto={{ tabId: activeTab.id, periodo: activePeriod.id }}
        periodo={activePeriod.id}
        titulo={activeTab.nombre}
        bloques={blockTable(blocks.data?.blocks ?? [])}
        format={format}
        {...(mesEnCurso === undefined ? {} : { mesEnCurso })}
        sugerenciasDePestana={layout.data?.tab.chatSugerencias ?? []}
        onClose={() => setAskingTab(false)}
        {...selectorDeAgente}
      />
    ) : null}
    </>
  )
}
