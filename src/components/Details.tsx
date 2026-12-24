import { useContext, useState, type CSSProperties } from 'react'
import { directions, eventTime, longDate, single, wedding, type Celebration } from '../data/wedding'
import { calendarEligible, calendar } from '../data/timing'
import { nikahMode, scrollMode, valimaMode } from '../scrollMode'
import { JasmineArch, SceneTrack } from './SceneTrack'
import { mapHash } from '../data/venues'
import { Bouquet, Divider } from './Engraving'
import { Chandelier, Icon } from './Ornaments'
import { InvitationTime } from '../useInvitationClock'

export function Countdown() {
  const value = useContext(InvitationTime)
  if (!value) return null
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
  const label = nikahMode ? 'Open address in Google Maps' : 'Directions to ' + event.venue.name
  return <a className="action primary" aria-label={label} href={directions(event)} target="_blank" rel="noopener noreferrer">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M12 22Q-2 7 8 3a9 9 0 0 1 8 0Q26 7 12 22Z"/><circle cx="12" cy="9" r="3"/>
    </svg>
    {nikahMode || full ? label : 'Get directions'}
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

// Echo the curves on the palace doors. The muted underlay keeps the
// sequence visible while the brighter stroke follows the swipe.
function GoldScroll() {
  const vine = 'M24 0 C24 12 9 8 9 19 C9 28 21 26 18 19 C17 16 13 17 14 20 C15 28 33 30 34 40 C35 43 31 44 30 41 C27 34 39 32 39 41 C39 52 24 48 24 60'
  return <svg viewBox="0 0 48 60" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeLinecap="round">
    <path d={vine} opacity=".5"/>
    <path className="filigree" pathLength="1" d={vine} strokeWidth="1.45"/>
    <path fill="currentColor" stroke="none" d="M24 5Q30 1 35 7Q28 9 24 5M24 55Q18 59 13 53Q20 51 24 55M24 26L27 30L24 34L21 30Z"/>
  </svg>
}

function FloralStem({rose}:{rose:boolean}) {
  const stem = 'M16 0C16 9 3 7 5 17S24 18 26 27S16 34 16 44'
  return <svg viewBox="0 0 32 44" preserveAspectRatio="none" stroke="currentColor" fill="none">
    <path d={stem} opacity=".48"/>
    <path className={rose ? 'rose-ink' : 'jasmine-ink'} pathLength="1" d={stem} strokeWidth="1.6"/>
    <path d="M15 21Q13 13 23 11Q22 19 15 21M17 22Q18 30 9 32Q9 24 17 22" fill="currentColor"/>
  </svg>
}

function EventSchedule({ event }: { event: Celebration }) {
  const decorated = !single || nikahMode || scrollMode || valimaMode
  return <section id={decorated ? event.id + '-schedule' : undefined} tabIndex={decorated ? -1 : undefined}
    className={scrollMode ? "schedule royal" : "schedule"} aria-label={event.name + ' schedule'}>
    <ol>{event.schedule.map(({ name, start, room, symbol }, index) =>
      <li key={name} data-icon={symbol}>
        <time dateTime={start}>{decorated
          ? <>{eventTime(start).slice(0,-2)}<small>{eventTime(start).slice(-2)}</small></>
          : eventTime(start)}</time>
        <span><Icon name={symbol}/></span>
        <i className="thread" aria-hidden="true">{decorated && index < event.schedule.length-1 && (event.id !== 'barat' ? <FloralStem rose={event.id === 'valima'}/> : <GoldScroll/>)}</i>
        <div><h4>{name}</h4>{room && <p>{room}</p>}</div>
      </li>)}</ol>
  </section>
}

export function CalendarLink({ event }: { event?: Celebration }) {
  const eligible = event ? [event] : wedding.events.filter(calendarEligible)
  const [ics] = useState(() => calendar(eligible, Date.now()))
  if (!ics) return null
  return <a className="calendar-link" aria-label={event ? 'Add ' + event.name + ' to calendar' : undefined}
    download={(event?.id ?? 'celebrations') + '.ics'} href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics)}>
    {event ? 'Add to calendar' : eligible.length === 3 ? 'Add all three to calendar' : 'Add confirmed events to calendar'}
  </a>
}

function Venue({ event }: { event: Celebration }) {
  if (single) return null
  return <section className="venue" id={event.id + '-venue'} tabIndex={-1} aria-label={event.name + ' venue'}>
    <div className="gold-rule" aria-hidden="true"/>
    <h3>{event.venue.name}</h3>
    {!event.venue.coordinates && <address>{event.venue.address}</address>}
    <div className="actions">
      <Directions event={event}/>
      <div><a href={mapHash(event)}>{event.venue.coordinates ? 'View on map' : 'View address'}</a>
        <CalendarLink event={event}/>
      </div>
    </div>
  </section>
}

function ChapterLinks({event}:{event:Celebration}) {
  if (single) return null
  return <nav className="chapter-links" aria-label={event.name + ' details'}>
    <a href={'#' + event.id + '-schedule'}>Schedule</a>
    <a href={'#' + event.id + '-venue'}>Venue</a>
  </nav>
}

function PageTurn({sunset=false}:{sunset?:boolean}) {
  return <div className={sunset ? 'sunset daybreak' : 'daybreak'} aria-hidden="true">
    <div className="gold-rule"/>
    <div className="paper-fold"/>
    <div className="bookmark"/>
    <div className="page-jewel">
      <svg viewBox="-32 -32 64 64" fill="none" stroke="currentColor">
        {[0,60,120,180,240,300].map(angle=><path key={angle} transform={'rotate('+angle+')'}
          d={sunset ? 'M0 -29Q-17 -12 0 -4Q17 -12 0 -29Z' : 'M0 -3C-39 -20 2 -39 10 -18Q14 -9 0 -3Z'}/>)}
      </svg>
    </div>
  </div>
}

function ReceptionHeading({event}:{event:Celebration}) {
  return <>
    {event.id === 'barat' ? <><Chandelier/><Chandelier small/></> :
      <><Bouquet className="top"/><Bouquet className="top mirror"/></>}
    {!single && <p className="chapter">{event.id === 'barat' ? 'Chapter II · The Celebration' : 'Chapter III · The Beginning'}</p>}
    <h2>{event.name}</h2>
    <p className="mood">{event.id === 'barat' ? 'An evening of celebration' : 'An afternoon of love and gratitude'}</p>
    <EventDate event={event}/>
    <ChapterLinks event={event}/>
    {event.id === 'barat' && <p className="arrival">Please join us at {eventTime(event.schedule[0].start)} to welcome the Barat at {eventTime(event.schedule[1].start)}.</p>}
  </>
}

function hideFailedArt(image:HTMLImageElement) {
  image.dataset.failed = 'true'
}

function ReceptionArt({event}:{event:Celebration}) {
  return <>
    <figure className="event-art" style={{ '--silhouette': 'url(' + import.meta.env.BASE_URL + event.id + '.webp)' } as CSSProperties}>
      {(scrollMode || (!single && event.id === 'barat')) && <div className="shutters" aria-hidden="true"><i/><i/></div>}
      <i className="art-arch" aria-hidden="true"/>
      <img className="event-couple" onError={single ? undefined : e=>hideFailedArt(e.currentTarget)} width="720" height="900" loading="lazy" decoding="async"
        src={import.meta.env.BASE_URL + event.id + '.webp'}
        alt={event.id === 'barat'
          ? 'Ammar and Areej walking arm in arm in a black sherwani and crimson lehenga'
          : 'Ammar in a navy suit beside Areej in a blush-pink lehenga holding a small bouquet'}/>
      <i className="silk" aria-hidden="true"/>
    </figure>
    {event.id === 'valima' && <figure className="luncheon vignette">
      {(valimaMode || !single) && <i className="sunlight" aria-hidden="true"/>}
      <img width="1672" height="941" loading="lazy" onError={single ? undefined : e=>hideFailedArt(e.currentTarget)} alt="A sunlit wedding table with blush roses and navy napkins" src={import.meta.env.BASE_URL + 'lunch.webp'}/>
    </figure>}
  </>
}

export function Celebrations() {
  const nikah = wedding.events.find(event => event.id === 'nikah')
  return <section id="events" tabIndex={-1} aria-label="Wedding events">
    {nikah && <article id="nikah" className="ivory" tabIndex={-1}>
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
      <EventDate event={nikah}/>
      <ChapterLinks event={nikah}/>
      {!single && <figure className="nikah-art">
        <JasmineArch/>
        <img onError={e=>hideFailedArt(e.currentTarget)} width="1122" height="1402" loading="lazy" decoding="async"
          src={import.meta.env.BASE_URL + 'nikah.webp'} alt="Ammar and Areej in ivory and gold under an arch of jasmine"/>
      </figure>}
      <Divider/>
      <EventSchedule event={nikah}/>
      <section className="dua" aria-label="Wedding dua">
        {nikahMode && <JasmineArch/>}
        <Divider/>
        <p dir="rtl" lang="ar">بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ</p>
        <p>May Allah bless you, shower His blessings upon you, and unite you both in goodness.</p>
      </section>
      <Venue event={nikah}/>
      {!single && <a className="back-dates" href="#dates">Back to dates</a>}
    </article>}
    {!single && <PageTurn sunset/>}
    {wedding.events.filter(event => event.id !== 'nikah').map(event => <article key={event.id} id={event.id} tabIndex={-1}
      className={valimaMode ? 'ivory valima-letter' : event.id === 'barat' ? 'stock' : 'ivory'}>
      {valimaMode ? <div className="table-track">
        <div className="table-sheet">
          <header className="table-heading"><ReceptionHeading event={event}/></header>
          <div className="table-art">
            <ReceptionArt event={event}/>
            <Bouquet className="table-left"/><Bouquet className="table-right"/>
            <svg className="bouquet-line" viewBox="0 0 42 84" fill="none" aria-hidden="true">
              <path pathLength="1" d="M16 1C-4 32 47 42 23 83"/>
            </svg>
          </div>
          <svg className="place-line" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path vectorEffect="non-scaling-stroke" d="M50 0C50 50 40 50 40 100"/>
          </svg>
        </div>
      </div> : <ReceptionHeading event={event}/>}
      <div className="facing">
        {!valimaMode && <ReceptionArt event={event}/>}
        <EventSchedule event={event}/>
      </div>
      {!single && event.id === 'barat' && <svg className="canopy-thread" aria-hidden="true" viewBox="0 0 350 64" preserveAspectRatio="none" fill="none">
        <path pathLength="1" d="M140 0C140 31 175 19 175 62" stroke="currentColor" vectorEffect="non-scaling-stroke"/>
        <circle cx="175" cy="60" r="3" fill="currentColor"/>
      </svg>}
      {single && !scrollMode && <Divider/>}
      {event.id === 'barat' ? <SceneTrack name="farewell">
        <section className="farewell vignette">
        <img width="1672" height="941" loading="lazy" onError={single ? undefined : e=>hideFailedArt(e.currentTarget)} alt="Ammar and Areej walking hand in hand beneath golden lights" src={import.meta.env.BASE_URL + 'rukhsati.webp'}/>
        <i/><i/><i/>
        <p className="chapter">Rukhsati</p>
        <h3>A new journey begins</h3>
        <p>As we leave hand in hand, we carry the love, prayers and blessings of our families with us.</p>
        </section>
      </SceneTrack> : <section className="photos">
        <h3>A moment to remember</h3>
        <p>Stay a little longer for family photographs. We’d love to have you in the pictures we’ll look back on for years to come.</p>
      </section>}
      <Venue event={event}/>
      {!single && <a className="back-dates" href="#dates">Back to dates</a>}
      {!single && event.id === 'barat' && <PageTurn/>}
    </article>)}
  </section>
}
