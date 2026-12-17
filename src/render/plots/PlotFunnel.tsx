/** Embudo · forma `flujo` · F7.3 · §PEN:Plot/EMBUDO · 2026-12-16
 *
 *  **Lo que un embudo promete es que el ANCHO de cada etapa es proporcional a
 *  la primera**, y que cada paso dice cuánto se perdió contra el anterior: la
 *  nota del frame lo escribe, «CADA PASO DECLARA SU CAÍDA CONTRA EL ANTERIOR».
 *  La geometría vive en `core/funnelLayout.ts`, que es aritmética pura.
 *
 *  ── LAS CIFRAS ──────────────────────────────────────────────────────────────
 *
 *  A la derecha de cada etapa, dos líneas, como el frame:
 *
 *  - **La fracción de la primera etapa**, mono 11 en `ink`: `100%`, `44.6%`,
 *    `8.2%`, `3.1%`, `1.31%`. Los decimales del frame siguen una regla que se
 *    copia: uno, y dos por debajo de 2 %, donde un decimal solo borra la
 *    diferencia entre 1,3 y 1,4.
 *  - **La caída contra la anterior**, mono 9 con el tracking de rótulo en
 *    `dim`: `CAE 55%`, sin decimales. La primera etapa no la lleva.
 *
 *  **Las dos son cocientes entre cifras que ya llegaron**, y eso es lo que el
 *  contrato le permite al cuerpo: «la conversión entre etapas sí es del
 *  cuerpo». **La `v` de cada etapa no se toca**: es del backend, y el embudo no
 *  suma enlaces para obtenerla. Sumar daría otro número en la última etapa.
 *
 *  **Si una etapa es MAYOR que la anterior**, dice `SUBE` y no `CAE`: un embudo
 *  que crece es un dato raro, y escribir una caída negativa lo escondería.
 *
 *  **La cifra absoluta va en el `title` de cada trapecio** —«Visitas · 2.1M»—,
 *  que es lo que se lee al pasar. El frame no la escribe y no se agrega: la
 *  base la pone el shell.
 *
 *  ── EL COLOR ────────────────────────────────────────────────────────────────
 *
 *  El frame pinta `$fam-demanda-0` las dos primeras, `-1` las dos siguientes y
 *  `-2` la quinta: el escalón sube cada dos etapas. La familia llega por prop y
 *  es una sola; se copia el escalonado (`Math.floor(i / 2)`, tope en el 4).
 */
import { useSize } from './core/useSize'
import { hue } from './core/seriesColor'
import { funnelLayout, trapezoid } from './core/funnelLayout'
import type { FamilyStep } from '../../tokens/tokens'
import type { PlotProps } from '../types'

/** Mono 11 en `ink`, sin tracking: el rol «cifra en gráfico» de §2.3. */
const FIGURE = {
  fontFamily: 'var(--font-mono)',
  fontSize: 'var(--text-cifra)',
  fill: 'var(--color-ink)',
  fontVariantNumeric: 'tabular-nums',
} as const

/** Mono 9 con `letterSpacing: 1.08` sobre 9 = 0,12em, en `dim`. */
const DROP = {
  fontFamily: 'var(--font-mono)',
  fontSize: 'var(--text-nota)',
  letterSpacing: 'var(--tracking-rotulo)',
  fill: 'var(--color-dim)',
} as const

/** Inter 12 en `ink` · `--text-celda`, como los rótulos de `PlotLollipop`. */
const LABEL = {
  fontFamily: 'var(--font-body)',
  fontSize: 'var(--text-celda)',
  fill: 'var(--color-ink)',
} as const

/** Del frame: la cifra queda 3 sobre el centro de la banda y la caída 11,5
 *  debajo (t9 centra en 67,1 y t10 en 81,5 sobre una banda que centra en 70). */
const FIGURE_DY = -3
const DROP_DY = 11.5

const stepFor = (i: number): FamilyStep => Math.min(4, Math.floor(i / 2)) as FamilyStep

export function PlotFunnel({
  value,
  family,
  format,
  percent,
}: PlotProps<'flujo'> & {
  /** Escribe un porcentaje con N decimales, en el locale del tenant. Lo arma el
   *  cuerpo con el formateador inyectado: el plot no decide cómo se escribe un
   *  número. */
  percent: (v: number, decimals: number) => string
}) {
  const { ref, w, h } = useSize()
  const plan = funnelLayout(value.etapas, { w, h })
  const first = value.etapas[0]
  const last = value.etapas[value.etapas.length - 1]

  return (
    <div ref={ref} className="w-full h-full min-h-0">
      {w > 0 && h > 0 && (
        <svg
          width={w}
          height={h}
          role="img"
          /* Distinto del sankey a propósito: los dos viven en `GraphBody` sobre
             la misma forma, y sin nombres distintos ninguna prueba puede decir
             cuál se montó. Lleva las dos puntas, cada una con su palabra. */
          aria-label={`embudo de ${value.etapas.length} etapas · entran ${format(first?.v ?? 0)} · llegan ${format(last?.v ?? 0)}`}
        >
          {plan.stages.map((s, i) => (
            <path key={`p-${s.id}-${i}`} d={trapezoid(plan.cx, s)} fill={hue({ family, step: stepFor(i) })}>
              <title>{`${s.label} · ${format(s.v)}`}</title>
            </path>
          ))}

          {plan.stages.map((s, i) => {
            const mid = s.y + s.h / 2
            const pct = s.share * 100
            const decimals = pct === 100 ? 0 : pct < 2 ? 2 : 1
            return (
              <g key={`t-${s.id}-${i}`}>
                <text x={s.labelX} y={mid} textAnchor="end" dominantBaseline="middle" style={LABEL}>
                  {s.labelText}
                </text>
                <text x={plan.figureX} y={mid + FIGURE_DY} dominantBaseline="middle" style={FIGURE}>
                  {percent(pct, decimals)}
                </text>
                {s.pass !== null && (
                  <text x={plan.figureX} y={mid + DROP_DY} dominantBaseline="middle" style={DROP}>
                    {s.pass <= 1
                      ? `CAE ${percent((1 - s.pass) * 100, 0)}`
                      : `SUBE ${percent((s.pass - 1) * 100, 0)}`}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}

