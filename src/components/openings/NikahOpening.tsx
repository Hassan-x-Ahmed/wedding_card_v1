import { nikahMode } from '../../scrollMode'
import '../../jasmine.css'
import './nikah.css'

const arch = 'M55 1620V600Q25 529 75 484Q44 384 147 339Q123 251 242 223Q235 166 379 176Q383 132 470 65'

export default function NikahOpening() {
  return <>
    <div className="mihrab">
      {[0,1].map(i => <div key={i} className={'screen leaf-' + i}>
        <div className="surface"><i className="inlay"/></div>
      </div>)}
    </div>
    <div className="surround">
      <div className="surface"/>
      <svg viewBox="0 0 940 1672" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path pathLength="1" d={arch}/><path pathLength="1" d={arch} transform="translate(940 0) scale(-1 1)"/>
      </svg>
      <i className="crescent"/>
    </div>
    <div className="pendant surface"><div className="gloss"><i/></div></div>
    <div className="prayer">
      <p className="caption">In the name of Allah,<br/>the Most Merciful</p>
      <p className="caption">An invitation to our<strong>Nikah</strong></p>
    </div>
  </>
}

function animate(t: gsap.core.Timeline) {
  if (nikahMode) {
    // Match the two path peaks in their own SVG coordinate systems.
    const frame = document.querySelector('.surround')!.getBoundingClientRect()
    const crest = document.querySelector('.hero .crest')!.getBoundingClientRect()
    const shift = crest.top + crest.height*43/191 - (frame.top + frame.height*65/1672)
    t.to('.surround', { y:shift, duration:.72, ease:'power1.inOut' }, 1.34)
  }
  t.to('.gloss i', { xPercent:500, duration:.58 }, 0)
    .to('.crescent', { opacity:1, repeat:1, yoyo:true, duration:.65 }, .12)
    .to('.surround path', { strokeDashoffset:0, autoRound:!nikahMode, duration:1.04, ease:'power1.inOut' }, .23)
    .to('.prayer', { opacity:0, duration:.54 }, .42)
    .to('.pendant', { scale:.89, yPercent:-6, opacity:0, duration:.7, ease:'power1.in' }, .52)
    .to('.screen', { xPercent:(i:number) => i ? 101 : -101, ease:'power2.inOut', duration:1.16 }, nikahMode ? .8 : 1.1)
    .to('.surround', { opacity:0, scale:nikahMode ? 1 : 1.065, duration:.69, ease:'power1.inOut' }, 1.59)
}

NikahOpening.animate = animate
NikahOpening.action = 'Tap to reveal'
