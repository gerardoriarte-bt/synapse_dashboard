/** El mes del dato del lienzo · 2026-12-01
 *
 *  **El editor no dejaba elegir de qué mes es el dato.** El 1 de diciembre el
 *  mes en curso no tenía filas y no se podía componer mirando noviembre: lo
 *  reportó el humano ese día. El #170 hace que abra en el último mes con
 *  cifra; esto deja ir a cualquier otro.
 *
 *  **B2 no lo dibuja; B5 sí** — «Selector de período» en su navbar: caja de 32,
 *  el mes en mono y un chevron. Se toma esa anatomía, y la divergencia está en
 *  `docs/PROPUESTA-2026-12-01-periodo-en-el-editor.md`.
 *
 *  **Los meses se ofrecen, no se adivinan**: del en curso del CLIENTE hacia
 *  atrás, nunca uno futuro, igual que «Cargar meses». Que un mes tenga cifra no
 *  se sabe antes de pedirlo —el cable no lo dice, ver `ConsoleContainer`—, y
 *  no hace falta: cada panel dice el suyo.
 *
 *  **`select` nativo, por las mismas razones que `PeriodPicker`**: teclado y
 *  accesibilidad vienen puestos.
 */
import { Label } from '../../render/primitives/Label'
import type { Formatter } from '../../render/format'

type Props = {
  /** `YYYY-MM`, del más nuevo al más viejo. */
  meses: readonly string[]
  /** El mes que el lienzo está mostrando. */
  activo: string
  /** El mes en curso del cliente: se marca, porque sus cifras son parciales. */
  enCurso: string
  format: Formatter
  onElegir: (mes: string) => void
}

export function PeriodoDelLienzo({ meses, activo, enCurso, format, onElegir }: Props) {
  // **El mes que se muestra siempre está en la lista**: la caída puede llegar
  // más atrás que lo ofrecido, y un `select` sin su valor dice otro mes.
  const opciones = meses.includes(activo) ? meses : [...meses, activo]
  return (
    <label className="flex items-center gap-2">
      <Label>Período</Label>
      <select
        value={activo}
        onChange={(e) => onElegir(e.target.value)}
        aria-label="Período del dato"
        className={
          'h-8 font-mono text-label leading-rotulo tracking-rotulo uppercase text-ink ' +
          'bg-transparent border border-w3 rounded-lg px-3 cursor-pointer hover:border-w4'
        }
      >
        {opciones.map((m) => (
          <option key={m} value={m}>
            {m === enCurso ? `${format.periodName(m)} · en curso` : format.periodName(m)}
          </option>
        ))}
      </select>
    </label>
  )
}
