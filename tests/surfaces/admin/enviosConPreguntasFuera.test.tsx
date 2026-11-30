// @vitest-environment jsdom

/** Los envíos dicen qué quedó fuera del correo · F6.12 · §PEN:A7 · 2026-11-30
 *
 *  Desde `ccef94f` quien recibe ve sólo las preguntas con respuesta (P6.12), y
 *  lo que quedó fuera se le informa al admin: por correo y en este historial
 *  (P6.14). Tres formas de verse bien y estar mal, una por `it`:
 *
 *  1. **Un envío que no salió rotulado «Falló».** No falló nada: ninguna
 *     pregunta tenía respuesta y el correo, a propósito, no se mandó (P6.13).
 *  2. **Un envío con preguntas fuera rotulado «Con fallas».** `partial` dice
 *     ahora dos cosas, y sin fallas lo único que pasó es que faltaron preguntas.
 *  3. **Las preguntas fuera sin su motivo.** «Fuera» sin el porqué no le dice al
 *     admin qué arreglar.
 */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ReportRuns } from '@/surfaces/admin/ReportRuns'
import { createFormat } from '@/render/format'
import type { CorridaDeReporte, Reporte } from '@/api/admin'

/** **Con el huso del CLIENTE puesto**, como lo arma `Reportes`: sin esto la
 *  hora sale en el huso de la máquina, y la prueba pasaría acá y no en la CI. */
const delNavegador = createFormat('es-CO')
const format = {
  ...delNavegador,
  calendar: (iso: string) => delNavegador.calendar(iso, 'America/Bogota'),
  clock: (iso: string) => delNavegador.clock(iso, 'America/Bogota'),
}
const reporte = { estado: 'activo' } as Reporte

const corrida = (over: Partial<CorridaDeReporte>): CorridaDeReporte => ({
  id: 'c-1',
  tipo: 'envio',
  estado: 'ok',
  respuestas: [],
  fuera: [],
  enviadoA: [],
  actorId: null,
  error: '',
  creadaEn: '2026-12-01T13:00:00Z',
  ...over,
})

const SALTADO = corrida({
  id: 'c-saltado',
  estado: 'saltado',
  error: 'sin preguntas entregables',
  fuera: [
    { pregunta: '¿Qué hacemos el mes que viene?', motivo: 'sin-dato', fuente: null, cargadaEn: null },
    { pregunta: '¿Cuánto invertimos?', motivo: 'vencida', fuente: 'GLD_PAID_MEDIA', cargadaEn: '2026-11-01T11:10:00Z' },
  ],
})

const CON_FUERA = corrida({
  id: 'c-parcial',
  estado: 'parcial',
  enviadoA: ['laura@terpel.co', 'andres@terpel.co'],
  respuestas: [{ pregunta: '¿Cuánto vendimos?', respuesta: 'COP 1.200 M', error: null, fuentes: [] }],
  fuera: [{ pregunta: '¿Y las visitas?', motivo: 'error', fuente: null, cargadaEn: null }],
  creadaEn: '2026-11-01T13:00:00Z',
})

const fila = (texto: string) => screen.getByText(texto).closest('tr') as HTMLElement

describe('el resultado de cada envío', () => {
  it('uno que no salió dice «No se envió», no «Falló»', () => {
    render(<ReportRuns reporte={reporte} corridas={[SALTADO]} format={format} cargando={false} />)

    expect(within(fila('No se envió')).queryByText('Falló')).toBeNull()
    // Y no cuenta destinatarios: no le llegó a nadie.
    expect(within(fila('No se envió')).getByText('—')).toBeInTheDocument()
    // Ni muestra el texto interno del servicio como si fuera una falla.
    expect(screen.queryByText('sin preguntas entregables')).toBeNull()
  })

  it('uno enviado sin todas las preguntas lo dice, sin «Con fallas»', () => {
    render(<ReportRuns reporte={reporte} corridas={[CON_FUERA]} format={format} cargando={false} />)

    expect(screen.getByText('Enviado · 1 pregunta fuera')).toBeInTheDocument()
    expect(screen.queryByText('Con fallas')).toBeNull()
  })

  it('con una falla real, sigue siendo «Con fallas» · un rebote no se esconde', () => {
    const conRebote = corrida({ ...CON_FUERA, error: 'andres@terpel.co: rebotó' })
    render(<ReportRuns reporte={reporte} corridas={[conRebote]} format={format} cargando={false} />)

    expect(screen.getByText('Con fallas')).toBeInTheDocument()
  })
})

describe('el detalle de un envío', () => {
  it('cada pregunta fuera dice por qué, con la fuente vencida y su última carga', () => {
    render(<ReportRuns reporte={reporte} corridas={[SALTADO]} format={format} cargando={false} />)

    expect(screen.getByText('No salió · ninguna pregunta tenía respuesta')).toBeInTheDocument()
    const lista = screen.getByRole('list', { name: 'Preguntas fuera del correo' })
    expect(within(lista).getByText('¿Qué hacemos el mes que viene?')).toBeInTheDocument()
    expect(within(lista).getByText('Sin dato')).toBeInTheDocument()
    // 11:10 UTC son las 06:10 en Bogotá: la hora es la del cliente.
    expect(within(lista).getByText(/^Fuente vencida · GLD_PAID_MEDIA · última carga el .* 06:10$/)).toBeInTheDocument()
    expect(screen.getByText('Se le avisó por correo a quien creó el reporte.')).toBeInTheDocument()
  })

  it('un envío con preguntas fuera muestra las dos cosas: lo que salió y lo que no', async () => {
    render(<ReportRuns reporte={reporte} corridas={[SALTADO, CON_FUERA]} format={format} cargando={false} />)
    await userEvent.click(within(fila('Enviado · 1 pregunta fuera')).getByRole('button'))

    expect(screen.getByText('Quedaron fuera del correo')).toBeInTheDocument()
    expect(screen.getByText('Error al responder')).toBeInTheDocument()
    expect(screen.getByText('Qué se mandó · las respuestas de ese día')).toBeInTheDocument()
    expect(screen.getByText('COP 1.200 M')).toBeInTheDocument()
  })

  it('una prueba no promete un aviso que no se manda', () => {
    const prueba = corrida({ ...CON_FUERA, tipo: 'prueba' })
    render(<ReportRuns reporte={reporte} corridas={[prueba]} format={format} cargando={false} />)

    expect(screen.getByText('Quedaron fuera del correo')).toBeInTheDocument()
    expect(screen.queryByText(/Se le avisó/)).toBeNull()
  })
})
