import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// All reading surfaces stay in flow. Only decoration is scrubbed.
export function mountAlbum(main:HTMLElement) {
  main.classList.add('album')
  const context = gsap.context(() => {
    function draw(trigger:Element, start='top 90%', end='center 50%') {
      return gsap.timeline({ defaults:{ ease:'none', duration:1 },
        scrollTrigger:{ trigger, start, end, scrub:true, invalidateOnRefresh:true } })
    }
    const trace = { strokeDashoffset:0, autoRound:false }
    for (const intro of main.querySelectorAll('.blessing,.parents')) {
      draw(intro,'top 95%','bottom 70%')
        .fromTo(intro.querySelector('.divider'),{scaleX:.45},{scaleX:1})
    }
    const portrait = main.querySelector('.portrait')!
    draw(portrait).fromTo(portrait.querySelectorAll('svg path'),{strokeDashoffset:1},trace)
    for (const article of main.querySelectorAll('article')) {
      const find = (s:string) => article.querySelector(s)!
      if (article.id === 'nikah') {
        draw(find('.nikah-art')).fromTo(article.querySelectorAll('.jasmine-arch [pathLength]'),{strokeDashoffset:1},trace)
      } else if (article.id === 'barat') {
        draw(article,'top 96%','top 5%')
          .fromTo(article.querySelectorAll('.chandelier'),{y:-30},{y:0,duration:.65},0)
          .fromTo(find('.shutters i'),{xPercent:0},{xPercent:-82,duration:.64},.36)
          .fromTo(find('.shutters i+i'),{xPercent:0},{xPercent:82,duration:.64},.36)
        draw(find('.canopy-thread'),'top 76%','bottom 59%')
          .fromTo(find('.canopy-thread path'),{strokeDashoffset:1},trace,0)
          .fromTo(find('.canopy-thread circle'),{opacity:.12},{opacity:1,duration:.22},.78)
      } else {
        draw(find('.luncheon'),'top 90%','bottom 58%')
          .fromTo(find('.sunlight'),{xPercent:-120},{xPercent:120})
      }
      for (const stem of article.querySelectorAll('.thread svg')) {
        draw(stem,'top 65%','bottom 59%')
          .fromTo(stem.querySelector('[pathLength]'),{strokeDashoffset:1},trace)
      }
    }
    for (const edge of main.querySelectorAll('.daybreak')) {
      const find = (s:string) => edge.querySelector(s)!
      draw(edge,'center 82%','center 38%')
        .fromTo(find('.gold-rule'),{scaleX:0},{scaleX:1,duration:.22},0)
        .fromTo(find('.paper-fold'),{xPercent:0,rotation:0},{xPercent:-104,rotation:-6,duration:.6,ease:'power1.inOut'},.18)
        .fromTo(find('.bookmark'),{yPercent:-110},{yPercent:0,duration:.45},.31)
        .fromTo(find('.page-jewel'),{opacity:0},{opacity:1,duration:.16},.44)
        .fromTo(find('.page-jewel svg'),{scale:.04,rotation:-30},{scale:1,rotation:0,duration:.32},.52)
        .fromTo(edge,{'--depth':.46},{'--depth':.09,duration:.28},.72)
    }
  },main)
  let alive = true
  let frame = 0
  const refresh = () => {
    if (alive && !frame) frame = requestAnimationFrame(()=>{ frame=0; ScrollTrigger.refresh() })
  }
  const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(refresh)
  resize?.observe(main)
  document.fonts.ready.then(refresh)
  const near = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting) continue
      const image = entry.target as HTMLImageElement
      near?.unobserve(image)
      image.loading = 'eager'
      image.decode?.().catch(refresh)
    }
  },{rootMargin:'100% 0px'})
  for(const img of main.querySelectorAll('.portrait img,article img')) near?.observe(img)
  return () => {
    alive=false
    cancelAnimationFrame(frame)
    near?.disconnect()
    resize?.disconnect()
    context.revert()
    main.classList.remove('album')
  }
}
