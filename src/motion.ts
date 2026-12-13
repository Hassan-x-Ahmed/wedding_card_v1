import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// The printed layout is complete without JS. Only decorative effects track scroll.
export function mountMotion() {
  gsap.registerPlugin(ScrollTrigger)
  const main = document.querySelector('main')!
  const media = gsap.matchMedia()
  const seen = new WeakSet<Element>()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const targets = main.querySelectorAll<HTMLElement>(
      '.blessing,.portrait,.letter,.countdown,article,.event-art,li,.venue,.atlas,footer,footer .seal'
    )
    for (const trigger of targets) {
      if (seen.has(trigger)) continue
      const reveal = () => {
        seen.add(trigger)
        trigger.classList.remove('waiting')
        if (trigger.getBoundingClientRect().bottom > 0) trigger.classList.add('revealed')
      }
      if (trigger.getBoundingClientRect().top > window.innerHeight * .84) trigger.classList.add('waiting')
      ScrollTrigger.create({ trigger, start: 'top 84%', once: true, onEnter: reveal, onLeave: reveal })
    }
    // Hold the furthest point reached so scrolling back never erases an illustration.
    for (const node of main.querySelectorAll<HTMLElement>('.thread,.daybreak')) {
      let progress = 0
      const update = (value: number) => {
        progress = Math.max(value, progress)
        node.style.setProperty('--progress', String(progress))
      }
      const line = ScrollTrigger.create({
        trigger: node, start: 'top 84%', end: 'bottom 84%', once: true,
        onUpdate: self => update(self.progress), onLeave: () => update(1),
      })
      update(line.progress)
    }
    const hero = main.querySelector('.hero')!
    gsap.timeline({ scrollTrigger: {trigger: hero, start:'top top', end:'bottom top', scrub:true} })
      .to(hero.querySelectorAll('.top'), { translateY: 8, ease: 'none' }, 0)
      .to(hero.querySelectorAll('.foot'), { translateY: -9, ease: 'none' }, 0)
      .to(hero.querySelector('.divider'), { opacity: 0, ease:'none' }, 0)
    const size = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => ScrollTrigger.refresh())
    size?.observe(main)
    return () => {
      size?.disconnect()
      targets.forEach(node => node.classList.remove('waiting', 'revealed'))
      main.querySelectorAll<HTMLElement>('.thread,.daybreak').forEach(node => node.style.removeProperty('--progress'))
    }
  })
  return () => media.revert()
}
