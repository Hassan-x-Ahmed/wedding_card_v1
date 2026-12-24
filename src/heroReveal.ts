import { scrollMode, valimaMode } from './scrollMode'
import { openingTiming } from './opening'
import { wedding } from './data/wedding'

export function revealHero(t: gsap.core.Timeline) {
  const hero = document.querySelector('.hero')!
  const inside = (selector: string) => hero.querySelectorAll(selector)
  const { duration, release } = openingTiming(wedding.card, scrollMode)
  const album = wedding.card === 'all'
  const announce = album ? release - .86 : wedding.card === 'nikah' ? 1.34 : valimaMode ? 2.08 : wedding.card === 'valima' ? 2.39 : release - .56
  t.from(inside('.hero-text'), { scale:.975, duration:1.35 }, announce - .52)
    .from(inside('#couple'), { y:7, opacity:wedding.card === 'nikah' ? 1 : wedding.card === 'valima' ? 0 : .52, duration:.8 }, announce)
    .from(inside('.families,.invite'), { opacity:wedding.card === 'valima' ? 0 : .12, y:4, duration:.6, stagger:.09 }, announce + .06)
    .to(inside('#couple em'), { color:'#e3b766', textShadow:'0 0 9px #eabc6699', yoyo:true, repeat:1, duration:.34 }, announce + .35)
    .fromTo(inside('.arch-line'), { strokeDasharray:'700', strokeDashoffset:700 }, { strokeDashoffset:0, duration:1.15 }, release - .65)
    .from(inside('.stems'), { clipPath:'inset(0 0 100%)', duration:.82 }, release - .22)
    .from(inside('.bouquet'), { clipPath:'inset(100% 0 0)', duration:.78 }, release + .02)
    .from(inside('.divider'), { opacity:0, duration:.4 }, album ? announce : duration - 1.25)
    .from(inside('.explore'), { opacity:0, y:-4, duration:.4 }, duration - .4)
  if (album) {
    t.from(inside('.dates'), { opacity:0, duration:.4 }, announce + .06)
      .from(inside('.date-strip a'), { opacity:0, y:9, stagger:.08, duration:.45 }, release - .67)
      .from(inside('.city,.date-hint'), { opacity:0, duration:.36 }, release - .36)
  } else {
    t.from(inside('.dates,.hours,.hero-venue,.city,.pending,.shortcuts'), {
      y:6, opacity:0, stagger:.1, duration:.52,
    }, duration - (valimaMode ? 1.45 : scrollMode ? 1.3 : .99))
  }
}
