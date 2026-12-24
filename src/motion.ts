import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { wedding } from './data/wedding'
import { mountTextReveals } from './textReveals'
import { mountAlbum } from './albumMotion'
import { mountValimaMotion } from './valimaMotion'
import { mountNikahMotion } from './nikahMotion'
import { nikahMode, scrollMode, valimaMode } from './scrollMode'
import { mountProcession } from './procession'

// The printed layout is complete without JS.
export function mountMotion() {
  gsap.registerPlugin(ScrollTrigger)
  const main = document.querySelector('main')!
  const media = gsap.matchMedia()
  const seen = new WeakSet<Element>()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    if (wedding.card === 'all') return mountAlbum(main)
    if (scrollMode) return mountProcession(main)
    const stopScenes = valimaMode ? mountValimaMotion(main) : nikahMode ? mountNikahMotion(main) : undefined
    let active = true
    const targets = main.querySelectorAll<HTMLElement>(stopScenes ? '.countdown,.keepsake,footer,footer .seal' :
      '.parents,.dua,.vignette,.keepsake,.blessing,.portrait,.letter,.countdown,article,.nikah-art,.event-art,li,.venue,.atlas,footer,footer .seal'
    )
    // A fragment jump should land on finished stationery, even on a slow device.
    const finish = (element: HTMLElement) => {
      seen.add(element)
      element.classList.remove('waiting', 'revealed')
    }
    const jump = () => {
      const target = document.getElementById(location.hash.slice(1))
      if (!target) return
      const scope = target.closest('article,section,header,footer') ?? target
      targets.forEach(node => {
        if (scope.contains(node) || node.getBoundingClientRect().bottom <= 0) finish(node)
      })
    }
    jump()
    window.addEventListener('hashchange', jump)
    for (const trigger of targets) {
      if (seen.has(trigger)) continue
      const start = trigger.matches('.event-art,.nikah-art') ? 90
        : trigger.matches('.portrait,.letter,li,footer .seal') ? 88
        : trigger.matches('.blessing') ? 82 : 85
      if (trigger.getBoundingClientRect().top < window.innerHeight * start / 100) {
        finish(trigger)
        continue
      }
      trigger.classList.add('waiting')
      const show = () => {
        if (!active || seen.has(trigger)) return
        if (trigger.getBoundingClientRect().bottom <= 0) return finish(trigger)
        seen.add(trigger)
        trigger.classList.remove('waiting')
        trigger.classList.add('revealed')
      }
      const reveal = (self: ScrollTrigger) => {
        if (seen.has(trigger)) return
        if (Math.abs(self.getVelocity()) > 2400) return finish(trigger)
        const image = trigger.querySelector<HTMLImageElement>(':scope > img, :scope > .pavilion img')
        if (!image?.decode) return show()
        // Never hide information while waiting for lazy artwork.
        image.loading = 'eager'
        const fallback = window.setTimeout(() => { if (active) finish(trigger) }, 950)
        image.decode().then(show, () => { if (active) finish(trigger) })
          .finally(() => window.clearTimeout(fallback))
      }
      ScrollTrigger.create({ trigger, start: 'top ' + start + '%', once: true,
        onEnter: reveal, onLeave: () => finish(trigger) })
    }
    // Hold the furthest point reached so scrolling back never erases an illustration.
    const lines = stopScenes ? [] : main.querySelectorAll<HTMLElement>('.thread,.daybreak')
    for (const node of lines) {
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
    if (!stopScenes) gsap.timeline({ scrollTrigger: {trigger: hero, start:'top top', end:'bottom top', scrub:true} })
      .to(hero.querySelectorAll('.top'), { translateY: 8, ease: 'none' }, 0)
      .to(hero.querySelectorAll('.foot'), { translateY: -9, ease: 'none' }, 0)
      .to(hero.querySelector('.divider'), { opacity: 0, ease:'none' }, 0)
    const size = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => ScrollTrigger.refresh())
    size?.observe(main)
    return () => {
      stopScenes?.()
      active = false
      window.removeEventListener('hashchange', jump)
      size?.disconnect()
      targets.forEach(node => node.classList.remove('waiting', 'revealed'))
      lines.forEach(node => node.style.removeProperty('--progress'))
    }
  })
  if (wedding.card === 'all' || scrollMode || nikahMode || valimaMode) {
    media.add('(prefers-reduced-motion: no-preference)', () => mountTextReveals(main))
  }
  return () => media.revert()
}
