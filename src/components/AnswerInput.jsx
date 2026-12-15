import { useRef } from 'react'
import { Delete } from 'lucide-react'
import { DIGITS } from '../lib/convert.js'
import { SYSTEMS } from '../data/lessons.js'
import { tone } from './Tiles.jsx'

// On touch screens the keypad replaces the phone keyboard, which is awkward for 0/1 and A–F.
const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

const SIZES = {
  lg: 'text-xl px-4 py-3',
  md: 'text-lg px-3 py-2',
}

/** Text input plus an on-screen keypad that only offers the digits valid in `base`. */
export default function AnswerInput({ id, value, onChange, base, disabled, autoFocus, size = 'lg', placeholder, label }) {
  const ref = useRef(null)
  const press = (k) => {
    onChange(k === 'back' ? value.slice(0, -1) : value + k)
    if (!touch) ref.current?.focus()
  }

  return (
    <div className="flex flex-col gap-2 flex-1 min-w-0">
      <div className="relative">
        {label && (
          <label htmlFor={id} className="sr-only">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          autoFocus={autoFocus && !touch}
          inputMode={touch ? 'none' : 'text'}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={placeholder}
          className={`w-full font-mono rounded-xl border border-line bg-paper pr-12 outline-none focus:border-bin disabled:opacity-60 ${SIZES[size]}`}
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-sm text-muted" aria-hidden>
          {base}
        </span>
      </div>
      {!disabled && (
        <div
          role="group"
          aria-label={`${SYSTEMS[base].name} keypad`}
          className="grid gap-1.5 grid-cols-[repeat(auto-fill,minmax(2.6rem,1fr))] max-w-md"
          style={tone(base)}
        >
          {DIGITS.slice(0, base)
            .split('')
            .map((d) => (
              <button
                key={d}
                type="button"
                onMouseDown={(e) => e.preventDefault()} // keep focus in the input
                onClick={() => press(d)}
                className="h-11 rounded-lg font-mono font-semibold text-lg bg-(--cs) text-(--c) border border-(--c)/20 active:scale-95 transition-transform"
              >
                {d}
              </button>
            ))}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => press('back')}
            aria-label="Delete last digit"
            className="h-11 rounded-lg grid place-items-center border border-line text-muted active:scale-95 transition-transform"
          >
            <Delete size={18} />
          </button>
        </div>
      )}
    </div>
  )
}
