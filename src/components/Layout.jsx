import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Flame, Star, X } from 'lucide-react'
import { useProgress, BADGES } from '../state/progress.jsx'

export default function Layout() {
  const { state, toast, clearToast } = useProgress()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    if (!toast.length) return
    const t = setTimeout(clearToast, 6000)
    return () => clearTimeout(t)
  }, [toast]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 bg-paper/90 backdrop-blur border-b border-line">
        <div className="mx-auto max-w-5xl px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold text-lg">
            <span className="grid grid-cols-2 gap-0.5" aria-hidden>
              {['bin', 'dec', 'oct', 'hex'].map((c) => (
                <span key={c} className="size-2.5 rounded-[3px]" style={{ background: `var(--color-${c})` }} />
              ))}
            </span>
            Base Camp
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5" title="Days in a row with a correct answer">
              <Flame size={18} className={state.streak.count ? 'text-oct' : 'text-muted'} />
              <span className="font-medium">{state.streak.count}</span>
              <span className="text-muted hidden sm:inline">day streak</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Star size={18} className="text-oct" />
              <span className="font-medium">{state.points}</span>
              <span className="text-muted hidden sm:inline">points</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
        <Outlet />
      </main>

      {toast.length > 0 && (
        <div role="status" className="anim-rise fixed bottom-4 inset-x-4 sm:left-auto sm:right-6 sm:w-96 z-20 rounded-2xl bg-ink text-white p-4 flex gap-3 items-start">
          {(() => {
            const b = BADGES.find((x) => x.id === toast[0])
            const Icon = b.icon
            return (
              <>
                <span className="anim-pop rounded-xl bg-white/10 p-2.5">
                  <Icon size={22} className="text-oct-soft" />
                </span>
                <div className="flex-1">
                  <p className="font-semibold">Badge earned: {b.name}</p>
                  <p className="text-white/70 text-sm">{b.desc}</p>
                  {toast.length > 1 && <p className="text-white/70 text-sm mt-1">+{toast.length - 1} more on your dashboard</p>}
                </div>
                <button onClick={clearToast} aria-label="Close" className="text-white/60 hover:text-white">
                  <X size={18} />
                </button>
              </>
            )
          })()}
        </div>
      )}
    </div>
  )
}
