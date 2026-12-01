/** La regla de la caída al mes anterior · compartida por la consola y el
 *  editor desde el 2026-12-01. Las pantallas la prueban con su cableado; acá
 *  va lo que una pantalla no llega a ejercitar: el cambio de año y lo que no es
 *  un mes. */
import { describe, expect, it } from 'vitest'
import { mesAnterior, sinDatoCalculado } from '@/surfaces/mesSinDato'

describe('mesAnterior', () => {
  it('dentro del año', () => {
    expect(mesAnterior('2026-12')).toBe('2026-11')
    expect(mesAnterior('2026-10')).toBe('2026-09')
  })
  it('enero cae a diciembre del año anterior', () => {
    expect(mesAnterior('2027-01')).toBe('2026-12')
  })
  it('lo que no es un mes no tiene anterior · no se adivina', () => {
    expect(mesAnterior('')).toBeNull()
    expect(mesAnterior('2026-W48')).toBeNull()
    expect(mesAnterior('2026-13')).toBeNull()
  })
})

describe('sinDatoCalculado', () => {
  it('un lote vacío no dice nada', () => {
    expect(sinDatoCalculado([])).toBe(false)
  })
  it('DEGRADADO lleva cifra', () => {
    expect(sinDatoCalculado([{ estado: 'DEGRADADO' } as never])).toBe(false)
  })
})
