import { useCallback, useLayoutEffect, useState } from 'react'
import { InvitationCover } from './components/InvitationCover'
import { InvitationHero, Blessing, Note, Closing } from './components/Stationery'
import { Countdown, Celebrations } from './components/Details'
import { VenueMap } from './components/VenueMap'
import { rememberOpening, skipCover } from './opening'
import { selectedVenue } from './data/venues'
import { mountMotion } from './motion'

export default function App() {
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
    return () => window.removeEventListener('hashchange', focusDestination)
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
      <InvitationHero/>
      <div className="spread">
        <Blessing/>
        <Note/>
        <Countdown/>
        <Celebrations/>
        <VenueMap/>
        <Closing replay={replay}/>
      </div>
    </main>
  </>
}
