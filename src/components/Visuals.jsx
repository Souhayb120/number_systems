import { ArrowUp } from 'lucide-react'
import { Tiles, N, tone } from './Tiles.jsx'
import { DIGITS } from '../lib/convert.js'

const Sup = ({ b, p }) => (
  <>
    {b}
    <sup>{p}</sup>
  </>
)

/* ---------- Step visuals (one per method). `reveal` comes from the current step. ---------- */

export function StepVisual({ ex, reveal = {} }) {
  const V = { positional: Positional, division: Division, group: Grouping, expand: Expand, bridge: Bridge }[ex.method]
  return (
    <div className="overflow-x-auto rounded-2xl bg-card border border-line p-4 sm:p-6">
      <V ex={ex} r={reveal} />
    </div>
  )
}

function Positional({ ex, r }) {
  const { rows, base } = ex.data
  const shown = r.products || 0 // counted from the right
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2 sm:gap-3">
        {rows.map((row, i) => {
          const fromRight = rows.length - i
          const on = fromRight <= shown
          return (
            <div key={i} className="flex flex-col items-center gap-1.5 min-w-12">
              <Tiles value={row.digit} base={base} size="lg" label={false} />
              <span className={`text-xs text-muted transition-opacity ${r.weights ? '' : 'opacity-0'}`}>pos {row.pos}</span>
              <span className={`font-mono text-sm transition-opacity ${r.weights ? '' : 'opacity-0'}`}>
                ×<Sup b={base} p={row.pos} />
              </span>
              <span className={`font-mono text-sm text-muted ${r.weights ? '' : 'opacity-0'}`}>={row.weight}</span>
              <span
                className={`font-mono text-base font-semibold rounded-md px-1.5 ${on ? 'anim-pop text-dec bg-dec-soft' : 'opacity-0'}`}
                aria-hidden={!on}
              >
                {row.product}
              </span>
            </div>
          )
        })}
      </div>
      {r.sum && (
        <div className="anim-rise flex flex-wrap items-center justify-center gap-2 font-mono">
          <span className="text-muted">{rows.map((x) => x.product).join(' + ')} =</span>
          <Tiles value={ex.result} base={10} pop />
        </div>
      )}
    </div>
  )
}

function Division({ ex, r }) {
  const { rows, base } = ex.data
  const shown = rows.slice(0, r.rows || 0)
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-stretch gap-3">
        <table className="font-mono text-base" style={tone(base)}>
          <thead>
            <tr className="text-xs text-muted font-sans">
              <th className="px-3 pb-2 text-left font-medium">Division</th>
              <th className="px-3 pb-2 text-right font-medium">Quotient</th>
              <th className="px-3 pb-2 text-right font-medium">Remainder</th>
            </tr>
          </thead>
          <tbody>
            {!r.read && rows[shown.length] && (
              <tr className="border-t border-line">
                <td className="px-3 py-1.5">
                  {rows[shown.length].n} ÷ {base}
                </td>
                <td className="px-3 text-right text-muted">?</td>
                <td className="px-3 text-right text-muted">?</td>
              </tr>
            )}
            {shown.map((row, i) => (
              <tr key={i} className="anim-rise border-t border-line">
                <td className="px-3 py-1.5">
                  {row.n} ÷ {base}
                </td>
                <td className="px-3 text-right">{row.q}</td>
                <td className="px-3 text-right">
                  <span className={`inline-block rounded-md px-2 font-semibold bg-(--cs) text-(--c) ${r.read ? 'ring-2 ring-(--c)/40' : ''}`}>
                    {row.r > 9 ? `${row.r} → ${row.digit}` : row.digit}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {r.read && (
          <div className="anim-rise flex flex-col items-center justify-end pb-1 text-(--c)" style={tone(base)}>
            <ArrowUp size={22} />
            <span className="text-xs font-sans [writing-mode:vertical-rl] rotate-180 mt-1">read upward</span>
          </div>
        )}
      </div>
      {r.read && <Tiles value={ex.result} base={base} pop />}
    </div>
  )
}

function GroupRow({ gr, r }) {
  const pad = gr.padded.length - (gr.source || gr.padded).length
  let idx = 0
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-3">
        {gr.groups.map((g, gi) => {
          const start = idx
          idx += g.bits.length
          const dim = r.groupsShown ? Math.max(0, pad - start) : 0
          return (
            <div key={gi} className={`flex flex-col items-center gap-2 ${r.groupsShown ? 'rounded-xl border border-line px-2 py-2' : ''}`}>
              <Tiles value={g.bits} base={2} size="sm" label={false} dim={dim} />
              <span className="text-xs text-muted font-mono">{weightsOf(g.bits)}</span>
              <span className={gi < (r.mapped || 0) ? 'anim-pop' : 'invisible'}>
                <Tiles value={g.digit} base={gr.target} size="md" label={false} />
              </span>
            </div>
          )
        })}
      </div>
      {r.joined && (
        <div className="anim-rise">
          <Tiles value={gr.result} base={gr.target} pop />
        </div>
      )}
    </div>
  )
}

const weightsOf = (bits) =>
  bits
    .split('')
    .map((_, i) => 2 ** (bits.length - 1 - i))
    .join('·')

function Grouping({ ex, r }) {
  return <GroupRow gr={{ ...ex.data, source: ex.input }} r={r} />
}

function ExpandRow({ ex, r }) {
  const { rows, from } = ex
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-3">
        {rows.map((row, i) => (
          <div key={i} className="flex flex-col items-center gap-2 rounded-xl border border-line px-2 py-2">
            <Tiles value={row.digit} base={from} size="md" label={false} />
            <span className={i < (r.expanded || 0) ? 'anim-pop' : 'invisible'}>
              <Tiles value={row.bits} base={2} size="sm" label={false} />
            </span>
          </div>
        ))}
      </div>
      {r.joined && (
        <div className="anim-rise">
          <Tiles value={ex.result} base={2} pop />
        </div>
      )}
    </div>
  )
}

function Expand({ ex, r }) {
  return <ExpandRow ex={ex.data} r={r} />
}

function Bridge({ ex, r }) {
  const { ex: e, gr } = ex.data
  if (!r.phase) return <ExpandRow ex={e} r={r} />
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted">
        <N value={ex.input} base={ex.from} /> <span>=</span> <N value={e.result} base={2} />
      </div>
      <GroupRow gr={{ ...gr, source: e.result }} r={r} />
    </div>
  )
}

/* ---------- Small visuals for the method cards ---------- */

export function WeightsStrip({ base }) {
  const ps = [3, 2, 1, 0]
  return (
    <div className="flex justify-center gap-2" style={tone(base)}>
      {ps.map((p) => (
        <div key={p} className="flex flex-col items-center rounded-xl bg-(--cs) px-3 py-2 min-w-16">
          <span className="font-mono text-(--c) font-semibold">
            <Sup b={base} p={p} />
          </span>
          <span className="font-mono text-lg">{base ** p}</span>
        </div>
      ))}
    </div>
  )
}

export function BitTable({ k, base }) {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 max-w-xl mx-auto">
      {Array.from({ length: 2 ** k }, (_, v) => (
        <div key={v} className="flex flex-col items-center rounded-lg border border-line bg-card py-1.5">
          <span className="font-mono text-xs text-muted">{v.toString(2).padStart(k, '0')}</span>
          <span className="font-mono font-semibold" style={{ color: `var(--color-${base === 8 ? 'oct' : 'hex'})` }}>
            {DIGITS[v]}
          </span>
        </div>
      ))}
    </div>
  )
}
