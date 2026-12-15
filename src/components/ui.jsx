import { Link } from 'react-router-dom'

const VARIANTS = {
  primary: 'bg-ink text-white hover:bg-ink/85 disabled:bg-line disabled:text-muted',
  ghost: 'bg-transparent text-ink border border-line hover:bg-card disabled:opacity-40',
  soft: 'bg-bin-soft text-bin hover:bg-bin/15',
}

export function Button({ variant = 'primary', className = '', to, ...props }) {
  const cls = `inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 font-medium transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`
  return to ? <Link to={to} className={cls} {...props} /> : <button className={cls} {...props} />
}

export function Bar({ value, max, className = '', color = 'var(--color-dec)' }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  return (
    <div className={`h-2.5 rounded-full bg-line/70 overflow-hidden ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}
