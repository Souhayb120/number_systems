import { useState } from 'react'
import { Sun, Moon } from 'lucide-react'

const KEY = 'basecamp-theme'

/** Light/dark switch. The new theme spreads out as a circle from the button. */
export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const toggle = (e) => {
    const next = !dark
    const apply = () => {
      document.documentElement.classList.toggle('dark', next)
      localStorage.setItem(KEY, next ? 'dark' : 'light')
      setDark(next)
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    // shortcut: browsers without View Transitions (older Firefox/Safari) switch instantly.
    if (!document.startViewTransition || reduced) return apply()

    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(.7,0,.25,1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }

  return (
    <button
      onClick={toggle}
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="relative h-8 w-14 shrink-0 rounded-full border border-line bg-card transition-colors"
    >
      {/* sliding knob */}
      <span
        className={`absolute top-1/2 left-1 size-6 -translate-y-1/2 rounded-full bg-ink transition-transform duration-500 ease-[cubic-bezier(.7,0,.25,1)] ${dark ? 'translate-x-6' : ''}`}
      />
      {/* sun and moon swap with a spin */}
      <Sun
        size={14}
        className={`absolute top-1/2 left-2 -mt-[7px] text-paper transition-[transform,opacity] duration-500 ${dark ? 'translate-x-6 rotate-180 scale-0 opacity-0' : ''}`}
      />
      <Moon
        size={14}
        className={`absolute top-1/2 left-2 -mt-[7px] text-paper transition-[transform,opacity] duration-500 ${dark ? 'translate-x-6' : '-rotate-90 scale-0 opacity-0'}`}
      />
    </button>
  )
}
