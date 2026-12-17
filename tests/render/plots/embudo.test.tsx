// @vitest-environment jsdom

/** El embudo · `funnel` · F7.3 · §PEN:Plot/EMBUDO · 2026-12-16
 *
 *  **El fixture es el frame**: `Plot/EMBUDO · Embudo de conversión`, 600 × 226,
 *  con sus cinco cifras —100 %, 44,6 %, 8,2 %, 3,1 % y 1,31 %— llevadas a
 *  volúmenes. Las caídas que el frame escribe (55, 82, 62 y 58) tienen que salir
 *  de esos volúmenes, no copiarse.
 *
 *  **Los enlaces NO suman lo que dicen las etapas, a propósito.** La `v` de cada
 *  etapa es del backend y el embudo no la recalcula. Si los enlaces cerraran con
 *  las etapas, un embudo que sumara enlaces pasaría igual.
 */
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GraphBody } from '@/render/bodies/GraphBody'
import { funnelLayout, isChain, LAST_TAPER, trapezoid } from '@/render/plots/core/funnelLayout'
import { createFormat } from '@/render/format'
import type { Value } from '@/api/types'

const format = createFormat('es-MX')
type Flujo = Extract<Value, { forma: 'flujo' }>

const ETAPAS = [
  { id: 'visitas', etiqueta: 'Visitas', v: 1_000_000 },
  { id: 'producto', etiqueta: 'Producto visto', v: 446_000 },
  { id: 'carrito', etiqueta: 'Agregado al carrito', v: 82_000 },
  { id: 'checkout', etiqueta: 'Checkout iniciado', v: 31_000 },
  { id: 'orden', etiqueta: 'Orden', v: 13_100 },
]

/** Enlaces en cadena, con valores que NO son los de la etapa de llegada. */
const FRAME: Flujo = {
  forma: 'flujo',
  etapas: ETAPAS,
  enlaces: [
    { desde: 'visitas', hacia: 'producto', v: 1 },
    { desde: 'producto', hacia: 'carrito', v: 1 },
    { desde: 'carrito', hacia: 'checkout', v: 1 },
    { desde: 'checkout', hacia: 'orden', v: 1 },
  ],
}

const FRAME_BOX = { w: 600, h: 226 }

describe('la geometría reproduce el frame', () => {
  const plan = funnelLayout(ETAPAS, FRAME_BOX)

  it('centra en 290 y el ancho máximo va de 100 a 480', () => {
    expect(plan.cx).toBeCloseTo(290, 6)
    expect(plan.maxW).toBeCloseTo(380, 6)
    expect(plan.figureX).toBeCloseTo(494, 6)
  })

  it('cinco bandas de 36 con 6 entre ellas, desde y 10', () => {
    expect(plan.stages.map((s) => s.y)).toEqual([10, 52, 94, 136, 178].map((y) => expect.closeTo(y, 6)))
    for (const s of plan.stages) expect(s.h).toBeCloseTo(36, 6)
  })

  it('el ancho es proporcional a la PRIMERA etapa, y el borde de abajo es el de arriba de la siguiente', () => {
    // El frame: 380 · 169,4 · 31,2 · 11,8 · 5. Las cifras del dibujo están
    // redondeadas a 0,1; las de acá salen de los volúmenes.
    expect(plan.stages.map((s) => s.topW)).toEqual([380, 169.48, 31.16, 11.78, 4.978].map((v) => expect.closeTo(v, 2)))
    plan.stages.slice(0, -1).forEach((s, i) => {
      expect(s.bottomW).toBeCloseTo(plan.stages[i + 1]!.topW, 9)
    })
  })

  it('la última se angosta 0,68, como el frame', () => {
    const last = plan.stages[plan.stages.length - 1]!
    expect(last.bottomW).toBeCloseTo(last.topW * LAST_TAPER, 9)
  })

  it('el trapecio se escribe como los del frame', () => {
    // `p1` del frame: `M100 10l380 0-105.3 36-169.4 0z`.
    expect(trapezoid(plan.cx, plan.stages[0]!)).toBe('M100 10l380 0-105.26 36-169.48 0z')
  })

  it('el rótulo termina en 86, o donde termina el texto si es más largo', () => {
    // Del frame: 86 · 105,8 · 132,9 · 125,6 · 86.
    const x = plan.stages.map((s) => s.labelX)
    expect(x[0]).toBeCloseTo(86, 6)
    expect(x[1]).toBeCloseTo(100.8, 6)
    expect(x[2]).toBeCloseTo(136.8, 6)
    expect(x[4]).toBeCloseTo(86, 6)
  })

  it('en un panel angosto el rótulo no pisa su etapa: se recorta', () => {
    const narrow = funnelLayout(ETAPAS, { w: 240, h: 226 })
    const first = narrow.stages[0]!
    expect(first.labelX).toBeLessThanOrEqual(narrow.cx - first.topW / 2 - 14 + 1e-9)
    const carrito = narrow.stages[2]!
    expect(carrito.labelX).toBeLessThanOrEqual(narrow.cx - carrito.topW / 2 - 14 + 1e-9)
  })
})

const monta = (value: Flujo, grafico?: string) =>
  render(
    <GraphBody
      value={value}
      params={{}}
      span={{ colStart: 1, colSpan: 12, rowSpan: 7 }}
      family="demanda"
      metric="Embudo Brand"
      format={format}
      {...(grafico === undefined ? {} : { grafico: grafico as 'funnel' })}
    />,
  )

describe('`GraphBody` monta el embudo cuando se lo piden', () => {
  it('`funnel` monta el embudo, y así lo dice su nombre accesible', () => {
    monta(FRAME, 'funnel')
    expect(screen.getByRole('img', { name: /^embudo de 5 etapas · entran 1M · llegan 13.1K$/ })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /^flujo de/ })).toBeNull()
  })

  it('sin `grafico` sigue siendo el sankey: el embudo no es el de por defecto', () => {
    monta(FRAME)
    expect(screen.getByRole('img', { name: /^flujo de 5 etapas/ })).toBeInTheDocument()
  })

  it('escribe la fracción de la primera con los decimales del frame', () => {
    monta(FRAME, 'funnel')
    for (const t of ['100%', '44.6%', '8.2%', '3.1%', '1.31%']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
  })

  it('cada paso declara su caída contra el ANTERIOR, y salen las del frame', () => {
    monta(FRAME, 'funnel')
    for (const t of ['CAE 55%', 'CAE 82%', 'CAE 62%', 'CAE 58%']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    // La primera no tiene contra qué caer.
    expect(screen.getAllByText(/^CAE /)).toHaveLength(4)
  })

  it('la cifra absoluta va en el título de cada etapa', () => {
    const { container } = monta(FRAME, 'funnel')
    const titles = Array.from(container.querySelectorAll("path > title")).map((t) => t.textContent)
    expect(titles).toEqual(['Visitas · 1M', 'Producto visto · 446K', 'Agregado al carrito · 82K', 'Checkout iniciado · 31K', 'Orden · 13.1K'])
  })

  it('una etapa mayor que la anterior dice SUBE, no una caída negativa', () => {
    const sube: Flujo = {
      ...FRAME,
      etapas: [
        { id: 'a', etiqueta: 'A', v: 100 },
        { id: 'b', etiqueta: 'B', v: 50 },
        { id: 'c', etiqueta: 'C', v: 60 },
      ],
      enlaces: [
        { desde: 'a', hacia: 'b', v: 50 },
        { desde: 'b', hacia: 'c', v: 60 },
      ],
    }
    monta(sube, 'funnel')
    expect(screen.getByText('CAE 50%')).toBeInTheDocument()
    expect(screen.getByText('SUBE 20%')).toBeInTheDocument()
  })
})

describe('lo que un embudo no puede dibujar se DECLARA', () => {
  it('un flujo con ramas no es una cadena', () => {
    const ramas: Flujo = {
      ...FRAME,
      enlaces: [...FRAME.enlaces, { desde: 'visitas', hacia: 'orden', v: 1 }],
    }
    expect(isChain(ramas.etapas, ramas.enlaces)).toBe(false)
    monta(ramas, 'funnel')
    expect(screen.getByText(/no forman una sola cadena/)).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /^embudo de/ })).toBeNull()
  })

  it('enlaces en otro orden que el de las etapas tampoco', () => {
    const salto: Flujo = {
      ...FRAME,
      enlaces: [
        { desde: 'visitas', hacia: 'carrito', v: 1 },
        { desde: 'carrito', hacia: 'producto', v: 1 },
        { desde: 'producto', hacia: 'checkout', v: 1 },
        { desde: 'checkout', hacia: 'orden', v: 1 },
      ],
    }
    expect(isChain(salto.etapas, salto.enlaces)).toBe(false)
  })

  it('la cadena del frame sí lo es', () => {
    expect(isChain(FRAME.etapas, FRAME.enlaces)).toBe(true)
  })

  it('una primera etapa en cero no tiene contra qué medir', () => {
    monta({ ...FRAME, etapas: [{ ...ETAPAS[0]!, v: 0 }, ...ETAPAS.slice(1)] }, 'funnel')
    expect(screen.getByText(/vale cero/)).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /^embudo de/ })).toBeNull()
  })
})
