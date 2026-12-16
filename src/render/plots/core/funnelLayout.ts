/** La geometría del embudo · `funnel` · F7.3 · §PEN:Plot/EMBUDO · 2026-12-16
 *
 *  Aritmética pura, como `flowLayout` y `squarify`: se prueba sin montar un SVG.
 *
 *  ── LO QUE EL DIBUJO DICE, MEDIDO ───────────────────────────────────────────
 *
 *  `Plot/EMBUDO · Embudo de conversión`, 600 × 226, cinco etapas:
 *
 *  - Cada etapa es un trapecio de **36 de alto**, con **6 entre etapas**, 10
 *    arriba y 12 abajo: `10 + 5·36 + 4·6 + 12 = 226`.
 *  - **El ancho es proporcional a la primera etapa**: el borde superior de `p1`
 *    mide 380 (100 %) y el de `p2` 169,4, que es el 44,6 % que escribe su
 *    cifra. El borde inferior de cada etapa es el superior de la siguiente, así
 *    que el embudo se lee como una sola figura que se angosta.
 *  - Todos centrados en `x 290`; el ancho máximo va de 100 a 480. Eso deja
 *    **100/600 a la izquierda** para los rótulos y **120/600 a la derecha** para
 *    las cifras, que empiezan en `x 494` (14 después del borde).
 *
 *  ── LO QUE EL DIBUJO NO DECIDE, Y SE DECIDE ACÁ ─────────────────────────────
 *
 *  **El borde inferior de la última etapa.** No hay una etapa siguiente que lo
 *  fije. El frame lo dibuja en 3,4 sobre 5 arriba: 0,68 del superior. Se copia
 *  esa proporción (`LAST_TAPER`), que es forma y no dato: ninguna cifra sale
 *  de ahí.
 *
 *  **Dónde termina cada rótulo.** Los cinco del frame terminan en 86, 105,8,
 *  132,9, 125,6 y 86, y la regla que los explica a los cinco es una: **termina
 *  en `x 86` (14 antes del embudo) salvo que el texto no quepa, y entonces
 *  arranca en 0**. Los rótulos largos se meten en el hueco que deja el embudo
 *  al angostarse. Acá se agrega un tope que el frame no necesitó: nunca
 *  terminan después del borde izquierdo de su propia etapa menos 14, y si no
 *  caben se recortan. Sin el tope, en un panel angosto el rótulo pisaría el
 *  trapecio.
 */

/** Del frame: 36 de alto por etapa, 6 entre etapas, 10 arriba y 12 abajo. */
const BAND = 36
const GAP = 6
const PAD_TOP = 10
const PAD_BOTTOM = 12
const FRAME_H = PAD_TOP + 5 * BAND + 4 * GAP + PAD_BOTTOM // 226

/** Del frame: 100 y 120 sobre 600. */
const LEFT = 100 / 600
const RIGHT = 120 / 600

/** Del frame: la cifra arranca 14 después del borde, y el rótulo termina 14 antes. */
export const GAP_LABEL = 14

/** Del frame: el borde inferior de la última etapa es 0,68 del superior. */
export const LAST_TAPER = 3.4 / 5

/** Ancho de un carácter de Inter a 12, como fracción del tamaño · es el 0,6 que
 *  `PlotLollipop` midió sobre su frame, con su razón escrita. */
const BODY_ADVANCE = 0.6
export const LABEL_SIZE = 12

export type FunnelStage = {
  id: string
  label: string
  v: number
  /** El trapecio: borde superior e inferior, centrados en `cx`. */
  y: number
  h: number
  topW: number
  bottomW: number
  /** Fracción de la primera etapa · 1 en la primera. */
  share: number
  /** Fracción de la ETAPA ANTERIOR que pasa a esta · `null` en la primera, o si
   *  la anterior es cero y el cociente no existe. */
  pass: number | null
  /** El rótulo: dónde termina, y el texto ya recortado. */
  labelX: number
  labelText: string
}

export type FunnelPlan = {
  cx: number
  maxW: number
  figureX: number
  stages: FunnelStage[]
}

/** ¿Los enlaces son exactamente la cadena `etapas[0] → etapas[1] → …`? Un
 *  embudo supone que cada etapa alimenta a la siguiente y a nadie más: con una
 *  rama, una convergencia o un salto, el dibujo diría algo que el dato no dice. */
export function isChain(
  etapas: readonly { id: string }[],
  enlaces: readonly { desde: string; hacia: string }[],
): boolean {
  if (enlaces.length !== etapas.length - 1) return false
  return enlaces.every((l, i) => l.desde === etapas[i]?.id && l.hacia === etapas[i + 1]?.id)
}

/** El trapecio como `path`: arriba de izquierda a derecha, abajo de derecha a
 *  izquierda, igual que los cinco del frame (`M100 10l380 0-105.3 36-169.4 0z`). */
export function trapezoid(cx: number, s: Pick<FunnelStage, 'y' | 'h' | 'topW' | 'bottomW'>): string {
  const x0 = cx - s.topW / 2
  const dx = (s.topW - s.bottomW) / 2
  return `M${r(x0)} ${r(s.y)}l${r(s.topW)} 0${r(-dx)} ${r(s.h)}${r(-s.bottomW)} 0z`
}

const r = (n: number) => Number(n.toFixed(2))

/** Cuántos caracteres de Inter a 12 caben en `px`. */
const charsThatFitBody = (px: number) => Math.max(0, Math.floor(px / (LABEL_SIZE * BODY_ADVANCE)))
const bodyWidth = (text: string) => text.length * LABEL_SIZE * BODY_ADVANCE

/** **Las etapas llegan en el orden del flujo y no se reordenan**: el contrato
 *  dice que `etapas` viene «en el orden en que aparecen en las filas, que es el
 *  del flujo». Ordenar por valor sería el plot eligiendo una lectura. */
export function funnelLayout(
  stages: readonly { id: string; etiqueta: string; v: number }[],
  { w, h }: { w: number; h: number },
): FunnelPlan {
  const left = w * LEFT
  const maxW = Math.max(0, w - left - w * RIGHT)
  const cx = left + maxW / 2
  const n = stages.length

  // El alto se reparte con las proporciones del frame: con otra cantidad de
  // etapas o en otro alto, banda y separación escalan juntas.
  const k = h / FRAME_H
  const gap = GAP * k
  const band = n > 0 ? Math.max(0, (h - (PAD_TOP + PAD_BOTTOM) * k - (n - 1) * gap) / n) : 0

  const first = stages[0]?.v ?? 0
  const share = (v: number) => (first > 0 && Number.isFinite(v) ? v / first : 0)

  const plan = stages.map((s, i) => {
    const y = PAD_TOP * k + i * (band + gap)
    const topW = maxW * share(s.v)
    const next = stages[i + 1]
    const bottomW = next === undefined ? topW * LAST_TAPER : maxW * share(next.v)
    const prev = stages[i - 1]
    const pass = prev === undefined || !(prev.v > 0) ? null : s.v / prev.v

    // El rótulo termina en el borde de la columna, o donde termine el texto si
    // es más largo; y nunca después del borde de su propia etapa.
    const column = left - GAP_LABEL
    const ceiling = cx - topW / 2 - GAP_LABEL
    const wanted = Math.max(column, bodyWidth(s.etiqueta))
    const labelX = Math.max(0, Math.min(wanted, ceiling))
    const cap = charsThatFitBody(labelX)
    const labelText =
      s.etiqueta.length <= cap ? s.etiqueta : cap <= 1 ? '' : `${s.etiqueta.slice(0, cap - 1)}…`

    return { id: s.id, label: s.etiqueta, v: s.v, y, h: band, topW, bottomW, share: share(s.v), pass, labelX, labelText }
  })

  return { cx, maxW, figureX: left + maxW + GAP_LABEL, stages: plan }
}
