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

    const interval = diff < 60 * 60 * 1000 ? 10_000
      : diff < 24 * 60 * 60 * 1000 ? 60_000
      : 60 * 60 * 1000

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
