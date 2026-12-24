import { useContext, useRef } from 'react'
import { celebrations, wedding, couple, eventTime, longDate, single } from '../data/wedding'
import { JasmineArch, SceneTrack } from './SceneTrack'
import { nikahMode, scrollMode, valimaMode } from '../scrollMode'
import { Bouquet, Engraving, Divider } from './Engraving'
import { Seal } from './Ornaments'

import { InvitationTime } from '../useInvitationClock'
import '../keepsake.css'

const entries = celebrations()
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: wedding.timeZone }).format(new Date(date))

function AlbumDates() {
  const current = useContext(InvitationTime)
  const label = current?.remaining ? 'Next' : 'Now'
  return <>
    <p className="dates">{format(entries[0].date, { month: 'long', year: 'numeric' })}</p>
    <nav id="dates" tabIndex={-1} className="date-strip" aria-label="Jump to a celebration">
      {entries.map(e => <a aria-current={e.id === current?.event.id ? 'date' : undefined} key={e.id} href={'#' + e.id} aria-label={e.name + ', ' + longDate(e.date) + (e.id === current?.event.id ? ', ' + label : '')}>
        <span>{e.name}</span>
        <time dateTime={e.date}>{format(e.date, { day: '2-digit' })}</time>
        <small>{format(e.date, { weekday: 'long' })}</small>
        <b aria-hidden="true">{e.id === current?.event.id && label}</b>
      </a>)}
    </nav>
    <p className="date-hint">Select a date to explore the celebration.</p>
    <p className="city">{wedding.city}, Pakistan</p>
  </>
}

function InvitationDates() {
  if (!single) return <AlbumDates/>
  const item = entries[0]
  const event = wedding.events[0]
  return <>
    <time className="dates" dateTime={item.date}>{longDate(item.date)}</time>
    <p className="hours">{eventTime(item.date)}{event.end && ' – ' + eventTime(event.end)}</p>
    <p className="hero-venue">{event.venue.name}, {nikahMode && <>Al-Ashraf Society<br/></>}{wedding.city}</p>
    <nav className="shortcuts" aria-label="Invitation details">
      <a href={valimaMode ? '#valima-schedule' : nikahMode ? '#nikah-schedule' : scrollMode ? '#barat-schedule' : '#' + item.id}>Schedule</a>
      <a href="#venue">Venue</a>
    </nav>
  </>
}

export function InvitationHero() {
  return <header className="hero ivory">
    <Engraving/>
    {scrollMode && <span className="handoff" aria-hidden="true"/>}
    <div className="hero-text">
      <p className="families">{wedding.copy.prelude}</p>
      <h1 id="couple" tabIndex={-1}>{wedding.names[0]} <em>&amp;</em> {wedding.names[1]}</h1>
      <p className="invite">{wedding.copy.invitation}</p>
      <div className="date-group">
        <Divider/>
        <InvitationDates/>
        <a className="explore" href="#blessing" aria-label="Continue to the blessing">
          <svg width="17" height="22" viewBox="0 0 17 22" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M8.5 1v19m-6-6 6 6 6-6"/>
          </svg>
        </a>
      </div>
    </div>
  </header>
}

export function Blessing() {
  return <section className="blessing ivory" id="blessing" tabIndex={-1} aria-label="Blessing">
    <div className="gold-rule" aria-hidden="true"/>
    {nikahMode && <JasmineArch/>}
    {scrollMode && <svg className="prayer-arch" viewBox="0 0 340 116" fill="none" stroke="currentColor" aria-hidden="true">
      {[1,-1].map(side => <g key={side} transform={'translate(170 0) scale('+side+' 1)'}>
        <path pathLength="1" d="M0 7C21 40 93 20 99 56Q160 54 160 114M0 15C25 42 88 29 94 62Q153 60 153 114"/>
        <path d="M0 24L6 35L0 46" fill="currentColor"/>
      </g>)}
    </svg>}
    <p lang="ar" dir="rtl">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
    <blockquote>“And among His signs is that He created for you spouses that you may find tranquility in them; and He placed between you affection and mercy.”</blockquote>
    <cite>Surah Ar-Rum 30:21</cite>
    <Divider/>
  </section>
}

function Signature() {
  // Centre-line pen strokes, in writing order. The accessible names remain plain text.
  return <p className="signature">
    <span className="sr-only">{couple}</span>
    <svg viewBox="0 0 314 76" fill="none" stroke="currentColor" strokeLinecap="round"
      strokeLinejoin="round" strokeWidth="1.9" aria-hidden="true">
      <path className="pen" pathLength="1" d="M4 51C13 59 42 9 42 12C42 18 27 54 40 48M9 42Q24 38 51 36M43 48L51 32L46 43Q64 22 58 37L54 45Q73 22 66 39T77 33L71 46Q91 22 84 38L81 45Q99 23 93 40Q90 51 103 36M115 34C109 28 95 48 105 46Q110 45 117 33Q109 53 124 39L129 30Q123 38 140 32"/>
      <path className="pen" pathLength="1" d="M169 47C160 48 146 20 158 21C174 22 143 37 149 45Q155 55 170 33M165 34L175 32"/>
      <path className="pen" pathLength="1" d="M178 50C189 57 220 8 219 12C217 23 204 55 216 47M184 42Q203 37 227 36M217 46L228 30Q222 38 237 32L231 43C247 38 245 27 236 34C222 50 242 51 255 34C265 25 262 39 249 40Q243 56 277 32C269 58 251 79 251 64Q251 55 289 39M279 24L280 23M207 63Q258 49 309 52"/>
    </svg>
  </p>
}

const jasmineArch = 'M561 10 C548 51 461 44 448 104 Q372 71 322 154 Q247 140 211 224 Q90 237 95 316 Q48 351 53 434 L53 1090'

export function Note() {
  const viewer = useRef<HTMLDialogElement>(null)
  const base = import.meta.env.BASE_URL
  const alt = couple + ' beneath a floral arch in ' + ({
    nikah:'ivory and gold', barat:'black and crimson', valima:'navy and blush pink', all:'gold embroidery',
  })[wedding.card]
  return <section className="note ivory" id="our-beginning" tabIndex={-1} aria-label="Our beginning">
    <SceneTrack name="portrait" lead={<section className="parents" aria-label="Our families">
      <p>With the blessings of our parents</p>
      {wedding.names.map((name,i) => <div key={name}>
        {i === 1 && <Divider/>}
        <strong>{name}</strong>
        {wedding.parents && <p>{i ? 'Daughter' : 'Son'} of {wedding.parents[i]}</p>}
      </div>)}
      {!wedding.parents && <p>Our families invite you to share in our joy and remember us in your prayers.</p>}
    </section>}>
    <figure className="portrait">
      {valimaMode && <><Bouquet className="rose-left"/><Bouquet className="rose-right"/></>}
      <img width="1122" height="1402" loading="lazy" decoding="async" alt={alt}
        srcSet={base + 'portrait-640.webp 640w, ' + base + 'portrait-1122.webp 1122w'}
        sizes="(max-width: 482px) 85vw, 410px" src={base + 'portrait-1122.webp'}/>
      <svg viewBox="0 0 1122 1402" aria-hidden="true" stroke="currentColor" fill="none" strokeWidth="3">
        <path pathLength="1" d={jasmineArch}/>
        <path pathLength="1" d={jasmineArch} transform="translate(1122 0) scale(-1 1)"/>
      </svg>
      <i className="silk" aria-hidden="true"/>

      {typeof window !== 'undefined' && <button className="expand-art" aria-label="Enlarge portrait"
        onClick={() => viewer.current?.showModal()}>⤢</button>}
    </figure>
    <div className="letter"><h2>{wedding.copy.lead}</h2><p>{wedding.copy.body}</p><Signature/></div>
    </SceneTrack>
    <dialog ref={viewer} aria-label="Wedding portrait" onClick={e => {
      if (e.target === e.currentTarget) viewer.current?.close()
    }}>
      <img loading="lazy" src={base + 'portrait-1122.webp'} alt={alt}/>
      <button onClick={() => viewer.current?.close()} aria-label="Close portrait">×</button>
    </dialog>
  </section>
}

export function Closing({ replay }: { replay?: () => void }) {
  return <>
    <aside className="help ivory">
      <h2>Need assistance?</h2>
      {wedding.assistance ? <a className="action" href={wedding.assistance}>Contact our family on WhatsApp</a>
        : <p>For any questions, please reply to the family member who sent you this invitation.</p>}
    </aside>
    <footer className="stock">
    <div className="pavilion"><img width="372" height="265" loading="lazy" alt="" src={import.meta.env.BASE_URL + 'pavilion.webp'}/></div>
    <p>{wedding.copy.farewell}</p>
    <h2>With love,</h2>
    <Signature/>
    <a className="save-card" download={'Ammar-Areej-' + wedding.card + '.jpg'}
      href={import.meta.env.BASE_URL + 'invitation-' + wedding.card + '.jpg'}>Download invitation</a>
    {wedding.rsvp && <a className="action" href={wedding.rsvp.url}>RSVP · {wedding.rsvp.instructions}</a>}
    <div className="keepsake">
      <svg viewBox="0 0 160 80" aria-hidden="true" fill="none" stroke="currentColor">
        <g className="trellis">
          <path d="M23 65C-9 37 23 12 47 6M18 59Q3 55 5 43Q17 44 18 59M16 43Q33 38 30 24Q17 28 16 43M26 18Q11 23 12 8Q23 6 26 18"/>
          <path d="M137 65C169 37 137 12 113 6M142 59Q157 55 155 43Q143 44 142 59M144 43Q127 38 130 24Q143 28 144 43M134 18Q149 23 148 8Q137 6 134 18"/>
        </g>
        {wedding.card === 'nikah' && <path fill="currentColor" d="M79 -18A9 9 0 1 0 89 -8Q76 -6 79 -18Z"/>}
        {wedding.card === 'valima' && <g className="rosette" fill="#d89c98">{[0,60,120,180,240,300].map(a=><ellipse key={a} transform={'rotate('+a+' 122 63)'} cx="122" cy="58" rx="5" ry="8"/>)}</g>}
        {wedding.card === 'barat' && <g className="arches"><path d="M38 73V27Q36 9 60 5V24M122 73V27Q124 9 100 5V24"/></g>}
      </svg>
      <Seal lazy/>
    </div>
    {replay && <button className="replay" aria-label="Replay opening" title="Replay opening" onClick={replay}>↻</button>}
  </footer></>
}
