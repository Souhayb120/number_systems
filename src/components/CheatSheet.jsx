import { useRef } from 'react'
import { BookOpen, X } from 'lucide-react'
import { DIGITS } from '../lib/convert.js'
import { tone } from './Tiles.jsx'

/** Reference tables a beginner keeps forgetting, one tap away on every screen. */
export default function CheatSheet() {
  const ref = useRef(null)
  return (
    <>
      <button
        onClick={() => ref.current.showModal()}
        className="flex items-center gap-1.5 rounded-full border border-line px-3 h-8 text-sm hover:bg-card"
        aria-haspopup="dialog"
      >
        <BookOpen size={16} /> <span className="hidden sm:inline">Cheat sheet</span>
      </button>

      {/* Native <dialog>: focus trap, Esc to close and backdrop for free. Click outside closes too. */}
      <dialog
        ref={ref}
        aria-labelledby="cheat-title"
        onClick={(e) => e.target === ref.current && ref.current.close()}
        className="anim-drawer m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-paper text-ink border-l border-line p-0"
      >
        <div className="flex flex-col gap-7 p-6">
          <div className="flex items-center justify-between">
            <h2 id="cheat-title" className="text-xl font-semibold">
              Cheat sheet
            </h2>
            <button onClick={() => ref.current.close()} aria-label="Close cheat sheet" className="rounded-full p-1.5 hover:bg-card" autoFocus>
              <X size={20} />
            </button>
          </div>

          <Section title="Hex letters">
            <div className="grid grid-cols-6 gap-1.5" style={tone(16)}>
              {[10, 11, 12, 13, 14, 15].map((v) => (
                <div key={v} className="flex flex-col items-center rounded-lg bg-(--cs) py-2">
                  <span className="font-mono font-semibold text-(--c) text-lg">{DIGITS[v]}</span>
                  <span className="font-mono text-sm">{v}</span>
                </div>
              ))}
            </div>
          </Section>

          {[
            [2, 11],
            [8, 4],
            [16, 3],
          ].map(([b, max]) => (
            <Section key={b} title={`Place values in base ${b}`}>
              <div className="flex flex-wrap gap-1.5" style={tone(b)}>
                {Array.from({ length: max + 1 }, (_, p) => max - p).map((p) => (
                  <div key={p} className="flex flex-col items-center rounded-lg bg-(--cs) px-2 py-1.5 min-w-12">
                    <span className="font-mono text-xs text-(--c) font-semibold">
                      {b}
                      <sup>{p}</sup>
                    </span>
                    <span className="font-mono text-sm">{b ** p}</span>
                  </div>
                ))}
              </div>
            </Section>
          ))}

          <Section title="Bits for each digit">
            <table className="w-full font-mono text-sm">
              <thead>
                <tr className="text-muted font-sans text-xs">
                  <th className="text-left font-medium pb-1">Value</th>
                  <th className="text-left font-medium pb-1">Hex</th>
                  <th className="text-left font-medium pb-1">4 bits</th>
                  <th className="text-left font-medium pb-1">Octal (3 bits)</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 16 }, (_, v) => (
                  <tr key={v} className="border-t border-line">
                    <td className="py-1">{v}</td>
                    <td className="text-hex font-semibold">{DIGITS[v]}</td>
                    <td className="text-bin">{v.toString(2).padStart(4, '0')}</td>
                    <td className="text-muted">{v < 8 ? `${v} = ${v.toString(2).padStart(3, '0')}` : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        </div>
      </dialog>
    </>
  )
}

const Section = ({ title, children }) => (
  <section className="flex flex-col gap-2.5">
    <h3 className="font-medium">{title}</h3>
    {children}
  </section>
)
