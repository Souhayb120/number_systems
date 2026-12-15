import { Link } from 'react-router-dom'
import { ArrowLeft, Lock } from 'lucide-react'
import { LESSONS } from '../data/lessons.js'
import { useProgress } from '../state/progress.jsx'
import Practice from '../components/Practice.jsx'
import { Button } from '../components/ui.jsx'

export const REVIEW_UNLOCK = 3 // completed lessons needed

/** Mixed practice across completed lessons. The student has to pick the method themselves. */
export default function Review() {
  const { state } = useProgress()
  const done = LESSONS.filter((l) => state.lessons[l.id]?.completed).length
  return (
    <div className="flex flex-col gap-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-muted hover:text-ink w-fit">
        <ArrowLeft size={16} /> All lessons
      </Link>
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold">Mixed review</h1>
        <p className="text-muted">10 exercises from the lessons you’ve completed, with more from the ones you found tricky. Choosing the method is part of the challenge.</p>
      </div>
      {done >= REVIEW_UNLOCK ? (
        <Practice />
      ) : (
        <div className="rounded-2xl bg-card border border-line p-6 sm:p-8 flex flex-col items-start gap-4">
          <Lock className="text-muted" />
          <p className="text-lg">
            Complete {REVIEW_UNLOCK} lessons to unlock mixed review. You’ve completed {done}.
          </p>
          <Button to="/">Choose a lesson</Button>
        </div>
      )}
    </div>
  )
}
