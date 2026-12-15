import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Minus, Plus, RotateCcw, ChevronRight, Gauge, Shuffle, Lock } from 'lucide-react'
import { REVIEW_UNLOCK } from './Review.jsx'
import { LESSONS, SYSTEMS, LEVELS, METHODS, ORDER, lessonById } from '../data/lessons.js'
import { fromDecimal } from '../lib/convert.js'
import { useProgress, BADGES, lessonStatus } from '../state/progress.jsx'
import { Tiles, tone } from '../components/Tiles.jsx'
import { Button, Bar } from '../components/ui.jsx'

export default function Dashboard() {
  const { state, dispatch } = useProgress()
  const doneCount = LESSONS.filter((l) => state.lessons[l.id]?.completed).length
  const nextId = ORDER.find((id) => !state.lessons[id]?.completed)
  const next = nextId && lessonById(nextId)
  // Brand-new learners start with Lesson 0.
  const fresh = state.done === 0 && !Object.keys(state.lessons).length

  return (
    <div className="flex flex-col gap-12">
      <Hero fresh={fresh} />

      {/* What next + overall progress */}
      <section className="grid md:grid-cols-[1.3fr_1fr] gap-4">
        <UpNext state={state} next={next} fresh={fresh} />

        <div className="rounded-2xl bg-card border border-line p-6 flex flex-col gap-4">
          <div className="flex items-baseline justify-between">
            <p className="font-medium">Your progress</p>
            <p className="text-muted text-sm">
              {doneCount} of {LESSONS.length} lessons
            </p>
          </div>
          <Bar value={doneCount} max={LESSONS.length} />
          <dl className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Exercises done" value={state.done} />
            <Stat label="Correct" value={state.correct} />
            <Stat label="Points" value={state.points} />
          </dl>
        </div>
      </section>

      {/* Lessons, grouped by the system you start from */}
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-medium">Lessons</h2>
        <div className="flex flex-col gap-8">
        <div className="grid sm:grid-cols-2 gap-3">
          <ExtraCard
            to="/basics"
            icon={Gauge}
            title="How numbers work"
            text="Lesson 0. Place value and counting in any base. Start here if “base” is new to you."
            status={state.basics ? 'Completed' : 'About 5 minutes'}
            done={state.basics}
          />
          <ExtraCard
            to="/review"
            icon={Shuffle}
            title="Mixed review"
            text="Exercises from your completed lessons, focused on the ones you find tricky."
            status={
              doneCount >= REVIEW_UNLOCK
                ? state.review.best != null
                  ? `Best ${state.review.best}/10`
                  : 'Unlocked'
                : `Unlocks after ${REVIEW_UNLOCK} lessons (${doneCount}/${REVIEW_UNLOCK})`
            }
            locked={doneCount < REVIEW_UNLOCK}
          />
        </div>
        {[2, 10, 8, 16].map((base) => (
          <div key={base} className="flex flex-col gap-3">
            <h3 className="font-medium flex items-center gap-2" style={tone(base)}>
              <span className="size-3 rounded-sm bg-(--c)" /> Starting from {SYSTEMS[base].name.toLowerCase()}
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {LESSONS.filter((l) => l.from === base).map((l) => (
                <LessonCard key={l.id} lesson={l} p={state.lessons[l.id]} isNext={l.id === nextId} />
              ))}
            </div>
          </div>
        ))}
        </div>
      </section>

      {/* Badges */}
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-medium">Badges</h2>
          <p className="text-muted text-sm">
            {state.badges.length} of {BADGES.length} earned
          </p>
        </div>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {BADGES.map((b) => {
            const got = state.badges.includes(b.id)
            const Icon = b.icon
            return (
              <li key={b.id} className={`rounded-2xl border p-4 flex flex-col gap-2 ${got ? 'bg-card border-oct/40' : 'border-dashed border-line'}`}>
                <span className={`size-10 rounded-xl grid place-items-center ${got ? 'bg-oct-soft text-oct' : 'bg-line/50 text-muted'}`}>
                  <Icon size={18} />
                </span>
                <p className={`font-medium leading-snug ${got ? '' : 'text-muted'}`}>{b.name}</p>
                <p className="text-sm text-muted leading-snug">{b.desc}</p>
              </li>
            )
          })}
        </ul>
      </section>

      <ResetButton onReset={() => dispatch({ type: 'reset' })} />
    </div>
  )
}

function Hero({ fresh }) {
  const [n, setN] = useState(13)
  const set = (v) => setN(Math.max(0, Math.min(255, v)))
  return (
    <section className="grid lg:grid-cols-[1fr_1.1fr] gap-8 items-center">
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl sm:text-5xl font-medium leading-[1.1] tracking-tight">{fresh ? 'One number, four ways to write it.' : 'Welcome back.'}</h1>
        <p className="text-lg text-muted leading-relaxed max-w-md">
          Learn to convert between binary, decimal, octal and hexadecimal, one small step at a time. No maths background needed.
        </p>
      </div>

      <div className="rounded-3xl bg-card border border-line p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="hero-n" className="text-muted">
            Pick a number
          </label>
          <div className="flex items-center gap-1">
            <button onClick={() => set(n - 1)} aria-label="Decrease" className="size-9 grid place-items-center rounded-full border border-line hover:bg-paper">
              <Minus size={16} />
            </button>
            <input
              id="hero-n"
              type="number"
              min={0}
              max={255}
              value={n}
              onChange={(e) => set(Number(e.target.value) || 0)}
              className="w-16 text-center font-mono text-lg rounded-lg border border-line py-1 outline-none focus:border-dec"
            />
            <button onClick={() => set(n + 1)} aria-label="Increase" className="size-9 grid place-items-center rounded-full border border-line hover:bg-paper">
              <Plus size={16} />
            </button>
          </div>
        </div>
        <ul className="flex flex-col gap-2">
          {[10, 2, 8, 16].map((b) => (
            <li key={b} className="flex items-center justify-between gap-3 min-h-11">
              <span className="text-sm text-muted w-24 shrink-0">{SYSTEMS[b].name}</span>
              <span className="flex-1 flex justify-end overflow-hidden">
                <Tiles key={`${b}-${n}`} value={fromDecimal(n, b)} base={b} size="sm" />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const Stat = ({ label, value }) => (
  <div className="rounded-xl bg-paper py-3">
    <dd className="text-2xl font-medium tabular-nums">{value}</dd>
    <dt className="text-xs text-muted">{label}</dt>
  </div>
)

const STATUS = {
  new: ['Not started', 'text-muted'],
  started: ['In progress', 'text-oct'],
  done: ['Completed', 'text-good'],
}

function LessonCard({ lesson, p, isNext }) {
  const status = lessonStatus(p)
  const [label, cls] = STATUS[status]
  return (
    <Link
      to={`/lesson/${lesson.id}`}
      className={`group rounded-2xl bg-card border p-4 flex flex-col gap-4 hover:border-ink/40 ${isNext ? 'border-ink/50' : 'border-line'}`}
    >
      <div className="flex items-center gap-2">
        <Tiles value={SYSTEMS[lesson.from].sample} base={lesson.from} size="sm" />
        <ArrowRight size={16} className="text-muted shrink-0" />
        <Tiles value={fromDecimal(13, lesson.to)} base={lesson.to} size="sm" />
      </div>
      <div>
        <p className="font-medium">
          {SYSTEMS[lesson.from].name} → {SYSTEMS[lesson.to].name}
        </p>
        <p className="text-sm text-muted">{METHODS[lesson.method].name}</p>
      </div>
      <div className="flex gap-1" aria-label="Learn, examples, practice">
        {[p?.intro, p?.examples?.length === 3, p?.completed].map((ok, k) => (
          <span key={k} className={`h-1.5 flex-1 rounded-full ${ok ? 'bg-good' : 'bg-line'}`} />
        ))}
      </div>
      <div className="flex items-center justify-between text-sm mt-auto">
        <span className="flex items-center gap-1.5 text-muted" title={LEVELS[lesson.level]}>
          {[1, 2, 3].map((d) => (
            <span key={d} className={`size-1.5 rounded-full ${d <= lesson.level ? 'bg-ink' : 'bg-line'}`} />
          ))}
          <span className="ml-1">{LEVELS[lesson.level]}</span>
        </span>
        <span className={`flex items-center gap-1 ${cls}`}>
          {status === 'done' && <CheckCircle2 size={16} />}
          {label}
          {p?.best != null && status !== 'new' && <span className="text-muted">, best {p.best}/10</span>}
          {status !== 'done' && <ChevronRight size={16} className="text-muted" />}
        </span>
      </div>
    </Link>
  )
}

function ResetButton({ onReset }) {
  const [armed, setArmed] = useState(false)
  return (
    <div className="border-t border-line pt-6 flex items-center gap-3 text-sm">
      <Button variant="ghost" onClick={() => (armed ? (onReset(), setArmed(false)) : setArmed(true))} onBlur={() => setArmed(false)}>
        <RotateCcw size={16} /> {armed ? 'Click again to erase all progress' : 'Reset progress'}
      </Button>
      {armed && <span className="text-warn">This can’t be undone.</span>}
    </div>
  )
}

// Inverted in light mode for emphasis; in dark mode a bright slab would glare, so it becomes a tinted card.
const UP_NEXT = 'group rounded-2xl p-6 flex flex-col gap-4 bg-ink text-paper hover:bg-ink/90 dark:bg-bin-soft dark:text-ink dark:border dark:border-bin/40 dark:hover:bg-bin-soft/80'
const SOFT = 'text-paper/70 dark:text-muted'

function UpNext({ state, next, fresh }) {
  if (!state.basics && fresh)
    return (
      <Link to="/basics" className={UP_NEXT}>
        <p className={SOFT}>Start here</p>
        <p className="text-2xl font-medium">How numbers work</p>
        <p className={SOFT}>Lesson 0. What a base is, in 5 minutes.</p>
        <span className="mt-auto inline-flex items-center gap-1.5 font-medium">
          Start <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
    )
  if (!next)
    return (
      <Link to="/review" className={UP_NEXT}>
        <p className="text-2xl font-medium">Every lesson complete.</p>
        <p className={SOFT}>Keep it fresh with a mixed review round.</p>
        <span className="mt-auto inline-flex items-center gap-1.5 font-medium">
          Start a review <ArrowRight size={18} />
        </span>
      </Link>
    )
  const started = lessonStatus(state.lessons[next.id]) === 'started'
  return (
    <Link to={`/lesson/${next.id}`} className={UP_NEXT}>
      <p className={SOFT}>Up next for you</p>
      <p className="text-2xl font-medium">
        {SYSTEMS[next.from].name} → {SYSTEMS[next.to].name}
      </p>
      <p className={SOFT}>
        {METHODS[next.method].name}. {started ? 'Pick up where you left off.' : 'About 10 minutes.'}
      </p>
      <span className="mt-auto inline-flex items-center gap-1.5 font-medium">
        {started ? 'Continue lesson' : 'Start lesson'} <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  )
}

function ExtraCard({ to, icon: Icon, title, text, status, done, locked }) {
  return (
    <Link to={to} className="rounded-2xl bg-card border border-line p-4 flex gap-4 hover:border-ink/40">
      <span className={`size-11 shrink-0 rounded-xl grid place-items-center ${locked ? 'bg-line/60 text-muted' : 'bg-bin-soft text-bin'}`}>
        {locked ? <Lock size={18} /> : <Icon size={18} />}
      </span>
      <div className="flex flex-col gap-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted leading-snug">{text}</p>
        <p className={`text-sm flex items-center gap-1 ${done ? 'text-good' : 'text-muted'}`}>
          {done && <CheckCircle2 size={15} />}
          {status}
        </p>
      </div>
    </Link>
  )
}
