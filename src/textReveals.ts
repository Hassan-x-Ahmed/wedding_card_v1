import { gsap } from 'gsap'
import type { ScrollTrigger } from 'gsap/ScrollTrigger'

// Paint the existing text ranges so kerning, wrapping, selection and accessible
// names stay intact. Leave live values, Arabic, navigation and controls alone.
const headings = 'h2,h3,h4,strong'
const copy = [
  '.blessing blockquote', '.blessing cite', '.parents strong', '.parents p',
  '.letter h2', '.letter p:not(.signature)', 'article h2', 'article .chapter',
  'article .mood', 'article .arrival', '.schedule h4', '.dua p:not([lang])',
  '.farewell h3', '.farewell p', '.photos h3', '.photos p', '.venue h3',
  '.help h2', '.help p', 'footer h2', 'footer>p:not(.signature)',
].join(',')

export function mountTextReveals(main:HTMLElement) {
  if (!CSS.highlights || !CSS.supports('color','rgb(from red r g b / .5)')) return

  // Each group has a slightly later start within the same short scroll interval.
  const steps = Array.from({length:24}, (_,i) => ({
    name:'invitation-ink-'+i, ranges:new Highlight(),
  }))
  const style = document.createElement('style')
  style.media = 'screen and (prefers-reduced-motion: no-preference)'
  style.textContent = steps.map(({name},i) => `
    ::highlight(${name}) {
      color:rgb(from var(--ink-color) r g b /
        clamp(0, calc(2 * var(--scene-ink, var(--scroll-ink, 1)) - ${i/(steps.length-1)}), 1));
    }`).join('')
  document.head.append(style)

  const afterMap:ScrollTrigger[] = []
  const elements = main.querySelectorAll<HTMLElement>(copy)
  for (const el of elements) {
    const parts:Range[] = []
    const tokens = el.matches(headings) ? /\S/gu : /\S+/gu
    for (const node of el.childNodes) {
      if (!(node instanceof Text)) continue
      for (const match of node.data.matchAll(tokens)) {
        const range = new Range()
        range.setStart(node,match.index)
        range.setEnd(node,match.index+match[0].length)
        parts.push(range)
      }
    }
    parts.forEach((range,i) => {
      const index = Math.round(i*(steps.length-1)/Math.max(1,parts.length-1))
      steps[index].ranges.add(range)
    })
    el.style.setProperty('--ink-color',getComputedStyle(el).color)
    const reveal = gsap.fromTo(el,{'--scroll-ink':0},{
      '--scroll-ink':1, ease:'none',
      scrollTrigger:{trigger:el,start:'clamp(top 99%)',end:'clamp(top 81%)',scrub:true},
    })
    if (el.closest('.help,footer')) afterMap.push(reveal.scrollTrigger!)
  }

  // If the map switches to its shorter offline fallback, the closing text
  // moves up. Remeasure only these reveals, leaving the artwork untouched.
  const map = main.querySelector('.atlas')
  const resize = typeof ResizeObserver === 'undefined' ? null :
    new ResizeObserver(()=>afterMap.forEach(trigger=>trigger.refresh()))
  if (map) resize?.observe(map)
  for (const {name,ranges} of steps) CSS.highlights.set(name,ranges)
  return () => {
    resize?.disconnect()
    for (const {name} of steps) CSS.highlights.delete(name)
    style.remove()
    elements.forEach(el=>el.style.removeProperty('--ink-color'))
  }
}
