import { couple } from '../../data/wedding'
import { scrollMode } from '../../scrollMode'
import './barat.css'
import '../../procession.css'

export default function BaratOpening() {
  return <>
    {[0,1].map(i => <div className={'wing wing-' + i} key={i}>
      <div className="door-shadow"/>
      <div className="door">
        <div className="panel-face">
          <div className="surface"/>
          <i className="brass-ring surface"/>
          <i className="handle surface"/>
          <div className="gloss"><i/></div>
          <i className="candles"/>
          <i className="beam"/>
        </div>
        <i className="door-edge"/>
      </div>
    </div>)}
    <div className="motes" aria-hidden="true">
      {Array.from({length:9},(_,i) => <i key={i} style={{ left:(39+i*2.9)+'%', top:(17+i*29%61)+'%' }}/>)}
    </div>
    <div className="door-copy">
      <p className="caption">An evening of celebration awaits</p>
      <p className="caption">The Barat of<strong>{couple}</strong></p>
    </div>
  </>
}

function animate(t: gsap.core.Timeline) {
  const hinge = scrollMode ? .4 : 1
  if (scrollMode) {
    t.fromTo('.wing', { scale:1 }, {scale:1.065, duration:1.45, ease:'power1.inOut'}, hinge - .13)
  }
  t.to('.brass-ring', { scale:.98, duration:.19, yoyo:true, repeat:1 }, 0)
    .to('.brass-ring', { rotation:8, duration:.3, yoyo:true, repeat:1 }, .13)
    .to('.handle', { rotationX:22, duration:.24, yoyo:true, repeat:1 }, .18)
    .to('.gloss i', { xPercent:510, duration:.57 }, .07)
    .to('.candles', { opacity:.95, duration:.62, stagger:.15 }, .42)
    .to('.door-copy', { opacity:0, duration:.4 }, scrollMode ? .16 : .5)
    .to('.beam', { opacity:1, duration:.46, yoyo:true, repeat:1 }, scrollMode ? .24 : .57)
    .to('.door', { rotationY:(i:number) => i ? 104 : -104, ease:scrollMode ? 'power1.inOut' : 'power2.inOut', duration:1.68 }, hinge)
    .to('.wing', { opacity:0, duration:.24 }, hinge + 1.32)
    .to('.door-shadow', { scaleX:0, opacity:0, duration:1.46, ease:'power2.inOut' }, hinge + .08)
    .to('.panel-face', { '--shade':.68, duration:1.2, ease:'power1.in' }, hinge + .12)
    .to('.motes i', { opacity:.8, stagger:.031, duration:.28, repeat:1, yoyo:true }, hinge + .56)
    .to('.motes i', { y:-36, x:(i:number) => i%2 ? 12 : -12, duration:.93 }, hinge + .56)
}

BaratOpening.animate = animate
BaratOpening.action = 'Tap to enter'
