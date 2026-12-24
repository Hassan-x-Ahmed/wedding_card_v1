import { createContext, useEffect, useState } from 'react'
import { invitationCountdown } from './data/timing'

export const InvitationTime = createContext<ReturnType<typeof invitationCountdown>>(null)

export function useInvitationClock() {
  const [value, setValue] = useState(() => invitationCountdown(Date.now()))
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const update = () => {
      clearTimeout(timer)
      const now = Date.now()
      const next = invitationCountdown(now)
      setValue(next)
      if (next) timer = setTimeout(update, 60000 - now % 60000)
    }
    document.addEventListener('visibilitychange', update)
    window.addEventListener('pageshow', update)
    update()
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('pageshow', update)
    }
  }, [])
  return value
}
