import { useEffect, useState } from 'react'
import { Lightbulb, Eye, Send, ChevronRight, RotateCcw, CheckCircle2, XCircle, Trophy, ListOrdered, PartyPopper } from 'lucide-react'
import { makeExercises, makeReview, scoreFor, SUPPORT } from '../data/exercises.js'
import { SYSTEMS, LESSONS, ORDER } from '../data/lessons.js'
import { explain } from '../lib/convert.js'
import { isCorrect, diagnose, hintFor, summary, normalize } from '../lib/answer.js'
import { useProgress, PASS_MARK } from '../state/progress.jsx'
import { Tiles, N } from './Tiles.jsx'
import { StepVisual } from './Visuals.jsx'
import Walkthrough from './Walkthrough.jsx'
import AnswerInput from './AnswerInput.jsx'
import { Button, Bar } from './ui.jsx'

const TIER_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }
const TIER_CLASS = { easy: 'bg-good-soft text-good', medium: 'bg-oct-soft text-oct', hard: 'bg-hex-soft text-hex' }

// A round in progress survives a page refresh.
const roundKey = (id) => `radix-round-${id}`
const loadRound = (id) => {
  try {
    return JSON.parse(localStorage.getItem(roundKey(id)))
  } catch {
    return null
  }
}
const freshState = (ex) => ({ tries: 0, hinted: false, shown: 0, revealed: false, solved: false, sheet: SUPPORT[ex.tier] === 'open' })

// Right-align both numbers (like place values) and mark the digits that differ.
const diffMarks = (got, want) => {
  const off = want.length - got.length
  return [...got].map((c, i) => want[i + off] !== c)
}

/** 10-exercise practice round. With no `lesson` it is a mixed review across completed lessons. */
export default function Practice({ lesson }) {
  const id = lesson?.id ?? 'review'
  const [round, setRound] = useState(0)
  const restart = () => {
    localStorage.removeItem(roundKey(id))
    setRound((r) => r + 1)
  }
  return <Round key={`${id}-${round}`} id={id} lesson={lesson} onRestart={restart} />
}

function Round({ id, lesson, onRestart }) {
  const { state, dispatch } = useProgress()
  const [saved] = useState(() => loadRound(id))
  const [list] = useState(
    () => saved?.list ?? (lesson ? makeExercises(lesson) : makeReview(LESSONS.filter((l) => state.lessons[l.id]?.completed), state.mistakes)),
  )
  const [idx, setIdx] = useState(saved?.idx ?? 0)
  const [log, setLog] = useState(saved?.log ?? []) // finished exercises
  const [cur, setCur] = useState(saved?.cur ?? freshState(list[0]))
  const [value, setValue] = useState('')
  const [fb, setFb] = useState(null)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (!finished) localStorage.setItem(roundKey(id), JSON.stringify({ list, idx, log, cur }))
  }, [id, list, idx, log, cur, finished])

  const ex = list[idx]
  const support = SUPPORT[ex.tier]
  const attempts = log.reduce((s, l) => s + l.tries, 0) + cur.tries
  const correct = log.filter((l) => l.correct).length + (cur.solved ? 1 : 0)
  const score = log.reduce((s, l) => s + l.points, 0) + (cur.solved ? scoreFor(cur) : 0)
  const closed = cur.solved || cur.revealed

  const submit = (e) => {
    e.preventDefault()
    if (closed) return
    const n = normalize(value, ex.to)
    if (n.error) return setFb({ kind: 'bad', text: n.error }) // a typo isn't counted as an attempt
    const next = { ...cur, tries: cur.tries + 1 }
    const ok = isCorrect(value, ex.answer, ex.to)
    dispatch({ type: 'attempt', correct: ok, lessonId: ex.lessonId })
    if (ok) {
      next.solved = true
      const pts = scoreFor(next)
      setFb({ kind: 'good', text: `${praise(next.tries)} +${pts} points.`, why: summary(ex) })
      dispatch({ type: 'exercise', id: ex.lessonId, correct: true, points: pts })
    } else {
      setFb({ kind: 'bad', text: diagnose(value, ex), got: n.value, retry: true })
    }
    setCur(next)
  }

  const reveal = () => {
    setCur({ ...cur, revealed: true })
    setFb(null)
    dispatch({ type: 'exercise', id: ex.lessonId, correct: false, points: 0 })
  }

  const next = () => {
    const entry = { correct: cur.solved, points: cur.solved ? scoreFor(cur) : 0, tries: cur.tries, input: ex.input, answer: ex.answer, from: ex.from, to: ex.to }
    const all = [...log, entry]
    setLog(all)
    if (idx === list.length - 1) {
      const right = all.filter((l) => l.correct).length
      dispatch(lesson ? { type: 'finish', id: lesson.id, score: right } : { type: 'review', score: right })
      localStorage.removeItem(roundKey(id))
      setFinished(true)
      return
    }
    setIdx(idx + 1)
    setCur(freshState(list[idx + 1]))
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
        <p className="text-lg">
          Convert this {SYSTEMS[ex.from].name.toLowerCase()} number to {SYSTEMS[ex.to].name.toLowerCase()}:
        </p>
        <div className="flex justify-center py-2" key={`tiles-${idx}`}>
          <Tiles value={ex.input} base={ex.from} size="lg" pop />
        </div>

        <form key={`form-${idx}`} onSubmit={submit} className="flex flex-col sm:flex-row sm:items-start gap-2">
          <AnswerInput
            id="answer"
            label={`Your answer in base ${ex.to}`}
            value={value}
            onChange={setValue}
            base={ex.to}
            disabled={closed}
            autoFocus={!cur.sheet}
            placeholder={`Answer in ${SYSTEMS[ex.to].name.toLowerCase()}`}
          />
          <Button type="submit" disabled={closed} className="sm:h-[54px]">
            <Send size={18} /> Submit
          </Button>
        </form>

        {/* Help ladder: hint → work through the steps → full solution */}
        {!closed && (
          <div className="flex flex-wrap gap-2">
            {!cur.hinted && (
              <Button variant="ghost" onClick={() => setCur({ ...cur, hinted: true })} className={cur.tries >= 2 ? 'ring-2 ring-oct/50' : ''}>
                <Lightbulb size={18} /> Hint <span className="text-muted text-sm">−3</span>
              </Button>
            )}
            {!cur.sheet && (support === 'offer' || cur.hinted) && (
              <Button variant="ghost" onClick={() => setCur({ ...cur, sheet: true })}>
                <ListOrdered size={18} /> Work it out step by step
              </Button>
            )}
            <Button variant="ghost" onClick={reveal}>
              <Eye size={18} /> Show solution <span className="text-muted text-sm">0 pts</span>
            </Button>
          </div>
        )}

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
            {fb.got && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
                Your answer:
                <Tiles value={fb.got} base={ex.to} size="sm" marks={diffMarks(fb.got, ex.answer)} />
                <span>(digits in orange need another look)</span>
              </div>
            )}
            {fb.why && <p className="mt-1 font-mono text-sm">{fb.why}</p>}
            {fb.retry && <p className="mt-1 text-muted text-sm">Fix it and submit again.</p>}
          </div>
        )}

        {cur.sheet && !closed && (
          <div className="anim-rise flex flex-col gap-3 border-t border-line pt-5">
            <p className="text-muted">
              {support === 'open' ? 'Work through it one step at a time.' : 'Step by step.'} “Show me” on a step costs 1 point.
            </p>
            <Walkthrough key={idx} ex={explain(ex.input, ex.from, ex.to)} worksheet onShow={() => setCur((c) => ({ ...c, shown: c.shown + 1 }))} />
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
  const nextId = lesson && ORDER[ORDER.indexOf(lesson.id) + 1]
  const nextLesson = LESSONS.find((l) => l.id === nextId)
  const message = !lesson
    ? correct >= 8
      ? 'Great mixing. You can pick the right method without being told which one.'
      : 'Mixed rounds are harder: you have to choose the method yourself. Each round leans towards the lessons you find tricky.'
    : correct === 10
      ? 'A perfect round. You’ve really got this method.'
      : passed
        ? 'Lesson complete! A few slips, but the method is clearly in place.'
        : correct >= 4
          ? `You’re getting there. Get ${PASS_MARK} right to complete the lesson. Rewatching an example often helps.`
          : 'This method needs a bit more time. Go through the examples again, then try a new round.'
  const celebrate = lesson ? passed : correct >= 8

  return (
    <div className="anim-rise rounded-2xl bg-card border border-line p-6 sm:p-8 flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <span className={`relative rounded-2xl p-3 ${celebrate ? 'bg-good-soft text-good anim-pop' : 'bg-oct-soft text-oct'}`}>
          {celebrate && <span className="anim-burst absolute inset-0 rounded-2xl border-2 border-good" aria-hidden />}
          {celebrate ? <PartyPopper size={30} /> : <Trophy size={30} />}
        </span>
        <div>
          {celebrate && <p className="text-good font-semibold">{lesson ? 'Lesson complete' : 'Review mastered'}</p>}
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
              <N value={l.input} base={l.from} /> = <N value={l.answer} base={l.to} />
            </span>
            <span className="ml-auto text-sm text-muted">+{l.points}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        <Button variant={passed && nextLesson ? 'ghost' : 'primary'} onClick={onRestart}>
          <RotateCcw size={18} /> {lesson ? 'Try a new round' : 'Another review'}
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
