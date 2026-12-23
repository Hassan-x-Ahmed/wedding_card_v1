import { couple, wedding } from '../../data/wedding'
import './album.css'

const month = new Intl.DateTimeFormat('en-GB', {
  timeZone:wedding.timeZone, month:'long', year:'numeric',
}).format(new Date(wedding.events[0].schedule[0].start))

function Ribbon() {
  return <svg className="ribbon" viewBox="0 0 800 206" aria-hidden="true">
    <defs>
      <linearGradient id="satin" x2="0" y2="1">
        {['#9e5d28','#ffe8b1','#ca9259','#ebbe86','#f8daa5','#9e602c'].map((color,i) =>
          <stop key={i} offset={i/5} stopColor={color}/>)}
      </linearGradient>
      <linearGradient id="loop">
        {['#6a3616','#ffe3a8','#be8046','#ffda99','#985424'].map((color,i) =>
          <stop key={i} offset={i/4} stopColor={color}/>)}
      </linearGradient>
    </defs>
    {[0,1].map(i => <g key={i} transform={i ? 'translate(800 0) scale(-1 1)' : ''}>
      <g className="band" fill="url(#satin)">
        <path d="M0 58Q270 55 400 74V96Q110 112 0 106Z"/>
        <path className="tail" d="M399 86Q348 111 292 166L330 161L336 192Q361 139 406 92Z" fill="url(#loop)"/>
        <path className="loop" d="M400 77C324 4 282 2 281 55S342 103 400 94Z" fill="url(#loop)"/>
        <path className="loop" d="M392 87Q274 43 289 72T392 87" fill="#6e3818"/>
      </g>
    </g>)}
    <rect className="knot" x="377" y="61" width="46" height="46" rx="14" fill="url(#loop)"/>
  </svg>
}

export default function CombinedOpening() {
  return <>
    <div className="binding surface"/>
    <div className="folio-shadow"/>
    <div className="board">
      <div className="leather surface">
        <div className="gloss"><i/></div>
        <p className="caption">The Wedding Celebrations of<strong>{couple}</strong><span>{month}</span></p>
      </div>
      <div className="endpaper"/>
      <div className="board-edge"/>
    </div>
    <Ribbon/>
  </>
}

function animate(t: gsap.core.Timeline) {
  t.to('.gloss i', { xPercent:520, duration:.65 }, 0)
    .to('.leather .caption', { color:'#fff8d1', yoyo:true, repeat:1, duration:.33 }, .13)
    .to('.knot', { scale:.4, opacity:0, duration:.29, transformOrigin:'center' }, .48)
    .to('.loop', { scaleY:.16, opacity:0, duration:.29, transformOrigin:'50% 80%' }, .55)
    .to('.tail', { rotation:32, y:12, opacity:0, duration:.38, transformOrigin:'100% 0%' }, .61)
    .to('.band', { x:-430, ease:'power2.in', duration:.7 }, .67)
    .to('.ribbon', { opacity:0, duration:.23 }, 1.1)
    .to('.board', { rotationY:-7, duration:.45, ease:'power1.in' }, .85)
    .to('.board', { rotationY:-166, duration:1.42, ease:'power1.inOut' }, 1.3)
    .to('.folio-shadow', { scaleX:0, opacity:0, duration:1.15, ease:'power1.inOut' }, 1.33)
    .to('.board,.binding', { opacity:0, duration:.42 }, 2.41)
}

CombinedOpening.animate = animate
CombinedOpening.action = 'Tap to open our story'
