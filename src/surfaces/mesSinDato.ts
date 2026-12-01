import type { Payload } from '../api/types'

/** ── CUÁNDO UN MES «TODAVÍA NO TIENE DATOS CALCULADOS» ─────────────────────
 *
 *  La consola y el editor abren en el mes en curso, y el día 1 ese mes no
 *  tiene filas: todo sale «No hay datos calculados». Los dos caen al mes
 *  anterior **con la misma regla**, y por eso vive acá y no en cada pantalla.
 *  El porqué entero está en `ConsoleContainer.tsx`, donde nació el 2026-10-01.
 *
 *  **Vacío es estricto**: ni un solo payload con cifra. `DISPONIBLE` y
 *  `DEGRADADO` la llevan; los otros no. Apenas el mes materializa UN panel se
 *  deja de caer.
 *
 *  **Un mes que FALLÓ no está vacío** · 2026-10-21, Keralty en QA: con todo en
 *  `ERROR` se caía a un mes que fallaba igual y se decía «todavía no tiene
 *  datos calculados», que es falso. Si algo falló, se muestra el mes con su
 *  falla.
 *
 *  **Un lote vacío no dice nada**: sin paneles no hay mes que juzgar. */
export function sinDatoCalculado(lote: readonly Payload[]): boolean {
  if (lote.length === 0) return false
  const conValor = lote.some((p) => p.estado === 'DISPONIBLE' || p.estado === 'DEGRADADO')
  const conFalla = lote.some((p) => p.estado === 'ERROR')
  return !conValor && !conFalla
}

/** El mes anterior a `YYYY-MM`. `null` si el texto no es un mes: no se
 *  adivina a qué caer. */
export function mesAnterior(periodo: string): string | null {
  const m = /^(\d{4})-(\d{2})$/.exec(periodo)
  if (m === null) return null
  const anio = Number(m[1])
  const mes = Number(m[2])
  if (mes < 1 || mes > 12) return null
  return mes === 1 ? `${anio - 1}-12` : `${anio}-${String(mes - 1).padStart(2, '0')}`
}

/** La frase de la caída, igual en las dos pantallas. */
export function avisoDeCaida(abierto: string, mostrado: string): string {
  return `${abierto} todavía no tiene datos calculados · se muestra ${mostrado}`
}

/** Los `cantidad` meses que terminan en `desde`, del más nuevo al más viejo.
 *  Es la lista que ofrece el selector de período del editor: los meses del
 *  cliente hasta el en curso, **nunca uno futuro**, igual que «Cargar meses». */
export function mesesHaciaAtras(desde: string, cantidad: number): string[] {
  const meses: string[] = []
  let m: string | null = desde
  while (m !== null && meses.length < cantidad) {
    meses.push(m)
    m = mesAnterior(m)
  }
  return meses
}
