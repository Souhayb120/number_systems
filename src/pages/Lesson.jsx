import { useState } from 'react'
import { Link, NavLink, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react'
import { lessonById, SYSTEMS, METHODS, LEVELS } from '../data/lessons.js'
import { explain, convert } from '../lib/convert.js'
import { useProgress } from '../state/progress.jsx'
import { Tiles, N, tone } from '../components/Tiles.jsx'
import { WeightsStrip, BitTable, StepVisual } from '../components/Visuals.jsx'
import Walkthrough from '../components/Walkthrough.jsx'
import Practice from '../components/Practice.jsx'
import { Button } from '../components/ui.jsx'

const TABS = [
  ['learn', 'Learn the idea'],
  ['examples', 'Worked examples'],
  ['practice', 'Practice'],
]

export default function Lesson() {
  const { id, tab = 'learn' } = useParams()
  const lesson = lessonById(id)
  const { state } = useProgress()
  if (!lesson || !TABS.some(([t]) => t === tab)) return <Navigate to="/" replace />
  const p = state.lessons[id] || {}
  const doneTab = { learn: p.intro, examples: p.examples?.length === 3, practice: p.completed }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-muted hover:text-ink w-fit">
          <ArrowLeft size={16} /> All lessons
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-semibold flex flex-wrap items-center gap-3">
            <span style={tone(lesson.from)} className="text-(--c)">
              {SYSTEMS[lesson.from].name}
            </span>
            <ArrowRight className="text-muted" />
            <span style={tone(lesson.to)} className="text-(--c)">
              {SYSTEMS[lesson.to].name}
            </span>
          </h1>
        </div>
        <p className="text-muted">
          {METHODS[lesson.method].name} method, {LEVELS[lesson.level].toLowerCase()} level
        </p>
      </div>

      <nav aria-label="Lesson sections" className="grid grid-cols-3 gap-1 rounded-2xl bg-line/50 p-1">
        {TABS.map(([t, label], i) => (
          <NavLink
            key={t}
            to={`/lesson/${id}/${t}`}
            className={({ isActive }) =>
              `flex items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-sm sm:text-base font-medium text-center ${isActive ? 'bg-card text-ink shadow-[0_1px_0_var(--color-line)]' : 'text-muted hover:text-ink'}`
            }
          >
            {doneTab[t] ? <CheckCircle2 size={18} className="text-good shrink-0" /> : <span className="size-5 shrink-0 rounded-full border border-current text-xs grid place-items-center">{i + 1}</span>}
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {tab === 'learn' && <Learn lesson={lesson} key={id} />}
      {tab === 'examples' && <Examples lesson={lesson} key={id} />}
      {tab === 'practice' && <Practice lesson={lesson} key={id} />}
    </div>
  )
}

function SystemCard({ base, role }) {
  const s = SYSTEMS[base]
  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted">{role}</p>
      <h2 className="text-2xl font-semibold" style={tone(base)}>
        <span className="text-(--c)">{s.name}</span> <span className="text-muted font-normal">(base {base})</span>
      </h2>
      <p className="text-lg leading-relaxed max-w-2xl">{s.what}</p>
      <div className="flex flex-wrap gap-1.5" style={tone(base)} aria-label={`Digits: ${s.digits}`}>
        {'0123456789ABCDEF'
          .slice(0, base)
          .split('')
          .map((d) => (
            <span key={d} className="font-mono font-semibold rounded-md bg-(--cs) text-(--c) size-8 grid place-items-center">
              {d}
            </span>
          ))}
      </div>
      <p className="text-muted leading-relaxed max-w-2xl">{s.where}</p>
    </div>
  )
}

function Learn({ lesson }) {
  const { dispatch } = useProgress()
  const nav = useNavigate()
  const [i, setI] = useState(0)
  const { from, to } = lesson
  const sample = lesson.examples[0]
  const cards = [
    <SystemCard base={from} role="You start with" />,
    <SystemCard base={to} role="You finish with" />,
    <div className="flex flex-col gap-5">
      <p className="text-muted">Why learn this?</p>
      <p className="text-xl leading-relaxed max-w-2xl">{lesson.why}</p>
      <div className="flex flex-wrap items-center gap-3 text-lg">
        <Tiles value={sample} base={from} />
        <span className="text-muted">is the same amount as</span>
        <Tiles value={convert(sample, from, to)} base={to} />
      </div>
      <p className="text-muted">Same number, different way of writing it. Let’s see how to get from one to the other.</p>
    </div>,
    ...METHODS[lesson.method].cards(from, to).map((c, k) => (
      <div className="flex flex-col gap-5">
        <p className="text-muted">
          The method, idea {k + 1} of {METHODS[lesson.method].cards(from, to).length}
        </p>
        <h2 className="text-2xl font-semibold">{c.title}</h2>
        <p className="text-lg leading-relaxed max-w-2xl">{c.text}</p>
        {c.visual === 'weights' && <WeightsStrip base={from} />}
        {c.visual === 'table' && <BitTable k={(from === 2 ? to : from) === 8 ? 3 : 4} base={from === 2 ? to : from} />}
        {c.visual === 'division' && <MiniDivision to={to} />}
      </div>
    )),
  ]
  const last = i === cards.length - 1
  const go = (n) => {
    setI(n)
    if (n === cards.length - 1) dispatch({ type: 'intro', id: lesson.id })
  }

  return (
    <div className="flex flex-col gap-4">
      <div key={i} className="anim-rise rounded-2xl bg-card border border-line p-6 sm:p-8 min-h-80">
        {cards[i]}
      </div>
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" disabled={i === 0} onClick={() => go(i - 1)}>
          <ChevronLeft size={18} /> Back
        </Button>
        <div className="flex gap-1.5" aria-label={`Card ${i + 1} of ${cards.length}`}>
          {cards.map((_, k) => (
            <span key={k} className={`h-2 rounded-full transition-all ${k === i ? 'w-6 bg-ink' : 'w-2 bg-line'}`} />
          ))}
        </div>
        {last ? (
          <Button onClick={() => nav(`/lesson/${lesson.id}/examples`)}>
            Try an example <ChevronRight size={18} />
          </Button>
        ) : (
          <Button onClick={() => go(i + 1)}>
            Next <ChevronRight size={18} />
          </Button>
        )}
      </div>
    </div>
  )
}

function MiniDivision({ to }) {
  const ex = explain('19', 10, to)
  return <StepVisual ex={ex} reveal={ex.steps.at(-1).reveal} />
}

function Examples({ lesson }) {
  const { state, dispatch } = useProgress()
  const nav = useNavigate()
  const [k, setK] = useState(0)
  const done = state.lessons[lesson.id]?.examples || []
  const ex = explain(lesson.examples[k], lesson.from, lesson.to)
  const finish = () => {
    dispatch({ type: 'example', id: lesson.id, index: k })
    if (k < 2) setK(k + 1)
    else nav(`/lesson/${lesson.id}/practice`)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="tablist">
        {lesson.examples.map((e, j) => (
          <button
            key={j}
            role="tab"
            aria-selected={j === k}
            onClick={() => setK(j)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${j === k ? 'border-ink bg-card font-medium' : 'border-line text-muted hover:text-ink'}`}
          >
            {done.includes(j) && <CheckCircle2 size={16} className="text-good" />}
            Example {j + 1}: <N value={e} base={lesson.from} />
          </button>
        ))}
      </div>
      <Walkthrough key={k} ex={ex} onFinish={finish} finishLabel={k < 2 ? 'Next example' : 'Start practice'} />
    </div>
  )
}
