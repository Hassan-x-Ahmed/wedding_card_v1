import { useEffect, useState } from 'react'
import { directions, eventTime, longDate, wedding, type Celebration } from '../data/wedding'
import { countdown, calendar } from '../data/timing'
import { mapHash } from '../data/venues'
import { Bouquet, Divider } from './Engraving'
import { Chandelier, Icon } from './Ornaments'

export function Countdown() {
  const [value, setValue] = useState(() => countdown(Date.now()))
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const update = () => {
      clearTimeout(timer)
      const now = Date.now()
      const next = countdown(now)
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
  if (!value) return null
  const { event, remaining } = value
  return <section className="countdown stock" aria-label="Wedding countdown">
    <div className="gold-rule" aria-hidden="true"/>
    <h2>{remaining ? 'Until we celebrate together' : 'The ' + event.name + ' is underway'}</h2>
    {remaining && <h3>Counting down to the {event.name}</h3>}
    {remaining ? <div>{Object.entries(remaining).map(([unit, n]) =>
      <p key={unit}><span>{String(n).padStart(2, '0').split('').map((digit, i) =>
        <b key={i + '-' + digit}>{digit}</b>)}</span>{unit}</p>)}</div> :
      <Directions event={event}/>}
    <Divider/>
  </section>
}

export function Directions({ event, full = false }: { event: Celebration; full?: boolean }) {
  const label = 'Directions to ' + event.venue.name
  return <a className="action primary" aria-label={label} href={directions(event)} target="_blank" rel="noopener noreferrer">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M12 22Q-2 7 8 3a9 9 0 0 1 8 0Q26 7 12 22Z"/><circle cx="12" cy="9" r="3"/>
    </svg>
    {full ? label : 'Get directions'}
  </a>
}

export function EventDate({ event }: { event: Celebration }) {
  const start = event.schedule[0].start
  return <div className="event-date">
    <time dateTime={start}>{longDate(start)}</time>
    <div><time dateTime={start}>{eventTime(start)}</time>
      {event.end && <> – <time dateTime={event.end}>{eventTime(event.end)}</time></>} · {wedding.city}</div>
  </div>
}

function EventSchedule({ event }: { event: Celebration }) {
  return <section className="schedule" aria-label={event.name + ' schedule'}>
    <ol>{event.schedule.map(({ name, start, room, symbol }) =>
      <li key={name} data-icon={symbol}>
        <time dateTime={start}>{eventTime(start)}</time>
        <span><Icon name={symbol}/></span><i className="thread" aria-hidden="true"/>
        <div><h4>{name}</h4>{room && <p>{room}</p>}</div>
      </li>)}</ol>
  </section>
}

function Venue({ event }: { event: Celebration }) {
  const [ics] = useState(() => calendar(event, Date.now()))
  return <section className="venue" id={event.id + '-venue'} tabIndex={-1} aria-label={event.name + ' venue'}>
    <div className="gold-rule" aria-hidden="true"/>
    <p className="subtitle">{event.name} venue</p>
    <h3>{event.venue.name}</h3>
    <address>{event.venue.address}</address>
    <div className="actions">
      <Directions event={event}/>
      <div><a href={mapHash(event)} aria-label={'View ' + event.name + ' on map'}>View on map</a>
        {ics && <a aria-label={'Add ' + event.name + ' to calendar'} download={event.id + '.ics'} href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics)}>Add to calendar</a>}
      </div>
    </div>
  </section>
}

export function Celebrations() {
  return <section id="events" tabIndex={-1} aria-label="Wedding events">
    {wedding.events.map(event => <article key={event.id} id={event.id} tabIndex={-1}
      className={event.id === 'barat' ? 'stock' : 'ivory'}>
      {event.id === 'barat' ? <><Chandelier/><Chandelier small/></> :
        <><Bouquet className="top"/><Bouquet className="top mirror"/></>}
      <h2>{event.name}</h2>
      <p className="mood">{event.id === 'barat' ? 'An evening of celebration' : 'An afternoon of love and gratitude'}</p>
      <EventDate event={event}/>
      <div className="facing">
        <figure className="event-art">
          <img className="event-couple" width="720" height="900" loading="lazy" decoding="async"
            src={event.id === 'barat' ? import.meta.env.BASE_URL + 'barat.webp' : import.meta.env.BASE_URL + 'valima.webp'}
            alt={event.id === 'barat'
              ? 'Ammar and Areej walking arm in arm in a black sherwani and crimson lehenga'
              : 'Ammar in a navy suit beside Areej in a blush-pink lehenga holding a small bouquet'}/>
        </figure>
        <EventSchedule event={event}/>
        <Venue event={event}/>
      </div>
      <Divider/>
      {event.id === 'barat' && <div className="daybreak" aria-hidden="true">
        <div className="gold-rule"/>
        <svg viewBox="0 0 60 128" fill="none" stroke="currentColor">
          <path d="M30 0C12 28 48 61 30 89Q26 98 30 128M27 35Q8 33 7 14Q25 21 27 35ZM32 50Q51 47 52 28Q35 35 32 50ZM35 69Q12 67 10 45Q31 54 35 69ZM30 90Q48 88 51 68Q34 75 30 90Z"/>
        </svg>
      </div>}
    </article>)}
  </section>
}
