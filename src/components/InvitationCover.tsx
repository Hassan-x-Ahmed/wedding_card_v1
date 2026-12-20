import { occasion, single, wedding } from '../data/wedding'
import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { guardOpening, motionQuery, openingSeconds } from '../opening'
import { Engraving } from './Engraving'
import { Seal } from './Ornaments'

function unfold(root: HTMLElement, release: () => void, finish: () => void) {
  const t = gsap.timeline({ paused: true, onComplete: finish, defaults: { ease: 'power2.out' } })
  const hero = document.querySelector('.hero')!
  const inside = (selector: string) => hero.querySelectorAll(selector)
  t.to('.seal', { scale: .968, y: 2, boxShadow: '0 2px 4px #10090380', duration: .23 }, 0)
    .to('.seal', { rotation: 7, duration: .5 }, .18)
    .to('.recess', { rotation: -7, duration: .5 }, .18)
    .fromTo('.shine', { xPercent: 0 }, { xPercent: 490, duration: .48, ease: 'none' }, .15)
    .to('.seal', { y: -12, scale: 1.055, boxShadow: '0 20px 28px #100903b0', duration: .36 }, .23)
    .to('.seal', { opacity: 0, y: -24, duration: .25 }, .56)
    .to('.cover-copy', { opacity: 0, duration: .32 }, .18)
    .fromTo('.seam', { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: .32 }, .32)
    .to('.seam', { opacity: 0, duration: .17 }, .65)
  root.querySelectorAll('.panel').forEach((panel, i) => {
    const sign = i ? 1 : -1
    t.to(panel, { rotationY: sign * 94, duration: 1.6, ease: 'power1.inOut' }, .6)
    t.fromTo(panel, { filter: 'brightness(1)' }, { filter: 'brightness(.72)', duration: 1.3 }, .72)
  })
  t.to('.shadow', { scaleX: 0, opacity: 0, duration: 1.5, ease: 'power1.inOut' }, .6)
    .from(inside('.hero-text'), { scale: .98, duration: 2 }, .6)
    .call(release, [], 2.05)
    .from(inside('#couple'), { y: 6, duration: 1 }, 1.6)
    .to(inside('#couple em'), { color: '#e3b766', textShadow: '0 0 9px #eabc6699', yoyo: true, repeat: 1, duration: .49 }, 1.66)
    .fromTo(inside('.arch-line'), { strokeDasharray: '700', strokeDashoffset: 700 }, { strokeDashoffset: 0, duration: 1.25 }, 1.7)
    .from(inside('.stems'), { clipPath: 'inset(0 0 100%)', duration: 1 }, 2.1)
    .from(inside('.bouquet'), { clipPath: 'inset(100% 0 0)', duration: .95 }, 2.25)
    .from(inside('.dates,.city,.shortcuts'), { opacity: .25, y: 6, stagger: .08, duration: .62 }, 2.72)
    .from(inside('.divider,.explore'), { opacity: 0, duration: .6 }, openingSeconds - .6)
  // Follow elapsed time even if a slow frame or background tab delays the ticker.
  const start = performance.now()
  let frame = 0
  const step = () => {
    const elapsed = (performance.now() - start) / 1000
    t.time(elapsed, false)
    if (elapsed < openingSeconds) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
  return () => cancelAnimationFrame(frame)
}

export function InvitationCover({ onFinish, onClear }: { onFinish: () => void; onClear: () => void }) {
  const cover = useRef<HTMLDivElement>(null)
  const [opening, setOpening] = useState(false)
  const [guard] = useState(() => guardOpening(onFinish))

  useLayoutEffect(() => {
    const root = cover.current!
    const previous = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    root.focus({ preventScroll: true })
    const motion = window.matchMedia?.(motionQuery)
    const keydown = (e: KeyboardEvent) => { if (e.key === 'Escape') guard.finish() }
    window.addEventListener('keydown', keydown)
    window.addEventListener('hashchange', guard.finish)
    motion?.addEventListener?.('change', guard.finish)
    const context = gsap.context(() => {}, root)
    const release = () => {
      document.documentElement.style.overflow = previous
      root.classList.add('cleared')
      root.removeAttribute('aria-modal')
      onClear()
    }
    const open = () => guard.start(() => {
      setOpening(true)
      context.add(() => unfold(root, release, guard.finish))
    })
    const button = root.querySelector('button')!
    button.addEventListener('click', open)
    return () => {
      document.documentElement.style.overflow = previous
      window.removeEventListener('keydown', keydown)
      window.removeEventListener('hashchange', guard.finish)
      motion?.removeEventListener?.('change', guard.finish)
      button.removeEventListener('click', open)
      context.revert()
    }
  }, [guard, onClear])

  useLayoutEffect(() => {
    if (opening) cover.current?.querySelector<HTMLButtonElement>('.skip')?.focus({ preventScroll: true })
    return () => { if (opening) guard.cancel() }
  }, [opening, guard])

  return <div className="cover" tabIndex={-1} ref={cover} role="dialog" aria-modal="true" aria-label={occasion + ' invitation'}>
    <div className="fold">
      <div className="shadow left"/><div className="shadow right"/>
      {['left', 'right'].map(side => <div key={side} className={'panel ' + side}>
        <div className="stock"><Engraving/></div>
      </div>)}
      <div className="seam" aria-hidden="true"/>
      <div className="invitation-control">
        <p className="cover-copy">{single ? 'An invitation to our ' + occasion : 'An invitation to celebrate our forever'}</p>
        <button type="button" className="open-button" disabled={opening} aria-label="Open invitation">
          <Seal/>
          <span className="cover-copy open-label"><span>Unfold invitation</span><span>Tap to unfold</span></span>
        </button>
        <div className="cover-copy shortcuts" inert={opening}>
          <button type="button" onClick={guard.finish}>View details</button>
          {wedding.events.length > 0
            ? <a href="#venue">{single ? 'Venue' : 'Venues'}</a>
            : <a href="#nikah">Nikah date</a>}
        </div>
      </div>
      {opening && <button className="skip" type="button" onClick={guard.finish}>Skip</button>}
    </div>
  </div>
}
