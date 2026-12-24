import { useCallback, useLayoutEffect, useState } from 'react'
import { InvitationTime, useInvitationClock } from './useInvitationClock'
import { InvitationCover } from './components/InvitationCover'
import { InvitationHero, Blessing, Note, Closing } from './components/Stationery'
import { Countdown, Celebrations } from './components/Details'
import { VenueMap } from './components/VenueMap'
import { rememberOpening, skipCover } from './opening'
import { selectedVenue } from './data/venues'
import { single } from './data/wedding'
import { scrollMode } from './scrollMode'
import { mountMotion } from './motion'

export default function App() {
  const time = useInvitationClock()
  const [covered, setCovered] = useState(() => !skipCover())
  const [cleared, setCleared] = useState(false)
  const release = useCallback(() => setCleared(true), [])
  useLayoutEffect(mountMotion, [])

  useLayoutEffect(() => {
    if (covered) return
    const focusDestination = () => {
      const id = selectedVenue(location.hash) ? 'venue' : location.hash.slice(1)
      const target = document.getElementById(id)
      if (target) {
        target.scrollIntoView()
        target.focus({ preventScroll: true })
      } else if (!document.activeElement?.closest('main')) {
        document.getElementById('couple')?.focus({ preventScroll: true })
      }
    }
    focusDestination()
    window.addEventListener('hashchange', focusDestination)
    // Reusing the current fragment does not fire hashchange.
    function repeat(e: MouseEvent) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      const link = e.target instanceof Element && e.target.closest('a[href^="#"]')
      if (link && link.getAttribute('href') === location.hash) {
        e.preventDefault()
        focusDestination()
      }
    }
    if (!single) document.addEventListener('click', repeat)
    return () => {
      window.removeEventListener('hashchange', focusDestination)
      document.removeEventListener('click', repeat)
    }
  }, [covered])

  function replay() {
    history.replaceState(null, '', location.pathname + location.search)
    setCleared(false)
    setCovered(true)
  }

  return <>
    {covered && <InvitationCover onClear={release} onFinish={() => {
      rememberOpening()
      setCovered(false)
    }} />}
    <main inert={covered && !cleared}>
      <InvitationTime.Provider value={time}>
        <InvitationHero/>
        <div className="spread">
          <Blessing/>
          <Note/>
          {scrollMode && <div className="dusk" aria-hidden="true"><i/></div>}
          <Countdown/>
          <Celebrations/>
          <VenueMap/>
          <Closing replay={replay}/>
        </div>
      </InvitationTime.Provider>
    </main>
  </>
}
