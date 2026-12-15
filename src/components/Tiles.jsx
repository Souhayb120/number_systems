import { SYSTEMS } from '../data/lessons.js'

export const tone = (base) => {
  const c = SYSTEMS[base].color
  return { '--c': `var(--color-${c})`, '--cs': `var(--color-${c}-soft)` }
}

const SIZES = {
  sm: 'h-7 min-w-6 px-1 text-sm rounded-md',
  md: 'h-10 min-w-8 px-1.5 text-lg rounded-lg',
  lg: 'h-14 min-w-11 px-2 text-3xl rounded-xl',
}

/** A number drawn as digit tiles in its base's colour, e.g. 1101₂. */
export function Tiles({ value, base, size = 'md', dim = 0, label = true, pop = false, marks }) {
  return (
    <span className="inline-flex items-end gap-1" style={tone(base)} aria-label={`${value} in base ${base}`}>
      {String(value)
        .split('')
        .map((d, i) => (
          <span
            key={i + d}
            aria-hidden
            className={`${SIZES[size]} ${pop ? 'anim-pop' : ''} inline-flex items-center justify-center font-mono font-semibold ${
              marks?.[i]
                ? 'bg-warn-soft text-warn border-2 border-warn'
                : i < dim
                  ? 'bg-paper text-muted/60 border border-dashed border-line'
                  : 'bg-(--cs) text-(--c) border border-(--c)/25'
            }`}
            style={pop ? { animationDelay: `${i * 40}ms` } : undefined}
          >
            {d}
          </span>
        ))}
      {label && (
        <span aria-hidden className="font-mono text-xs font-semibold text-(--c) pb-0.5">
          {base}
        </span>
      )}
    </span>
  )
}

/** Inline number in running text: 1101₂ */
export function N({ value, base }) {
  return (
    <span className="font-mono font-semibold text-(--c) whitespace-nowrap" style={tone(base)}>
      {value}
      <sub className="text-[0.65em]">{base}</sub>
    </span>
  )
}
