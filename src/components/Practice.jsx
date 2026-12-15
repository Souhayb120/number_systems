import { useMemo, useState } from 'react'
import { Lightbulb, Eye, Send, ChevronRight, RotateCcw, CheckCircle2, XCircle, Trophy } from 'lucide-react'
import { makeExercises } from '../data/exercises.js'
import { SYSTEMS, LESSONS, ORDER } from '../data/lessons.js'
import { explain } from '../lib/convert.js'
import { isCorrect, diagnose, hintFor, summary, normalize } from '../lib/answer.js'
import { useProgress, PASS_MARK } from '../state/progress.jsx'
import { Tiles, N } from './Tiles.jsx'
import { StepVisual } from './Visuals.jsx'
import { Button, Bar } from './ui.jsx'

const TIER_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }
const TIER_CLASS = { easy: 'bg-good-soft text-good', medium: 'bg-oct-soft text-oct', hard: 'bg-hex-soft text-hex' }

// 10 points first time without help, 7 with a hint or on the second try, 5 after that, 0 if revealed.
const pointsFor = (s) => (s.revealed ? 0 : s.tries === 1 && !s.hinted ? 10 : s.tries <= 2 ? 7 : 5)

export default function Practice({ lesson }) {
  const [round, setRound] = useState(0)
  return <Round key={round} lesson={lesson} onRestart={() => setRound(round + 1)} />
}

function Round({ lesson, onRestart }) {
  const { dispatch } = useProgress()
  const list = useMemo(() => makeExercises(lesson), [lesson])
  const [idx, setIdx] = useState(0)
  const [log, setLog] = useState([]) // finished exercises: { correct, points, tries }
  const [cur, setCur] = useState({ tries: 0, hinted: false, revealed: false, solved: false })
  const [value, setValue] = useState('')
  const [fb, setFb] = useState(null)
  const [finished, setFinished] = useState(false)

  const ex = list[idx]
  const attempts = log.reduce((s, l) => s + l.tries, 0) + cur.tries
  const correct = log.filter((l) => l.correct).length + (cur.solved ? 1 : 0)
  const score = log.reduce((s, l) => s + l.points, 0) + (cur.solved ? pointsFor(cur) : 0)
  const closed = cur.solved || cur.revealed

  const submit = (e) => {
    e.preventDefault()
    if (closed) return
    const n = normalize(value, ex.to)
    if (n.error) return setFb({ kind: 'bad', text: n.error }) // a typo isn't counted as an attempt
    const next = { ...cur, tries: cur.tries + 1 }
    const ok = isCorrect(value, ex.answer, ex.to)
    dispatch({ type: 'attempt', correct: ok })
    if (ok) {
      next.solved = true
      const pts = pointsFor(next)
      setFb({ kind: 'good', text: `${praise(next.tries)} +${pts} points.`, why: summary(ex) })
      dispatch({ type: 'exercise', id: lesson.id, correct: true, points: pts })
    } else {
      setFb({ kind: 'bad', text: diagnose(value, ex), retry: true })
    }
    setCur(next)
  }

  const reveal = () => {
    setCur({ ...cur, revealed: true })
    setFb(null)
    dispatch({ type: 'exercise', id: lesson.id, correct: false, points: 0 })
  }

  const next = () => {
    const entry = { correct: cur.solved, points: cur.solved ? pointsFor(cur) : 0, tries: cur.tries, input: ex.input, answer: ex.answer }
    const all = [...log, entry]
    setLog(all)
    if (idx === list.length - 1) {
      dispatch({ type: 'finish', id: lesson.id, score: all.filter((l) => l.correct).length })
      setFinished(true)
      return
    }
    setIdx(idx + 1)
    setCur({ tries: 0, hinted: false, revealed: false, solved: false })
    setValue('')
    setFb(null)
  }

  if (finished) return <Summary lesson={lesson} log={log} onRestart={onRestart} />

  return (
    <div className="flex flex-col gap-5">
      {/* Progress */}
      <div className="rounded-2xl bg-card border border-line p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
          <span className="font-semibold text-base">
            Exercise {idx + 1}/{list.length}
          </span>
          <div className="flex gap-5 text-muted">
            <span>
              Correct <b className="text-ink">{correct}</b>
            </span>
            <span>
              Attempts <b className="text-ink">{attempts}</b>
            </span>
            <span>
              Score <b className="text-ink">{score}</b>
            </span>
          </div>
        </div>
        <Bar value={idx + (closed ? 1 : 0)} max={list.length} />
      </div>

      {/* Question */}
      <div className="rounded-2xl bg-card border border-line p-5 sm:p-7 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-2">
          <span className={`rounded-full px-3 py-1 text-sm font-medium ${TIER_CLASS[ex.tier]}`}>{TIER_LABEL[ex.tier]}</span>
          <span className="text-sm text-muted">
            Base {ex.from} → base {ex.to}
          </span>
        </div>
        <p className="text-lg">Convert this {SYSTEMS[ex.from].name.toLowerCase()} number to {SYSTEMS[ex.to].name.toLowerCase()}:</p>
        <div className="flex justify-center py-2" key={ex.input}>
          <Tiles value={ex.input} base={ex.from} size="lg" pop />
        </div>

        <form key={idx} onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
          <label htmlFor="answer" className="sr-only">
            Your answer in base {ex.to}
          </label>
          <div className="relative flex-1">
            <input
              id="answer"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={closed}
              autoFocus
              autoComplete="off"
              spellCheck={false}
              placeholder={`Answer in ${SYSTEMS[ex.to].name.toLowerCase()}`}
              className="w-full font-mono text-xl rounded-xl border border-line bg-paper px-4 py-3 pr-12 outline-none focus:border-bin disabled:opacity-60"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-sm text-muted">{ex.to}</span>
          </div>
          <Button type="submit" disabled={closed}>
            <Send size={18} /> Submit
          </Button>
        </form>

        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" disabled={closed || cur.hinted} onClick={() => setCur({ ...cur, hinted: true })} className={cur.tries >= 2 && !cur.hinted ? 'ring-2 ring-oct/50' : ''}>
            <Lightbulb size={18} /> Hint
          </Button>
          <Button variant="ghost" disabled={closed} onClick={reveal}>
            <Eye size={18} /> Show solution
          </Button>
        </div>

        {cur.hinted && !closed && (
          <p className="anim-rise rounded-xl bg-oct-soft text-ink p-4 leading-relaxed">
            <Lightbulb size={16} className="inline text-oct mr-1.5 -mt-0.5" />
            {hintFor(ex)}
          </p>
        )}

        {fb && (
          <div aria-live="polite" className={`anim-rise rounded-xl p-4 leading-relaxed ${fb.kind === 'good' ? 'bg-good-soft' : 'bg-warn-soft'}`}>
            <p className={`font-semibold ${fb.kind === 'good' ? 'text-good' : 'text-warn'}`}>{fb.kind === 'good' ? fb.text : 'Not yet. Here’s a clue:'}</p>
            {fb.kind === 'bad' && <p className="mt-1">{fb.text}</p>}
            {fb.why && <p className="mt-1 font-mono text-sm">{fb.why}</p>}
            {fb.retry && <p className="mt-1 text-muted text-sm">Fix it and submit again.</p>}
          </div>
        )}

        {cur.revealed && <Solution ex={ex} />}

        {closed && (
          <div className="flex justify-end">
            <Button onClick={next} autoFocus>
              {idx === list.length - 1 ? 'See my results' : 'Next exercise'} <ChevronRight size={18} />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

const praise = (tries) => (tries === 1 ? 'Correct on the first try!' : tries === 2 ? 'Correct! Good fix.' : 'Correct! You stuck with it.')

function Solution({ ex }) {
  const e = explain(ex.input, ex.from, ex.to)
  return (
    <div className="anim-rise flex flex-col gap-4">
      <p className="font-semibold">
        Solution: <N value={ex.input} base={ex.from} /> = <N value={ex.answer} base={ex.to} />
      </p>
      <StepVisual ex={e} reveal={e.steps.at(-1).reveal} />
      <ol className="list-decimal pl-5 flex flex-col gap-1.5 text-muted leading-relaxed">
        {e.steps.map((s, i) => (
          <li key={i}>{s.text}</li>
        ))}
      </ol>
      <p className="text-sm text-muted">This one scores 0 points. The next one is a fresh chance.</p>
    </div>
  )
}

function Summary({ lesson, log, onRestart }) {
  const correct = log.filter((l) => l.correct).length
  const points = log.reduce((s, l) => s + l.points, 0)
  const attempts = log.reduce((s, l) => s + l.tries, 0)
  const passed = correct >= PASS_MARK
  const nextId = ORDER[ORDER.indexOf(lesson.id) + 1]
  const nextLesson = LESSONS.find((l) => l.id === nextId)
  const message =
    correct === 10
      ? 'A perfect round. You’ve really got this method.'
      : passed
        ? 'Lesson complete! A few slips, but the method is clearly in place.'
        : correct >= 4
          ? `You’re getting there. Get ${PASS_MARK} right to complete the lesson. Rewatching an example often helps.`
          : 'This method needs a bit more time. Go through the examples again, then try a new round.'

  return (
    <div className="anim-rise rounded-2xl bg-card border border-line p-6 sm:p-8 flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <span className={`rounded-2xl p-3 ${passed ? 'bg-good-soft text-good' : 'bg-oct-soft text-oct'}`}>
          <Trophy size={30} />
        </span>
        <div>
          <p className="text-3xl font-semibold">{correct}/10 correct</p>
          <p className="text-muted">
            {points} points, {attempts} attempts
          </p>
        </div>
      </div>
      <p className="text-lg leading-relaxed">{message}</p>

      <ul className="grid sm:grid-cols-2 gap-2">
        {log.map((l, i) => (
          <li key={i} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2">
            {l.correct ? <CheckCircle2 size={18} className="text-good shrink-0" /> : <XCircle size={18} className="text-warn shrink-0" />}
            <span className="text-sm text-muted w-6">{i + 1}.</span>
            <span className="text-sm">
              <N value={l.input} base={lesson.from} /> = <N value={l.answer} base={lesson.to} />
            </span>
            <span className="ml-auto text-sm text-muted">+{l.points}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        <Button variant={passed ? 'ghost' : 'primary'} onClick={onRestart}>
          <RotateCcw size={18} /> Try a new round
        </Button>
        {passed && nextLesson && (
          <Button to={`/lesson/${nextLesson.id}`}>
            Next lesson: {SYSTEMS[nextLesson.from].name} → {SYSTEMS[nextLesson.to].name} <ChevronRight size={18} />
          </Button>
        )}
        <Button variant="ghost" to="/">
          Back to dashboard
        </Button>
      </div>
    </div>
  )
}
