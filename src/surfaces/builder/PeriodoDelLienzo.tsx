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
  /** **La caída, dicha al lado del mes** · redactada por el contenedor con la
   *  frase de la consola. Ausente si no hubo caída. */
  aviso?: string | undefined
}

/** ── BIEN VISIBLE · decisión humana del 2026-12-01 ────────────────────────
 *
 *  Aprobado dónde va —arriba del lienzo, y en la vista previa junto al rol—
 *  con una condición: «debe estar bien visible». La primera versión era un
 *  `select` de rótulo —mono de 10, a la derecha, entre la ayuda de los gestos y
 *  «Deshacer»— y en pantalla se leía como un dato más de la barra. **Todas las
 *  cifras del lienzo dependen de este mes**, así que va primero, a la
 *  izquierda, con el mes en el tamaño de un título, y con lo que hay que saber
 *  de él al lado: si está en curso o si el editor cayó a otro. */
export function PeriodoDelLienzo({ meses, activo, enCurso, format, onElegir, aviso }: Props) {
  // **El mes que se muestra siempre está en la lista**: la caída puede llegar
  // más atrás que lo ofrecido, y un `select` sin su valor dice otro mes.
  const opciones = meses.includes(activo) ? meses : [...meses, activo]
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <label className="flex items-center gap-3">
        <Label>Dato de</Label>
        <select
          value={activo}
          onChange={(e) => onElegir(e.target.value)}
          aria-label="Período del dato"
          className={
            'h-10 font-body text-titulo font-medium text-ink ' +
            'bg-panel border border-w4 rounded-lg pl-4 pr-3 cursor-pointer hover:border-w5'
          }
        >
          {opciones.map((m) => (
            <option key={m} value={m}>
              {m === enCurso ? `${format.periodName(m)} · en curso` : format.periodName(m)}
            </option>
          ))}
        </select>
      </label>
      {aviso !== undefined ? (
        <div role="status">
          <Label as="div">{aviso}</Label>
        </div>
      ) : (
        activo === enCurso && <Label as="div">Mes en curso · sus cifras todavía cambian</Label>
      )}
    </div>
  )
}
