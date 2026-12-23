import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Called inside the invitation's matchMedia context. GSAP reverts the
// inline styles, timelines and ScrollTriggers when motion is switched off.
export function mountProcession(main: HTMLElement) {
  main.classList.add('procession')
  const all = (selector:string) => main.querySelectorAll<HTMLElement>(selector)
  function scene(trigger: string | Element, start = 'top 90%', end = 'bottom 30%') {
    return gsap.timeline({
      defaults: { ease:'none', duration:1 },
      scrollTrigger: { trigger, start, end, scrub:true, invalidateOnRefresh:true },
    })
  }

  // Animate different properties from the opening timeline so a guest can
  // start swiping while the doors are still clearing.
  scene('.hero', 'top top', 'bottom 18%')
    .to('.hero .frame', {scale:1.06, opacity:.45},0)
    .to('.hero-text', {yPercent:9},0)
    .to('.hero .divider', {scaleX:2.1},0)
    .to('.hero .date-group', {opacity:.72},0)
  scene('.blessing', 'top 98%', 'top 40%')
    .fromTo('.prayer-arch path[pathLength]',{strokeDashoffset:1},{strokeDashoffset:0})
    .from('.blessing .divider',{scaleX:.2},.2)
  scene('.parents','top 96%','bottom 66%')
    .from('.parents',{y:24,rotation:-1.7,scale:.95},0)
    .from('.parents strong',{y:12,opacity:.75,stagger:.32,duration:.58},.08)
    .from('.parents .divider',{scaleX:0,duration:.4},.32)

  // The sticky illustration stays within its track. Measure the track,
  // never the moving artwork, so the same scroll position gives the same pose.
  scene('.portrait-track','top 93%','bottom 36%')
    .fromTo('.portrait img',{scale:.92},{scale:1.035,duration:.8},0)
    .fromTo('.garden .bouquet',
      {xPercent:(i:number) => i ? -52 : 52, yPercent:12},
      {xPercent:0,yPercent:0,duration:.54},0)
    .fromTo('.portrait>svg path',{strokeDashoffset:1},{strokeDashoffset:0,duration:.54},0)
    .to('.portrait>svg',{opacity:.82,duration:.24},0)
    .to('.portrait>svg',{opacity:.08,duration:.3},.58)
    .fromTo('.portrait .silk',{backgroundPosition:'100% 0%'},{backgroundPosition:'0% 0%',duration:.36},.5)
    .to('.portrait .silk',{opacity:.54,duration:.18,repeat:1,yoyo:true},.5)
    .to('.portrait img',{scale:1,duration:.2},.8)
  scene('.portrait-track','top 51%','bottom 81%')
    .from('.letter h2,.letter>p:not(.signature)',{y:18,opacity:.65,duration:.48,stagger:.1},0)
    .fromTo('.letter .pen',{strokeDashoffset:1},{strokeDashoffset:0,stagger:.15,duration:.27},.43)
  if (main.querySelector('.countdown span')) {
    scene('.countdown','top 98%','bottom 74%')
      .from('.countdown .gold-rule',{scaleX:.18},0)
      .from('.countdown span',{y:12,opacity:.6,stagger:.12},0)
  }

  scene('#barat','top 95%','top 36%')
    .from('#barat .chandelier',{opacity:.22,y:-18},0)
    .from('#barat .art-arch',{scale:.86},0)
  scene('.event-art')
    .from('.event-couple',{scale:.93,yPercent:4},0)
    .fromTo('.event-art .silk',{backgroundPosition:'100% 0%'},{backgroundPosition:'0% 0%',duration:.52},.22)
    .to('.event-art .silk',{opacity:.64,duration:.26,repeat:1,yoyo:true},.22)
  // The thread and highlights reverse. Times stay readable at any position.
  for (const row of all('.schedule li')) {
    scene(row,'top 78%','bottom 68%')
      .fromTo(row.querySelector('span')!,{backgroundColor:'rgba(255,196,92,0)'},
        {backgroundColor:'rgba(255,196,92,.19)',boxShadow:'0 0 16px rgba(249,181,71,.24)'},0)
      .fromTo(row.querySelector('.thread')!,{'--progress':0},{'--progress':1},.23)
  }
  scene('.farewell-track','top 89%','bottom 28%')
    .fromTo('.farewell img',{scale:1.105},{scale:1},0)
    .fromTo('.farewell i',{y:0,rotation:-45},{y:(i:number)=>145+i*32,
      x:(i:number)=>i===1?-33:28,rotation:190,duration:.66,stagger:.09},.08)
    .to('.farewell i',{opacity:.92,repeat:1,yoyo:true,duration:.33,stagger:.09},.08)
    .from('.farewell h3,.farewell p',{opacity:.68,y:12,stagger:.06,duration:.32},.38)

  // Leave the entire atlas alone, including its touch and fullscreen handlers.
  scene('footer','top 98%','clamp(bottom 98%)')
    .from('.pavilion img',{y:22,opacity:.45,duration:.42},0)
    .fromTo('footer .pen',{strokeDashoffset:1},{strokeDashoffset:0,stagger:.12,duration:.22},.16)
    .from('.keepsake .trellis,.keepsake .arches',{opacity:0,duration:.32},.44)
    .from('.keepsake .seal',{scale:.74,opacity:.25,duration:.3},.51)
    .to('.keepsake .shine',{xPercent:480,duration:.22},.78)

  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => ScrollTrigger.refresh())
  observer?.observe(main)
  ScrollTrigger.refresh()
  return () => {
    observer?.disconnect()
    main.classList.remove('procession')
  }
}
