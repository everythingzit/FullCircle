import { useState, useEffect } from 'react'
import { formatTimeRemaining } from '../../lib/utils'

interface CountdownTimerProps {
  endsAt: string
  className?: string
}

export default function CountdownTimer({ endsAt, className }: CountdownTimerProps) {
  const [label, setLabel] = useState(() => formatTimeRemaining(endsAt))

  useEffect(() => {
    const diff = new Date(endsAt).getTime() - Date.now()
    const interval = diff < 60 * 60 * 1000 ? 10_000 : 60_000

    const id = setInterval(() => {
      setLabel(formatTimeRemaining(endsAt))
    }, interval)

    return () => clearInterval(id)
  }, [endsAt])

  return <span className={className}>{label}</span>
}
