type ProgressRingProps = {
  done: number
  total: number
}

const RADIUS = 23
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function ProgressRing({ done, total }: ProgressRingProps) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)
  const offset = CIRCUMFERENCE * (1 - percent / 100)

  return (
    <div
      className="progress"
      role="img"
      aria-label={`Выполнено ${done} из ${total}, это ${percent} процентов`}
    >
      <svg viewBox="0 0 56 56" className="progress-svg">
        <defs>
          <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff9a76" />
            <stop offset="52%" stopColor="#ff4d8d" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <circle className="progress-track" cx="28" cy="28" r={RADIUS} />
        <circle
          className="progress-value"
          cx="28"
          cy="28"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="progress-number">
        {percent}
        <span className="progress-sign">%</span>
      </span>
    </div>
  )
}
