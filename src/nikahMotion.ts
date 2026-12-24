import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function mountNikahMotion(main:HTMLElement) {
  main.classList.add('jasmine')
  const one = (s:string) => main.querySelector<HTMLElement>(s)!
  const track = one('.jasmine-track')
  const sheet = one('.jasmine-sheet')
  const family = one('.jasmine-family')
  const page = one('.jasmine-page')
  const photo = page.querySelector('img')!

  const ornaments = gsap.context(()=>{
    const draw = (trigger:string,start:string,end:string) => gsap.timeline({
      defaults:{ease:'none',duration:1},
      scrollTrigger:{trigger,start,end,scrub:true,invalidateOnRefresh:true},
    })
    draw('.hero','top top','bottom 18%')
      .to('.hero .bouquet',{x:(i:number)=>i%2?17:-17,y:-20},0)
    draw('.blessing','top 96%','top 58%')
      .fromTo('.blessing .jasmine-arch path[pathLength]',{strokeDashoffset:1},{autoRound:false,strokeDashoffset:0})
    draw('#nikah-schedule .thread','top 64%','bottom 54%')
      .fromTo('.jasmine-ink',{strokeDashoffset:1},{autoRound:false,strokeDashoffset:0})
    draw('.dua','top 95%','top 60%')
      .fromTo('.dua .jasmine-arch path[pathLength]',{strokeDashoffset:1},{autoRound:false,strokeDashoffset:0},0)
      .fromTo('.dua',{'--lattice':.04},{'--lattice':.23},0)
  },main)

  function portraitScene() {
    const divider = one('.jasmine-family>.divider')
    const origin = divider.getBoundingClientRect().top - sheet.getBoundingClientRect().top
    const peak = one('.portrait').offsetTop
    const t = gsap.timeline({
      defaults:{ease:'none'},
      scrollTrigger:{trigger:track,start:'top top',end:()=>'+='+(track.offsetHeight-sheet.offsetHeight),
        scrub:true,invalidateOnRefresh:true},
    })
    t.fromTo('.parents',{opacity:1},{opacity:0,duration:.09},.08)
      .fromTo(divider,{y:0},{y:peak-origin-18,duration:.12,ease:'power1.inOut'},.11)
      .to(divider,{opacity:0,duration:.085},.245)
      .fromTo('.portrait>svg',{opacity:0},{opacity:.88,duration:.055},.18)
      .fromTo('.portrait>svg',{scale:.96},{scale:1,duration:.25},.37)
      .fromTo('.portrait>svg path',{strokeDashoffset:1},{autoRound:false,strokeDashoffset:0,duration:.29,ease:'power1.out'},.18)
      .to('.portrait>svg',{opacity:0,duration:.14},.54)
      .fromTo('.jasmine-sides svg',{x:(i:number)=>i?-28:28,opacity:0},
        {x:0,opacity:.8,duration:.2,ease:'power1.out'},.19)
      .to('.jasmine-sides svg',{opacity:0,duration:.15},.4)
      .fromTo('.portrait',{'--mount':0},{'--mount':1,duration:.24},.29)
      .fromTo(photo,{'--bloom':'-6%'},{'--bloom':'13%',duration:.21,ease:'power1.out'},.19)
      .to(photo,{'--bloom':'122%',duration:.22,ease:'power1.inOut'},.4)
      .fromTo('.expand-art',{autoAlpha:0},{autoAlpha:1,duration:.06},.62)
      .fromTo('.letter',{'--rule':0},{'--rule':1,duration:.16},.62)
      .fromTo('.letter>h2,.letter>p:not(.signature)',{opacity:0,'--scene-ink':0},{opacity:1,'--scene-ink':1,duration:.09},.78)
    page.querySelectorAll('.pen').forEach((pen,i)=>{
      t.fromTo(pen,{strokeDashoffset:1},{autoRound:false,strokeDashoffset:0,duration:[.06,.025,.065][i]},[.85,.91,.935][i])
    })
  }

  // Measure only the layout wrappers. Their contents can move without changing the scroll range.
  let scene:gsap.Context | undefined
  let previous = ''
  let frame = 0
  let active = true
  function measure() {
    frame = 0
    const height = window.innerHeight
    const failed = photo.complete && !photo.naturalWidth
    const signature = [height,track.offsetWidth,page.offsetHeight,family.offsetHeight,failed,one('.letter').offsetHeight].join('/')
    if (previous === signature) return
    previous = signature
    scene?.revert()
    const fits = height >= 650 && height > window.innerWidth
      && Math.max(page.offsetHeight,family.offsetHeight)+26 <= height
    track.classList.toggle('is-held',fits && !failed)
    track.classList.toggle('no-portrait',failed)
    scene = fits && !failed ? gsap.context(portraitScene,track) : undefined
    ScrollTrigger.refresh()
  }
  function schedule() {
    if (active && !frame) frame = requestAnimationFrame(measure)
  }
  const resize = typeof ResizeObserver==='undefined' ? null : new ResizeObserver(schedule)
  for (const el of [page,family,track,one('.letter')]) resize?.observe(el)
  const near = typeof IntersectionObserver==='undefined' ? null : new IntersectionObserver(entries=>{
    if (!entries.some(e=>e.isIntersecting)) return
    near?.disconnect()
    photo.loading='eager'
    photo.decode?.().catch(schedule)
  },{rootMargin:'110% 0px'})
  near?.observe(track)
  photo.addEventListener('error',schedule)
  photo.addEventListener('load',schedule)
  window.addEventListener('resize',schedule)
  document.fonts.ready.then(schedule)
  measure()
  return ()=>{
    active=false
    cancelAnimationFrame(frame)
    resize?.disconnect()
    near?.disconnect()
    photo.removeEventListener('error',schedule)
    photo.removeEventListener('load',schedule)
    window.removeEventListener('resize',schedule)
    scene?.revert()
    ornaments.revert()
    track.classList.remove('is-held','no-portrait')
    main.classList.remove('jasmine')
  }
}
