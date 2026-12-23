import { useEffect, useState, type CSSProperties } from 'react'
import { directions, eventTime, longDate, single, wedding, type Celebration } from '../data/wedding'
import { invitationCountdown, calendar } from '../data/timing'
import { mapHash } from '../data/venues'
import { Bouquet, Divider } from './Engraving'
import { Chandelier, Icon } from './Ornaments'

export function Countdown() {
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
  if (!value) return null
  if (value.kind === 'date') return <section className="countdown stock" aria-label="Nikah countdown">
    <div className="gold-rule" aria-hidden="true"/>
    <h2>{value.days ? wedding.copy.countdown : 'Today is our Nikah'}</h2>
    {!single && value.days > 0 && <h3>Nikah</h3>}
    {value.days > 0 && <div><p><span>{value.days}</span>{value.days === 1 ? 'Day' : 'Days'}</p></div>}
    <Divider/>
  </section>
  const { event, remaining } = value
  return <section className="countdown stock" aria-label="Wedding countdown">
    <div className="gold-rule" aria-hidden="true"/>
    <h2>{remaining ? wedding.copy.countdown : 'The ' + event.name + ' is underway'}</h2>
    {!single && remaining && <h3>{event.name}</h3>}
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

export function CalendarLink({ event }: { event?: Celebration }) {
  const [ics] = useState(() => calendar(event ?? wedding.events, Date.now()))
  if (!ics) return null
  return <a className="calendar-link" aria-label={event ? 'Add ' + event.name + ' to calendar' : undefined}
    download={(event?.id ?? 'celebrations') + '.ics'} href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics)}>
    {event ? 'Add to calendar' : 'Add confirmed events to calendar'}
  </a>
}

function Venue({ event }: { event: Celebration }) {
  if (single) return null
  return <section className="venue" id={event.id + '-venue'} tabIndex={-1} aria-label={event.name + ' venue'}>
    <div className="gold-rule" aria-hidden="true"/>
    <h3>{event.venue.name}</h3>
    <div className="actions">
      <Directions event={event}/>
      <div><a href={mapHash(event)} aria-label={'View ' + event.name + ' on map'}>View on map</a>
        <CalendarLink event={event}/>
      </div>
    </div>
  </section>
}

export function Celebrations() {
  return <section id="events" tabIndex={-1} aria-label="Wedding events">
    {wedding.nikah && <article id="nikah" className="ivory" tabIndex={-1}>
      <Bouquet className="top"/><Bouquet className="top mirror"/>
      <svg className="nikah-arch" viewBox="0 0 220 110" fill="none" stroke="currentColor" aria-hidden="true">
        <path pathLength="1" d="M10 100H210M44 100V78Q44 65 56 64Q69 65 69 78V100M151 100V78Q151 65 164 64Q176 65 176 78V100"/>
        <path pathLength="1" d="M74 100V62H146V100M71 58H149M75 55C60 30 99 32 110 12C121 32 160 30 145 55ZM110 12V6"/>
        <path pathLength="1" d="M90 100V86Q90 75 110 68Q130 75 130 86V100M82 55Q72 38 110 17Q148 38 138 55"/>
        {[30, 190].map(x => <g key={x} transform={'translate(' + x + ' 0)'}>
          <path pathLength="1" d="M-5 100L-3 51H3L5 100M-7 51H7M-5 47Q-8 42 0 35Q8 42 5 47ZM0 35V29M-6 73H6"/>
          <circle cy="28" r="1.3"/>
        </g>)}
        <path fill="currentColor" d="M111 1a4 4 0 1 0 4 4q-6 2-4-4Z"/>
      </svg>
      {!single && <p className="chapter">Chapter I · The Promise</p>}
      <h2>Nikah</h2>
      <p className="mood">The sacred beginning of our marriage</p>
      <div className="event-date"><time dateTime={wedding.nikah.date}>{longDate(wedding.nikah.date)}</time></div>
      {!single && <figure className="nikah-art">
        <img width="1122" height="1402" loading="lazy" decoding="async"
          src={import.meta.env.BASE_URL + 'nikah.webp'} alt="Ammar and Areej in ivory and gold under an arch of jasmine"/>
      </figure>}
      <Divider/>
      <p className="nikah-note">{wedding.nikah.note}</p>
      <section className="dua" aria-label="Wedding dua">
        <Divider/>
        <p dir="rtl" lang="ar">بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ</p>
        <p>May Allah bless you, shower His blessings upon you, and unite you both in goodness.</p>
      </section>
    </article>}
    {!single && <div className="sunset daybreak" aria-hidden="true">
      <div className="gold-rule"/>
      <svg viewBox="0 0 80 160" fill="none" stroke="currentColor">
        <path d="M40 0v56m0 48v56M40 33l-6 10 6 9 6-9ZM40 108l-6 9 6 10 6-10Z"/>
        <circle cx="40" cy="80" r="23" strokeDasharray="1 5"/>
        <path d="M24 80a16 16 0 0 1 32 0ZM9 82h62M22 87h36M30 92h20"/>
      </svg>
    </div>}
    {wedding.events.map(event => <article key={event.id} id={event.id} tabIndex={-1}
      className={event.id === 'barat' ? 'stock' : 'ivory'}>
      {event.id === 'barat' ? <><Chandelier/><Chandelier small/></> :
        <><Bouquet className="top"/><Bouquet className="top mirror"/></>}
      {!single && <p className="chapter">{event.id === 'barat' ? 'Chapter II · The Celebration' : 'Chapter III · The Beginning'}</p>}
      <h2>{event.name}</h2>
      <p className="mood">{event.id === 'barat' ? 'An evening of celebration' : 'An afternoon of love and gratitude'}</p>
      <EventDate event={event}/>
      {event.id === 'barat' && <p className="arrival">Please join us at {eventTime(event.schedule[0].start)} to welcome the Barat at {eventTime(event.schedule[1].start)}.</p>}
      <div className="facing">
        <figure className="event-art" style={{ '--silhouette': 'url(' + import.meta.env.BASE_URL + event.id + '.webp)' } as CSSProperties}>
          <i className="art-arch" aria-hidden="true"/>
          <img className="event-couple" width="720" height="900" loading="lazy" decoding="async"
            src={import.meta.env.BASE_URL + event.id + '.webp'}
            alt={event.id === 'barat'
              ? 'Ammar and Areej walking arm in arm in a black sherwani and crimson lehenga'
              : 'Ammar in a navy suit beside Areej in a blush-pink lehenga holding a small bouquet'}/>
          <i className="silk" aria-hidden="true"/>
        </figure>
        {event.id === 'valima' && <figure className="luncheon vignette">
          <img width="1672" height="941" loading="lazy" alt="A sunlit wedding table with blush roses and navy napkins" src={import.meta.env.BASE_URL + 'lunch.webp'}/>
        </figure>}
        <EventSchedule event={event}/>
        <Venue event={event}/>
      </div>
      <Divider/>
      {event.id === 'barat' ? <section className="farewell vignette">
        <img width="1672" height="941" loading="lazy" alt="Ammar and Areej walking hand in hand beneath golden lights" src={import.meta.env.BASE_URL + 'rukhsati.webp'}/>
        <i/><i/><i/>
        <p className="chapter">Rukhsati</p>
        <h3>A new journey begins</h3>
        <p>As we leave hand in hand, we carry the love, prayers and blessings of our families with us.</p>
      </section> : <section className="photos">
        <h3>A moment to remember</h3>
        <p>Stay a little longer for family photographs. We’d love to have you in the pictures we’ll look back on for years to come.</p>
      </section>}
      {wedding.events.length > 1 && event.id === 'barat' && <div className="daybreak" aria-hidden="true">
        <div className="gold-rule"/>
        <svg viewBox="0 0 60 128" fill="none" stroke="currentColor">
          <path d="M30 0C12 28 48 61 30 89Q26 98 30 128M27 35Q8 33 7 14Q25 21 27 35ZM32 50Q51 47 52 28Q35 35 32 50ZM35 69Q12 67 10 45Q31 54 35 69ZM30 90Q48 88 51 68Q34 75 30 90Z"/>
        </svg>
      </div>}
    </article>)}
  </section>
}
