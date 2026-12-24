import { Engraving } from '../Engraving'
import { valimaMode } from '../../scrollMode'
import '../../afternoon.css'
import './valima.css'

export default function ValimaOpening() {
  return <>
    <div className="blush surface"/>
    <div className={valimaMode ? "envelope folded" : "envelope"}>
      <div className="sleeve"/>
      <div className="insert">
        <img src={import.meta.env.BASE_URL + 'monogram.png'} alt=""/>
        {valimaMode && <Engraving/>}
        <i className="vellum"/>
      </div>
      <div className="pocket"/>
      <div className="roses surface"/>
      <div className="flap">
        <div className="flap-top surface"/>
        <div className="wax surface"><div className="gloss"><i/></div></div>
        <div className="lining"/>
      </div>
    </div>
    <div className="envelope-copy">
      <p className="caption">A little love, sealed for you</p>
      <p className="caption">Our Valima Reception</p>
    </div>
  </>
}

function animate(t: gsap.core.Timeline) {
  // Keep the original cover clock for classic mode. The enhanced insert unfolds
  // to the actual engraved frame, including any space above the envelope.
  t.to('.wax', { scale:.95, duration:.18, repeat:1, yoyo:true }, 0)
    .to('.gloss i', { xPercent:530, duration:.44 }, .05)
    .to('.wax', { z:9, duration:.35 }, .24)
    .to('.envelope-copy', { opacity:0, duration:.28 }, .23)
    .to('.flap', { rotationX:176, duration:1.02, ease:'power2.inOut' }, .46)
    .set('.flap', { zIndex:0 }, .98)
    .to('.envelope', { yPercent:9, duration:.8, ease:'power1.inOut' }, .6)
  if (valimaMode) {
    const envelope = document.querySelector('.envelope')!.getBoundingClientRect()
    const frame = document.querySelector('.hero .frame')!.getBoundingClientRect()
    const drop = envelope.height * .49
    t.to('.insert', { y:-envelope.height*.46, duration:.84, ease:'power1.inOut' }, 1.04)
      .to('.vellum', { rotationX:65, opacity:0, duration:.46 }, 1.34)
      .to('.insert img', { opacity:0, duration:.24 }, 1.83)
      .to('.envelope', { yPercent:49, duration:.74, ease:'power1.inOut' }, 1.48)
      .set('.insert', { zIndex:6 }, 1.88)
      .to('.insert', { left:frame.left-envelope.left, top:frame.top-envelope.top-drop, y:0,
        width:frame.width, height:frame.height, duration:.36, ease:'power1.inOut' }, 1.88)
      .to('.blush,.sleeve,.pocket,.roses,.flap', {opacity:0,duration:.38}, 1.91)
      .to('.insert', {opacity:0,duration:.34,ease:'power1.inOut'}, 2.08)
    return
  }
  t.to('.insert', { yPercent:-105, ease:'power2.inOut', duration:.98 }, 1.13)
    .to('.vellum', { rotationX:65, opacity:0, duration:.63 }, 1.49)
    .to('.envelope', { yPercent:40, duration:1.04, ease:'power1.inOut' }, 1.5)
    .to('.insert img', { opacity:0, duration:.25 }, 1.94)
    .to('.insert', { scale:1.42, yPercent:-150, duration:.42, ease:'power1.inOut' }, 2.04)
    .to('.blush,.envelope', { opacity:0, duration:.36, ease:'power1.inOut' }, 2.15)
}

ValimaOpening.animate = animate
ValimaOpening.action = 'Tap to unseal'
