import { createContext, useContext, useEffect, useReducer, useState } from 'react'
import { Zap, ToggleRight, Compass, Hash, Target, Flame, Flag, GraduationCap, Award, Gauge, Shuffle } from 'lucide-react'
import { LESSONS } from '../data/lessons.js'

const KEY = 'basecamp-progress-v1'
const EMPTY = { points: 0, attempts: 0, correct: 0, done: 0, lessons: {}, badges: [], streak: { count: 0, last: null }, mistakes: {}, review: {}, basics: false }

const completed = (s, id) => !!s.lessons[id]?.completed
const countDone = (s, pred) => LESSONS.filter((l) => pred(l) && completed(s, l.id)).length

export const BADGES = [
  { id: 'first', name: 'First conversion', desc: 'Get your first exercise right.', icon: Zap, test: (s) => s.correct >= 1 },
  { id: 'binary', name: 'Binary beginner', desc: 'Complete Binary → Decimal and Decimal → Binary.', icon: ToggleRight, test: (s) => completed(s, 'bin-to-dec') && completed(s, 'dec-to-bin') },
  { id: 'octal', name: 'Octal explorer', desc: 'Complete 3 lessons that use octal.', icon: Compass, test: (s) => countDone(s, (l) => l.from === 8 || l.to === 8) >= 3 },
  { id: 'hex', name: 'Hexadecimal master', desc: 'Complete all 6 lessons that use hex.', icon: Hash, test: (s) => countDone(s, (l) => l.from === 16 || l.to === 16) === 6 },
  { id: 'basics', name: 'Number sense', desc: 'Finish “How numbers work”.', icon: Gauge, test: (s) => s.basics },
  { id: 'perfect', name: 'Perfect score', desc: 'Get 10 out of 10 in a practice round.', icon: Target, test: (s) => Object.values(s.lessons).some((l) => l.perfect) },
  { id: 'mixer', name: 'Mix master', desc: 'Score 8 or more in a mixed review.', icon: Shuffle, test: (s) => (s.review.best || 0) >= 8 },
  { id: 'streak', name: 'Three in a row', desc: 'Practise on 3 days in a row.', icon: Flame, test: (s) => s.streak.count >= 3 },
  { id: 'century', name: '100 points', desc: 'Collect 100 points.', icon: Award, test: (s) => s.points >= 100 },
  { id: 'halfway', name: 'Halfway there', desc: 'Complete 6 lessons.', icon: Flag, test: (s) => countDone(s, () => true) >= 6 },
  { id: 'graduate', name: 'Number systems graduate', desc: 'Complete all 12 lessons.', icon: GraduationCap, test: (s) => countDone(s, () => true) === 12 },
]

export const PASS_MARK = 7 // correct answers out of 10 to complete a lesson

const day = (d = new Date()) => d.toISOString().slice(0, 10)

function withLesson(s, id, patch) {
  return { ...s, lessons: { ...s.lessons, [id]: { ...s.lessons[id], ...patch(s.lessons[id] || {}) } } }
}

function reducer(s, a) {
  switch (a.type) {
    case 'intro':
      return withLesson(s, a.id, () => ({ intro: true }))
    case 'example':
      return withLesson(s, a.id, (l) => ({ examples: [...new Set([...(l.examples || []), a.index])] }))
    case 'attempt': {
      const next = { ...s, attempts: s.attempts + 1 }
      // count wrong answers per lesson so mixed review can focus on weak spots
      if (!a.correct) return { ...next, mistakes: { ...s.mistakes, [a.lessonId]: (s.mistakes[a.lessonId] || 0) + 1 } }
      const today = day()
      const yesterday = day(new Date(Date.now() - 864e5))
      const count = s.streak.last === today ? s.streak.count : s.streak.last === yesterday ? s.streak.count + 1 : 1
      return { ...next, streak: { count, last: today } }
    }
    case 'exercise': // finished one exercise (solved or revealed)
      return withLesson({ ...s, done: s.done + 1, correct: s.correct + (a.correct ? 1 : 0), points: s.points + a.points }, a.id, (l) => ({ started: true, ...l }))
    case 'finish':
      return withLesson(s, a.id, (l) => ({
        best: Math.max(l.best || 0, a.score),
        rounds: (l.rounds || 0) + 1,
        completed: l.completed || a.score >= PASS_MARK,
        perfect: l.perfect || a.score === 10,
      }))
    case 'review':
      return { ...s, review: { best: Math.max(s.review.best || 0, a.score), rounds: (s.review.rounds || 0) + 1 } }
    case 'basics':
      return { ...s, basics: true }
    case 'reset':
      return EMPTY
    default:
      return s
  }
}

// Award any badges the new state has earned.
function withBadges(s) {
  const earned = BADGES.filter((b) => !s.badges.includes(b.id) && b.test(s)).map((b) => b.id)
  return earned.length ? { ...s, badges: [...s.badges, ...earned], fresh: earned } : { ...s, fresh: [] }
}

function load() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) } // new keys get defaults for older saves
  } catch {
    return EMPTY
  }
}

const Ctx = createContext(null)

export function ProgressProvider({ children }) {
  const [state, dispatch] = useReducer((s, a) => withBadges(reducer(s, a)), undefined, load)
  const [toast, setToast] = useState([])

  useEffect(() => {
    const { fresh, ...rest } = state
    localStorage.setItem(KEY, JSON.stringify(rest))
    if (fresh?.length) setToast(fresh)
  }, [state])

  return <Ctx.Provider value={{ state, dispatch, toast, clearToast: () => setToast([]) }}>{children}</Ctx.Provider>
}

export const useProgress = () => useContext(Ctx)

// "not started" | "in progress" | "completed"
export function lessonStatus(l) {
  if (!l) return 'new'
  if (l.completed) return 'done'
  return l.intro || l.examples?.length || l.started ? 'started' : 'new'
}
