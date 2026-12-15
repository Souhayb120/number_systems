import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Eye, Check } from 'lucide-react'
import { StepVisual } from './Visuals.jsx'
import { N } from './Tiles.jsx'
import AnswerInput from './AnswerInput.jsx'
import { isCorrect, normalize } from '../lib/answer.js'
import { SYSTEMS } from '../data/lessons.js'
import { Button } from './ui.jsx'

/**
 * Guided conversion: one step at a time, the student tries each step before it is revealed.
 * worksheet: used inside Practice. Stops before the final answer (the student types that in the
 * main answer box) and reports each "Show me" through onShow so it can cost a point.
 */
export default function Walkthrough({ ex, onFinish, finishLabel = 'Finish example', worksheet = false, onShow }) {
  const steps = worksheet ? ex.steps.slice(0, -1) : ex.steps
  const [i, setI] = useState(0)
  const [resolved, setResolved] = useState({}) // step index -> 'solved' | 'shown'
  const [value, setValue] = useState('')
  const [msg, setMsg] = useState(null)
  const nextRef = useRef(null)

  const step = steps[i]
  const waiting = step.ask && !resolved[i]
  const reveal = waiting ? (steps[i - 1]?.reveal ?? {}) : step.reveal
  const last = i === steps.length - 1

  // After a step is solved, Enter moves on.
  useEffect(() => {
    if (resolved[i]) nextRef.current?.focus()
  }, [resolved, i])

  const go = (to) => {
    setI(to)
    setValue('')
    setMsg(null)
  }
  const check = (e) => {
    e.preventDefault()
    const n = normalize(value, step.ask.base, { keepZeros: true })
    if (n.error) return setMsg({ bad: true, text: n.error })
    if (isCorrect(value, step.ask.answer, step.ask.base, step.ask.exact)) {
      setResolved({ ...resolved, [i]: 'solved' })
      setMsg({ text: 'Exactly right.' })
    } else setMsg({ bad: true, text: `Not quite. Have another go, or tap “Show me”${worksheet ? ' (costs 1 point)' : ''}.` })
  }
  const show = () => {
    setResolved({ ...resolved, [i]: 'shown' })
    onShow?.()
  }

  return (
    <div className="flex flex-col gap-4">
      {!worksheet && (
        <p className="text-lg">
          Convert <N value={ex.input} base={ex.from} /> to {SYSTEMS[ex.to].name.toLowerCase()}.
        </p>
      )}

      {/* On phones the visual stays on screen while the keypad is open. */}
      <div className={worksheet ? '' : 'sticky top-16 z-[5] sm:static'}>
        <StepVisual ex={ex} reveal={reveal} />
      </div>

      <div className="rounded-2xl bg-card border border-line p-5 flex flex-col gap-3" aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-semibold text-lg">{step.title}</h3>
          <span className="text-sm text-muted shrink-0">
            Step {i + 1} of {steps.length}
          </span>
        </div>

        {waiting ? (
          <form onSubmit={check} className="flex flex-col gap-3">
            <p className="text-muted">Your turn: {step.ask.prompt}</p>
            <div className="flex flex-wrap items-start gap-2">
              <AnswerInput id={`ask-${i}`} label={step.ask.prompt} value={value} onChange={setValue} base={step.ask.base} size="md" autoFocus={!worksheet || i > 0} />
              <div className="flex gap-2">
                <Button type="submit">
                  <Check size={18} /> Check
                </Button>
                <Button type="button" variant="ghost" onClick={show}>
                  <Eye size={18} /> Show me
                </Button>
              </div>
            </div>
            {msg && <p className={msg.bad ? 'text-warn' : 'text-good'}>{msg.text}</p>}
          </form>
        ) : (
          <div className="anim-rise flex flex-col gap-2">
            {msg && !msg.bad && <p className="text-good font-medium">{msg.text}</p>}
            <p className="leading-relaxed">{step.text}</p>
          </div>
        )}
      </div>

      <div className="flex justify-between gap-2">
        <Button variant="ghost" disabled={i === 0} onClick={() => go(i - 1)}>
          <ChevronLeft size={18} /> Back
        </Button>
        {!last ? (
          <Button ref={nextRef} disabled={waiting} onClick={() => go(i + 1)}>
            Next step <ChevronRight size={18} />
          </Button>
        ) : worksheet ? (
          !waiting && <p className="self-center font-medium text-good">Now type the final answer in the box above.</p>
        ) : (
          <Button ref={nextRef} disabled={waiting} onClick={onFinish}>
            {finishLabel} <ChevronRight size={18} />
          </Button>
        )}
      </div>
    </div>
  )
}
