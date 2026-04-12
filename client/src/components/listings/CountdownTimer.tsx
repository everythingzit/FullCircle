import { useState, useEffect, useRef } from 'react'
import { formatTimeRemaining } from '../../lib/utils'

interface CountdownTimerProps {
  endsAt: string
  className?: string
  onExpire?: () => void
}

export default function CountdownTimer({ endsAt, className, onExpire }: CountdownTimerProps) {
  const [label, setLabel] = useState(() => formatTimeRemaining(endsAt))
  const onExpireRef = useRef(onExpire)
  const firedRef = useRef(false)

  useEffect(() => { onExpireRef.current = onExpire }, [onExpire])

  useEffect(() => {
    firedRef.current = false

    const diff = new Date(endsAt).getTime() - Date.now()

    if (diff <= 0) {
      if (!firedRef.current) {
        firedRef.current = true
        onExpireRef.current?.()
      }
      return
    }

    const interval = diff < 5 * 60 * 1000 ? 1_000       // < 5 min  → every second
      : diff < 60 * 60 * 1000 ? 10_000                  // < 1 hour → every 10s
      : diff < 24 * 60 * 60 * 1000 ? 60_000             // < 1 day  → every minute
      : 60 * 60 * 1000                                   // else     → every hour

    const id = setInterval(() => {
      setLabel(formatTimeRemaining(endsAt))
      const remaining = new Date(endsAt).getTime() - Date.now()
      if (remaining <= 0 && !firedRef.current) {
        firedRef.current = true
        onExpireRef.current?.()
        clearInterval(id)
      }
    }, interval)

    return () => clearInterval(id)
  }, [endsAt])

  return <span className={className}>{label}</span>
}
