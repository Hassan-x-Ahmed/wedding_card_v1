import { celebrations, wedding, couple, occasion, single } from '../data/wedding'
import { dates } from '../data/venues'
import { Engraving, Divider } from './Engraving'
import { Seal } from './Ornaments'

export function InvitationHero() {
  return <header className="hero ivory">
    <Engraving/>
    <div className="hero-text">
      <p className="families">Together with their families</p>
      <h1 id="couple" tabIndex={-1}>{wedding.names[0]} <em>&amp;</em> {wedding.names[1]}</h1>
      <p className="invite">{single ? <>Invite you to join them<br/> for their {occasion}.</> :
        <>Request the pleasure of your company<br/> as they begin their journey together.</>}</p>
      <div className="date-group">
        <Divider/>
        <p className="dates">{dates()}</p>
        <p className="city">{wedding.city}, Pakistan</p>
        <nav className="shortcuts" aria-label="Celebrations">
          {celebrations().map(e => <a key={e.id} href={'#' + e.id}>{e.name}</a>)}
          {single && wedding.events.length > 0 && <a href="#venue">Venue</a>}
        </nav>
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
    <p lang="ar" dir="rtl">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
    <blockquote>“And among His signs is that He created for you spouses that you may find tranquility in them; and He placed between you affection and mercy.”</blockquote>
    <cite>Surah Ar-Rum 30:21</cite>
    <Divider/>
  </section>
}

function Signature({ id }: { id: string }) {
  return <p className="signature">
    <span className="sr-only">{couple}</span>
    <svg viewBox="0 0 300 68" aria-hidden="true">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="68">
        <path className="pen" pathLength="1" stroke="white" fill="none" strokeWidth="56" strokeLinecap="round"
          d="M-35 39 Q15 45 43 23 L35 41 Q55 27 68 40 T108 32 L119 39 Q144 17 152 39 T193 20 L180 42 Q207 27 220 40 T263 24 L256 55 L335 30"/>
      </mask>
      <text fill="currentColor" x="150" y="45" textAnchor="middle" textLength="263" lengthAdjust="spacingAndGlyphs"
        mask={'url(#' + id + ')'}>{couple}</text>
    </svg>
  </p>
}

const jasmineArch = 'M561 10 C548 51 461 44 448 104 Q372 71 322 154 Q247 140 211 224 Q90 237 95 316 Q48 351 53 434 L53 1090 Q13 1238 146 1368'

export function Note() {
  if (!wedding.note) return null
  return <section className="note ivory" id="our-beginning" tabIndex={-1} aria-label="Our beginning">
    <figure className="portrait">
      <img width="1122" height="1402" loading="lazy" decoding="async"
        alt="A faceless portrait of Ammar and Areej in embroidered wedding attire beneath a golden jasmine arch"
        src={import.meta.env.BASE_URL + 'together.png'}/>
      <svg viewBox="0 0 1122 1402" aria-hidden="true" stroke="currentColor" fill="none" strokeWidth="3">
        <path pathLength="1" d={jasmineArch}/>
        <path pathLength="1" d={jasmineArch} transform="translate(1122 0) scale(-1 1)"/>
      </svg>
    </figure>
    <div className="letter"><h2>{wedding.note.lead}</h2><p>{wedding.note.body}</p><Signature id="note-ink"/></div>
  </section>
}

export function Closing({ replay }: { replay?: () => void }) {
  return <footer className="stock">
    <div className="pavilion"><img width="372" height="265" loading="lazy" alt="" src={import.meta.env.BASE_URL + 'pavilion.webp'}/></div>
    <h2>With love and gratitude</h2>
    <p>Your presence and prayers will make our celebration truly special.</p>
    <p>We look forward to beginning this beautiful chapter with you.</p>
    <Signature id="closing-ink"/>
    {wedding.rsvp && <a className="action" href={wedding.rsvp.url}>RSVP · {wedding.rsvp.instructions}</a>}
    <Seal lazy/>
    {replay && <button className="replay" aria-label="Replay opening" title="Replay opening" onClick={replay}>↻</button>}
  </footer>
}
