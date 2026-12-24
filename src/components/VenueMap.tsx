import { useEffect, useRef, useState } from 'react'
import { wedding, type Celebration } from '../data/wedding'
import { calendarEligible } from '../data/timing'
import { mapHash, selectedVenue, shortDate } from '../data/venues'
import { CalendarLink, Directions, EventDate } from './Details'
import { Icon } from './Ornaments'
import type { Chart } from './streetMap'

// A north-up diagram using the same property coordinates as the street map.
function VenueDiagram({ selected, choose }: { selected?: Celebration; choose: (e: Celebration) => void }) {
  const points = wedding.events.flatMap(event => event.venue.coordinates
    ? [{ event, lat:event.venue.coordinates[0], lon:event.venue.coordinates[1] }] : [])
  if (points.length < 2) return <p className="unavailable">Open your venue in Google Maps.</p>
  const centre = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2
  const lat = centre(points.map(p => p.lat))
  const lon = centre(points.map(p => p.lon))
  const k = Math.cos(lat * Math.PI / 180)
  const span = Math.max(.0001, ...points.map(p => Math.max(Math.abs(p.lon - lon) * k, Math.abs(p.lat - lat))))
  return <div className="unavailable diagram" role="group" aria-label="Relative venue locations in Karachi">
    <div className="plot">
      <svg className="compass" aria-hidden="true" viewBox="0 0 48 70" fill="none" stroke="currentColor">
        <path d="M20 14V3l8 11V3M24 20l8 25-8-4-8 4ZM24 41v23M8 42h8m16 0h8"/>
        <circle cx="24" cy="42" r="16" strokeWidth=".6"/>
      </svg>
      {points.map(p => <button type="button" key={p.event.id} aria-pressed={selected===p.event}
        style={{ left: 50 + 23 * (p.lon - lon) * k / span + '%', top: 50 + 38 * (lat - p.lat) / span + '%' }}
        onClick={() => choose(p.event)}>
        <Icon name={p.event.id==='barat'?'lantern':'jasmine'}/>
        {p.event.name}
      </button>)}
    </div>
    <p>Relative locations · Open directions for the route</p>
  </div>
}

function Address({ event }: { event: Celebration }) {
  const [message, setMessage] = useState('Copy address')
  const address = useRef<HTMLElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(event.venue.address)
      setMessage('Address copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(address.current!)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      setMessage('Select Copy to finish')
    }
  }
  return <div className="place">
    {!onlyVenue && <><p className="subtitle">{event.name}</p>
      <h3>{event.venue.name}</h3><EventDate event={event}/></>}
    <address ref={address}>{event.venue.address}</address>
    <Directions event={event} full={!onlyVenue}/>
    {onlyVenue && <CalendarLink event={event}/>} 
    {typeof window !== 'undefined' && <button onClick={copy} aria-live="polite">{message}</button>}
  </div>
}

export function VenueMap({ staticOnly = false }: { staticOnly?: boolean }) {
  if (!wedding.events.length) return null
  return <Atlas staticOnly={staticOnly}/>
}

const onlyVenue = wedding.events.length === 1 ? wedding.events[0] : undefined

function Atlas({ staticOnly }: { staticOnly: boolean }) {
  const [event, setEvent] = useState(() => onlyVenue ?? (staticOnly ? undefined : selectedVenue(location.hash)))
  const addressOnly = !!event && !event.venue.coordinates
  const [status, setStatus] = useState<'loading'|'ready'|'failed'>('loading')
  const [exploring, setExploring] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [canExpand, setCanExpand] = useState(() => !staticOnly && document.fullscreenEnabled)
  const expandButton = useRef<HTMLButtonElement>(null)
  const mount = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const chart = useRef<Chart | null>(null)

  // Refit only after React restores the map container following address-only mode.
  useEffect(() => {
    if (onlyVenue) return
    if (addressOnly) {
      chart.current?.explore(false)
      return
    }
    const frame = requestAnimationFrame(() => chart.current?.show(event))
    return () => cancelAnimationFrame(frame)
  }, [event, addressOnly])

  function choose(next?: Celebration) {
    const hash = mapHash(next)
    if (location.hash !== hash) history.pushState(null, '', hash)
    if (next && !next.venue.coordinates) setExploring(false)
    setEvent(next)
    if (onlyVenue) chart.current?.show(next)
  }

  useEffect(() => {
    const sync = () => {
      const next = onlyVenue ?? selectedVenue(location.hash)
      if (next && !next.venue.coordinates) setExploring(false)
      setEvent(next)
      if (onlyVenue) chart.current?.show(next)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    const node = host.current
    if (!node) return
    let disposed = false
    let failed = false
    let timer: ReturnType<typeof setTimeout>
    const unavailable = () => {
      if (disposed || failed) return
      failed = true
      if (document.fullscreenElement === mount.current) void document.exitFullscreen()
      clearTimeout(timer)
      chart.current?.remove()
      chart.current = null
      setStatus('failed')
    }
    const start = async () => {
      observer?.disconnect()
      if (location.protocol === 'file:') return unavailable()
      timer = setTimeout(unavailable, 12000)
      try {
        const { createMap } = await import('./streetMap')
        if (disposed || failed) return
        chart.current = createMap(node, onlyVenue ?? selectedVenue(location.hash), choose, () => {
          clearTimeout(timer)
          if (!disposed && !failed) setStatus('ready')
        }, unavailable)
      } catch { unavailable() }
    }
    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(entries => {
          if (entries.some(e => e.isIntersecting)) void start()
        }, { rootMargin: '240px' }) : null
    if (observer) observer.observe(node)
    else void start()
    return () => {
      disposed = true
      clearTimeout(timer)
      observer?.disconnect()
      chart.current?.remove()
      chart.current = null
    }
  }, [])

  useEffect(() => {
    const syncExpansion = () => {
      const open = document.fullscreenElement === mount.current
      setExpanded(open)
      if (!open) expandButton.current?.focus({ preventScroll: true })
    }
    document.addEventListener('fullscreenchange', syncExpansion)
    return () => document.removeEventListener('fullscreenchange', syncExpansion)
  }, [])

  async function expand() {
    try {
      if (expanded) await document.exitFullscreen()
      else await mount.current?.requestFullscreen()
    } catch { setCanExpand(false) }
  }

  function toggle() {
    chart.current?.explore(!exploring)
    setExploring(!exploring)
  }

  return <section className="atlas ivory" id="venue" tabIndex={-1} aria-labelledby="atlas-title">
    {wedding.events.map(e => <span className="map-anchor" id={'map-' + e.id} key={e.id}/>)}
    {onlyVenue ? <>
      <span id={onlyVenue.id + '-venue'} className="map-anchor"/>
      <p className="subtitle">{onlyVenue.name} venue</p>
      <h2 id="atlas-title">{onlyVenue.venue.name}</h2>
      <EventDate event={onlyVenue}/>
    </> : <>
      <h2 id="atlas-title">Join us in Karachi</h2>
      {(staticOnly || event) && <p>{staticOnly ? 'Open a venue in Google Maps.' : 'Choose a celebration for directions.'}</p>}
    </>}
    {!onlyVenue && !event && !staticOnly && <p className="map-key">Barat and Valima are marked on the map. Nikah directions use the written address.</p>}
    {!staticOnly && !onlyVenue && <div className="map-tabs" role="group" aria-label="Venue selection">
      <button aria-pressed={!event} onClick={() => choose()} aria-label="Show all venues">All<span> venues</span></button>
      {wedding.events.map(e => <button key={e.id} aria-pressed={event === e} onClick={() => choose(e)}
        aria-label={e.name + ' · ' + shortDate(e)}>
        <Icon name={e.id === 'barat' ? 'lantern' : 'jasmine'}/>{e.name}<span> · {shortDate(e)}</span>
      </button>)}
    </div>}
    {onlyVenue && <span hidden className="marker-source"><Icon name={onlyVenue.id === 'barat' ? 'lantern' : 'jasmine'}/></span>}
    <div className="map-layout">
      {!staticOnly && (!onlyVenue || onlyVenue.venue.coordinates) && <div className="mount" data-status={status} ref={mount} hidden={status === 'failed' || addressOnly}>
        <div className="street" ref={host} aria-label="Karachi venue map"/>
        {status === 'loading' && <p className="loading">Loading the map…</p>}
        {status === 'ready' && <div className="map-tools">
          <button aria-pressed={exploring} onClick={toggle}>{exploring ? 'Finish exploring' : 'Explore map'}</button>
          <button onClick={() => chart.current?.show(event)}>Recenter</button>
          {canExpand && <button ref={expandButton} onClick={expand} aria-label={expanded ? 'Close expanded map' : 'Expand map'}>{expanded ? 'Close' : 'Expand'}</button>}
        </div>}
      </div>}
      {!addressOnly && status === 'failed' && <VenueDiagram selected={event} choose={choose}/>}
      <div className="locations" key={event?.id ?? 'both'}>
        <span role="status" className="sr-only">{event?.venue.name ?? 'All venues'}</span>
        {(event ? [event] : wedding.events).map(e => <Address key={e.id} event={e}/>)}
        {!onlyVenue && event && <button className="both" onClick={() => choose()}>Show all venues</button>}
      </div>
    </div>
    {!onlyVenue && <div className="calendar-set">
      <CalendarLink/>
      <small>{wedding.events.filter(calendarEligible).map(e => e.name).join(' · ')}</small>
    </div>}
  </section>
}
