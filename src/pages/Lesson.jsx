import { useState } from 'react'
import { Link, NavLink, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react'
import { lessonById, SYSTEMS, METHODS, LEVELS, CHECKS } from '../data/lessons.js'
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

function SystemColumn({ base, role }) {
  const s = SYSTEMS[base]
  return (
    <div className="flex flex-col gap-3" style={tone(base)}>
      <p className="text-muted">{role}</p>
      <h2 className="text-2xl font-semibold">
        <span className="text-(--c)">{s.name}</span> <span className="text-muted font-normal">(base {base})</span>
      </h2>
      <div className="flex flex-wrap gap-1.5" aria-label={`Digits: ${s.digits}`}>
        {'0123456789ABCDEF'
          .slice(0, base)
          .split('')
          .map((d) => (
            <span key={d} className="font-mono font-semibold rounded-md bg-(--cs) text-(--c) size-8 grid place-items-center">
              {d}
            </span>
          ))}
      </div>
      <p className="leading-relaxed">{s.what}</p>
      <p className="text-muted leading-relaxed">{s.where}</p>
    </div>
  )
}

/** Card dots you can click to jump between cards. */
export function Dots({ count, index, onPick }) {
  return (
    <div className="flex gap-1" role="group" aria-label="Cards">
      {Array.from({ length: count }, (_, k) => (
        <button key={k} onClick={() => onPick(k)} aria-label={`Card ${k + 1} of ${count}`} aria-current={k === index ? 'step' : undefined} className="p-1">
          <span className={`block h-2 rounded-full transition-all ${k === index ? 'w-6 bg-ink' : 'w-2 bg-line hover:bg-muted'}`} />
        </button>
      ))}
    </div>
  )
}

function CheckCard({ item, onCorrect }) {
  const [picked, setPicked] = useState(null)
  const right = picked === item.answer
  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted">Quick check</p>
      <h2 className="text-2xl font-semibold leading-snug max-w-2xl">{item.q}</h2>
      <div className="flex flex-wrap gap-2">
        {item.options.map((o, k) => (
          <button
            key={k}
            onClick={() => {
              setPicked(k)
              if (k === item.answer) onCorrect()
            }}
            className={`rounded-xl border-2 px-5 py-3 font-medium ${
              picked === k ? (right ? 'border-good bg-good-soft text-good' : 'border-warn bg-warn-soft text-warn') : 'border-line hover:border-ink/40'
            }`}
          >
            {o}
          </button>
        ))}
      </div>
      {picked != null && (
        <p className={`anim-rise text-lg ${right ? 'text-good' : 'text-warn'}`}>{right ? `Yes. ${item.why}` : 'Not that one. Think back to the previous card and try again.'}</p>
      )}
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
    <div className="grid md:grid-cols-2 gap-8">
      <SystemColumn base={from} role="You start with" />
      <SystemColumn base={to} role="You finish with" />
    </div>,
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
    <CheckCard item={CHECKS[lesson.method](from, to)} onCorrect={() => dispatch({ type: 'intro', id: lesson.id })} />,
  ]
  const last = i === cards.length - 1
  const go = setI

  return (
    <div className="flex flex-col gap-4">
      <div key={i} className="anim-rise rounded-2xl bg-card border border-line p-6 sm:p-8 min-h-80">
        {cards[i]}
      </div>
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" disabled={i === 0} onClick={() => go(i - 1)}>
          <ChevronLeft size={18} /> Back
        </Button>
        <Dots count={cards.length} index={i} onPick={go} />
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
