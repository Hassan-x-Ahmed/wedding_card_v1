import { nikahMode, scrollMode, valimaMode } from '../scrollMode'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { gsap } from 'gsap'
import { occasion, wedding } from '../data/wedding'
import { guardOpening, motionQuery, openingTiming } from '../opening'
import { revealHero } from '../heroReveal'
import './openings/cover.css'
import Opening from './openings/selected'

// Relative CSS URLs resolve against the built assets directory, one level below the invitation.
const art = new URL(import.meta.env.BASE_URL + 'opening.webp', document.baseURI).href
const timing = openingTiming(wedding.card, scrollMode)

function unfold(release: () => void, finish: () => void) {
  const t = gsap.timeline({ paused:true, defaults:{ ease:'power2.out' } })
  Opening.animate(t)
  t.to('.prompt', { opacity:0, duration:.22 }, 0)
    .to('.matte', { opacity:0, duration:.8 }, timing.release - (wedding.card === 'valima' ? .82 : 1.32))
    .to('.outer-mask', { opacity:0, duration:.4, ease:'power1.inOut' }, timing.release - .42)
    .call(release, [], timing.release)
  revealHero(t)

  // Drive the entire composition from the same clock, including after a background tab resumes.
  const start = performance.now()
  let frame = 0
  function step() {
    const elapsed = (performance.now() - start) / 1000
    t.time(Math.min(elapsed, timing.duration), false)
    if (elapsed < timing.duration) frame = requestAnimationFrame(step)
    else finish()
  }
  frame = requestAnimationFrame(step)
  return () => cancelAnimationFrame(frame)
}

export function InvitationCover({ onFinish, onClear }: { onFinish: () => void; onClear: () => void }) {
  const cover = useRef<HTMLDivElement>(null)
  const [openingNow, setOpening] = useState(false)
  const [guard] = useState(() => guardOpening(onFinish, wedding.card, scrollMode))

  useLayoutEffect(() => {
    const root = cover.current!
    const previous = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    root.focus({ preventScroll:true })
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
      if (scrollMode || nikahMode || valimaMode || wedding.card === 'all') root.inert = true
      onClear()
    }
    const open = () => guard.start(() => {
      if (button.matches(':focus-visible')) root.querySelector<HTMLButtonElement>('.skip')?.focus({preventScroll:true})
      setOpening(true)
      context.add(() => unfold(release, guard.finish))
    })
    const button = root.querySelector<HTMLButtonElement>('.open-button')!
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
    return () => { if (openingNow) guard.cancel() }
  }, [openingNow, guard])

  return <div className="cover" tabIndex={-1} ref={cover} role="dialog" aria-modal="true"
    aria-label={occasion + ' invitation'} style={{ '--art':'url("' + art + '")' } as CSSProperties}>
    <div className="matte"/>
    <div className="stage">
      <img className="texture-source" alt="" src={art} fetchPriority="high" onError={guard.finish}/>
      <div className="outer-mask"/>
      <Opening/>
      <button type="button" className="open-button" disabled={openingNow} aria-label={'Open ' + occasion + ' invitation'}>
        <span className="prompt">{Opening.action}</span>
      </button>
    </div>
    <button className="skip" type="button" onClick={guard.finish}>Skip intro <span aria-hidden="true">›</span></button>
  </div>
}
