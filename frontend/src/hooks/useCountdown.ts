import { useState, useEffect } from 'react'
import { getRemainingTime } from '@/lib/utils'

export function useCountdown(endTime: string | null) {
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [isExpired, setIsExpired] = useState<boolean>(false)

  useEffect(() => {
    if (!endTime) return

    const updateCountdown = () => {
      const remaining = getRemainingTime(endTime)
      setTimeRemaining(remaining)
      setIsExpired(remaining <= 0)
    }

    updateCountdown()

    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [endTime])

  return { timeRemaining, isExpired }
}
