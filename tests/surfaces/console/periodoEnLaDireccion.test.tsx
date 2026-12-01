// @vitest-environment jsdom

/** La consola abre el período de la dirección · F6.13 · 2026-11-30
 *
 *  El correo del reporte enlaza `/?period=2026-10` y la consola no lo leía: el
 *  período vivía sólo en el estado de `ConsoleContainer`, así que el enlace abría
 *  el mes en curso con cualquier período. Medido en
 *  `docs/AUDITORIA-2026-11-30-respuesta-ccef94f.md` §3.
 *
 *  **Se verifica el período PINTADO** —la cifra del mes y el selector—, no que
 *  el parámetro se lea: leerlo y no usarlo se ve igual desde adentro.
 *
 *  Y el caso que más fácil se rompe es el del período que el cliente no tiene:
 *  una elección cuenta como «alguien eligió» y apaga la caída al mes anterior,
 *  así que un `?period=` viejo dejaría el mes abierto vacío sin decir nada.
 */
import { MemoryRouter, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { ConsoleContainer } from '@/surfaces/console/ConsoleContainer'
import { API, context, kpiMetric, kpiPanel, ok, tab } from '../../mocks/handlers'
import { server } from '../../mocks/server'

const DOS_MESES = {
  ...context,
  periods: ['2026-10', '2026-09'],
  open_period: '2026-10',
  periods_detail: [
    { key: '2026-10', grain: 'month' as const, start: '2026-10-01', end: '2026-11-01' },
    { key: '2026-09', grain: 'month' as const, start: '2026-09-01', end: '2026-10-01' },
  ],
}

const gobierno = { base: '48 tiendas', layer: 'GOLD', source: 'Snowflake', freshness: '2026-10-01T00:00:00Z' }
/** **Una cifra distinta por mes**: con la misma en los dos, «abrió septiembre» y
 *  «abrió octubre» se leerían igual. */
const conCifra = (v: number) => ({ status: 'AVAILABLE', value: { shape: 'scalar', v }, governance: gobierno })
const BLOQUEADO = {
  status: 'BLOCKED',
  reason: 'No hay datos calculados para este período',
  unlocks_with: '',
  governance: gobierno,
}
const OCTUBRE = /1\.110\.000|1,110,000|1\.11M/
const SEPTIEMBRE = /4\.280\.000|4,280,000|4\.28M/

function servir(porPeriodo: Record<string, unknown>) {
  server.use(
    http.get(`${API}/config/me`, () => ok(DOS_MESES)),
    http.get(`${API}/config/catalog`, () => ok([kpiMetric])),
    http.get(`${API}/config/tabs/:tabId`, () => ok({ tab, panels: [kpiPanel] })),
    http.post(`${API}/config/panels:batch`, async ({ request }) => {
      const body = (await request.json()) as { period?: string }
      return ok({ [kpiPanel.id]: porPeriodo[body.period ?? ''] ?? BLOQUEADO })
    }),
  )
}

/** Lo que queda en la dirección, para ver que elegir a mano la limpia. */
function Direccion() {
  return <output data-testid="direccion">{useLocation().search}</output>
}

function montar(ruta: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[ruta]}>
        <ConsoleContainer />
        <Direccion />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('el período de la dirección', () => {
  it('abre el mes que dice el enlace, y no el abierto', async () => {
    servir({ '2026-10': conCifra(1110000), '2026-09': conCifra(4280000) })
    montar('/?period=2026-09')

    expect(await screen.findByText(SEPTIEMBRE)).toBeInTheDocument()
    expect(screen.queryByText(OCTUBRE)).toBeNull()
    expect(await screen.findByLabelText(/período/i)).toHaveValue('2026-09')
  })

  it('un período que el cliente no tiene se ignora: abre el de siempre, sin error', async () => {
    servir({ '2026-10': conCifra(1110000), '2026-09': conCifra(4280000) })
    montar('/?period=2031-01')

    expect(await screen.findByText(OCTUBRE)).toBeInTheDocument()
    expect(await screen.findByLabelText(/período/i)).toHaveValue('2026-10')
  })

  it('y no apaga la caída al mes anterior · el caso que más fácil se rompe', async () => {
    // Si un período inexistente contara como elección, el mes abierto vacío se
    // quedaría en pantalla, bloqueado, en vez de caer a septiembre y decirlo.
    servir({ '2026-10': BLOQUEADO, '2026-09': conCifra(4280000) })
    montar('/?period=2031-01')

    expect(await screen.findByText(SEPTIEMBRE)).toBeInTheDocument()
    expect(screen.getByText(/octubre 2026 todavía no tiene datos calculados/i)).toBeInTheDocument()
  })

  it('elegir otro mes a mano saca el período de la dirección', async () => {
    // Sin esto, al recargar volvería el mes del enlace y no el que se miraba.
    servir({ '2026-10': conCifra(1110000), '2026-09': conCifra(4280000) })
    montar('/?period=2026-09')
    await screen.findByText(SEPTIEMBRE)
    expect(screen.getByTestId('direccion')).toHaveTextContent('period=2026-09')

    await userEvent.selectOptions(screen.getByLabelText(/período/i), '2026-10')

    expect(await screen.findByText(OCTUBRE)).toBeInTheDocument()
    await waitFor(() => expect(screen.getByTestId('direccion')).not.toHaveTextContent('period='))
  })
})
