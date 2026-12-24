import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Measure the stationary interval, independent of how fast the sheet arrives.
// CSS supplies the travel after the sheet, with no GSAP pin or nested scroller.
export function mountProcession(main: HTMLElement) {
  main.classList.add('procession')
  const one = (selector:string) => main.querySelector<HTMLElement>(selector)!
  const tracks = [...main.querySelectorAll<HTMLElement>('.story-track')]
  const portrait = one('.portrait-page')
  const farewell = one('.farewell-page')
  const parents = one('.parents')
  const car = one('.schedule li:last-child span')
  const images = [...main.querySelectorAll<HTMLImageElement>('.portrait img,.farewell img,.event-couple')]
  const preload = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue
      preload?.unobserve(target)
      const img = target as HTMLImageElement
      img.loading = 'eager'
      img.decode?.().catch(() => {})
    }
  }, {rootMargin:'125% 0px'})
  images.forEach(img=>preload?.observe(img))

  const chrome = gsap.context(() => {
    function scene(trigger:string|Element,start:string,end:string) {
      return gsap.timeline({defaults:{ease:'none',duration:1},scrollTrigger:{trigger,start,end,scrub:true,invalidateOnRefresh:true}})
    }
    // Opening owns the hero text and clipping. These channels only move ornaments.
    const edge = (i:number) => i ? 1 : -1
    scene('.hero','top top','bottom 22%')
      .to('.frame .top',{xPercent:(i:number)=>edge(i)*36,yPercent:-42},0)
      .to('.frame .foot',{xPercent:(i:number)=>edge(i)*32,yPercent:18},0)
      .to('.hero .frame',{opacity:0,duration:.62},.21)
      .to('.hero .divider',{scaleX:2.2,transformOrigin:'50% 50%'},0)
      .fromTo('.handoff',{y:-42,opacity:0},{y:0,opacity:1,duration:.34},.3)
    scene('.blessing','top 91%','top 35%')
      .fromTo('.prayer-arch path[pathLength]',{strokeDashoffset:1},{strokeDashoffset:0})
      .fromTo('.blessing .divider',{scaleX:.22},{scaleX:1},.23)
    scene('.portrait-track','top 90%','top 12%')
      .fromTo(parents,{'--frame':'80%'},{'--frame':'0%'},0)
      .fromTo('.parents .divider',{scaleX:.28},{scaleX:1},0)
    scene('.dusk','top 97%','bottom 62%')
      .fromTo('.dusk i',{scaleX:.74,scaleY:.17},{scaleX:1.28,scaleY:.97})
    scene('#barat','top 96%','top 51%')
      .fromTo('.chandelier',{y:-40,x:(i:number)=>edge(i)*16,opacity:.42},{x:0,y:0,opacity:1})
    scene('.event-art','top 89%','bottom 52%')
      .fromTo('.shutters i',{xPercent:(i:number)=>-edge(i)*142},{xPercent:0,duration:.7},0)
      .fromTo('.event-couple',{scale:.96,y:16},{scale:1,y:0,duration:.56},.44)
    for (const row of main.querySelectorAll<HTMLElement>('.schedule li')) {
      const line = scene(row,'top 58%','bottom 58%')
      const path = row.querySelector('path')!
      if (row.dataset.icon==='procession') {
        line.fromTo(path,{strokeDasharray:'1',strokeDashoffset:.24},{strokeDashoffset:0,duration:.65},.12)
      } else if (row.dataset.icon==='dish'||row.dataset.icon==='car') {
        line.fromTo(path,{stroke:'#daba83'},{stroke:'#fff8c0',strokeWidth:2.2,duration:.32,yoyo:true,repeat:1},.15)
      }
      line.fromTo(row.querySelector('span')!,{'--lit':0},{'--lit':1,duration:.5,yoyo:true,repeat:1},0)
      const curl = row.querySelector('.filigree')
      if (curl) scene(curl.parentElement!,'top 58%','bottom 58%')
        .fromTo(curl,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0})
    }
    scene('footer','top 92%','clamp(bottom 99%)')
      .fromTo('footer .pen',{strokeDashoffset:1},{strokeDashoffset:0,stagger:.14,duration:.24},0)
      .fromTo('.keepsake .trellis path',{x:(i:number)=>edge(i)*34,opacity:0},{x:0,opacity:1,duration:.38},.36)
      .fromTo('.keepsake .shine',{xPercent:0},{xPercent:480,duration:.26},.74)
  },main)

  function stage(track:HTMLElement,focus:number,reading:number,exit:number) {
    const sheet = track.firstElementChild as HTMLElement
    return gsap.timeline({
      defaults:{ease:'none'},
      scrollTrigger:{
        trigger:track, start:()=> 'top '+getComputedStyle(sheet).top,
        end:()=>'+='+(track.offsetHeight-sheet.offsetHeight), scrub:true, invalidateOnRefresh:true,
      },
    }).addLabel('entry',0).addLabel('focus',focus).addLabel('reading',reading).addLabel('exit',exit)
      .to({clock:0},{clock:1,duration:1},0)
  }

  function familyScene() {
    const t = stage(tracks[0],.38,.72,.9)
    const rise = Math.min(90,portrait.offsetHeight*.115)
    const divider = one('.parents .divider')
    const origin = divider.getBoundingClientRect().top - parents.parentElement!.getBoundingClientRect().top
    const apex = portrait.offsetTop + rise + 24
    t.fromTo('.portrait-page .portrait',{y:rise},{y:0,duration:.19,ease:'power1.inOut'},.53)
      .fromTo(parents,{opacity:1},{opacity:0,duration:.125},.015)
      .fromTo('.arch-divider',{opacity:0},{opacity:1,duration:.125},.015)
      .fromTo('.arch-divider',{y:origin,scale:1},{y:apex,scale:1.52,duration:.115,ease:'power1.inOut'},.1)
      .to('.arch-divider',{opacity:0,duration:.09},.23)
      .fromTo('.portrait img',{'--reveal':'-12%',scale:.965},
        {'--reveal':'112%',scale:1,duration:.44,ease:'power1.out'},.13)
      .fromTo('.portrait .silk',{backgroundPosition:'96% 0%',opacity:0},
        {backgroundPosition:'0% 0%',duration:.14},.58)
      .to('.portrait .silk',{opacity:.47,repeat:1,yoyo:true,duration:.07},.58)
      .fromTo('.letter',{opacity:0,'--scene-ink':0},{opacity:1,'--scene-ink':1,duration:.1},.68)
    main.querySelectorAll('.letter .pen').forEach((pen,i)=>{
      t.fromTo(pen,{strokeDashoffset:1},{strokeDashoffset:0,duration:[.077,.036,.08][i]},[.73,.807,.843][i])
    })
    // Keep the actual button in the document. Give it a hit area only once
    // the picture underneath is visible, including after a reverse swipe.
    t.fromTo('.expand-art',{autoAlpha:0},{autoAlpha:1,duration:.05},.68)
  }

  function departureScene() {
    const t = stage(tracks[1],.45,.68,.88)
    const line = one('.guiding-thread path')
    const sheet = tracks[1].firstElementChild as HTMLElement
    const travel = tracks[1].offsetHeight-sheet.offsetHeight
    const drop = farewell.offsetTop+16
    const box = tracks[1].getBoundingClientRect()
    const icon = car.getBoundingClientRect()
    const x = (icon.left+icon.width/2-box.left)*360/box.width
    const start = icon.top+icon.height/2-box.top
    // Interpolate from fixed endpoints so refreshing halfway through a swipe
    // cannot overwrite the starting position with the current one.
    const threadAt = (distance:number) => {
      const y = (start-distance)*160/drop
      return { d:'M'+x+' '+y+' C'+x+' '+(y+32)+' 180 128 180 160' }
    }
    t.fromTo(line,{attr:threadAt(0)},{attr:threadAt(travel),duration:1},0)
      .fromTo(line,{strokeDashoffset:1,opacity:1},{strokeDashoffset:0,duration:.17},0)
      .to(line,{opacity:0,duration:.17},.2)
      .fromTo(farewell,{'--light':0},{'--light':1,duration:.25},0)
      .fromTo('.ember',{opacity:0,scale:.35},{opacity:1,scale:1,duration:.12},.13)
      .fromTo('.canopy',{opacity:0},{opacity:.82,duration:.18},.17)
      .fromTo('.canopy path[pathLength]',{strokeDashoffset:1},{strokeDashoffset:0,duration:.23},.17)
      .fromTo('.canopy g g',{opacity:0},{opacity:1,duration:.055,stagger:(i:number)=>i%5*.036},.205)
      .fromTo('.farewell img',{'--opening':'-16%',scale:1.066},
        {'--opening':'86%',duration:.26,ease:'power1.out'},.22)
      .to('.farewell img',{scale:1,duration:.23},.48)
      .set('.farewell i',{x:0,y:0,rotation:0,opacity:0},0)
      .to('.farewell i',{x:(i:number)=>i===1?-36:32,y:(i:number)=>95-i*14,rotation:114,duration:.19,stagger:.02},.42)
      .to('.farewell i',{opacity:.96,repeat:1,yoyo:true,duration:.095,stagger:.02},.42)
      .fromTo('.farewell :is(h3,p)',{opacity:0,'--scene-ink':0},{opacity:1,'--scene-ink':1,duration:.15},'reading')
      .fromTo('.farewell-page>.gold-rule',{scaleX:0},{scaleX:1,duration:.12},'exit')
  }

  let active = true
  let frame = 0
  let scenes:gsap.Context | undefined
  let previous = ''
  function measure() {
    const height = window.innerHeight
    const signature = [height,main.offsetWidth,portrait.offsetHeight,parents.offsetHeight,farewell.offsetHeight,
      one('.hero').offsetHeight,one('.blessing').offsetHeight,one('.schedule').offsetHeight,one('.countdown')?.offsetHeight].join('-')
    if (previous === signature) return
    previous = signature
    scenes?.revert()
    const fits = (h:number) => height>=650 && h+26<=height
    const holdPortrait = fits(Math.max(portrait.offsetHeight,parents.offsetHeight+32)) && !(images[0].complete && !images[0].naturalWidth)
    const holdFarewell = fits(farewell.offsetHeight+80) && !(images.at(-1)?.complete && !images.at(-1)?.naturalWidth)
    tracks[0].classList.toggle('held',holdPortrait)
    tracks[1].classList.toggle('held',holdFarewell)
    if (holdFarewell) {
      const thread = one('.guiding-thread')
      const drop = farewell.offsetTop + 16
      thread.style.setProperty('--drop',drop+'px')
      // Reclaim only the unused space below the rule, without moving the reading position.
      const spare = farewell.parentElement!.offsetHeight - farewell.offsetTop - farewell.offsetHeight
      tracks[1].style.setProperty('--exit-offset', -Math.max(0, spare-12)+'px')
    }
    scenes = gsap.context(()=>{
      if (holdPortrait) familyScene()
      if (holdFarewell) departureScene()
    },main)
    ScrollTrigger.refresh()
  }
  const schedule = () => {
    if (!active || frame) return
    frame = requestAnimationFrame(()=>{frame=0; measure()})
  }
  const observer = typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule)
  for (const node of [main,portrait,parents,farewell]) observer?.observe(node)
  window.addEventListener('resize',schedule)
  const sync = () => ScrollTrigger.update()
  window.addEventListener('hashchange',sync)
  window.addEventListener('pageshow',sync)
  const failed = () => { previous=''; schedule() }
  images.forEach(img=>img.addEventListener('error',failed))
  document.fonts.ready.then(schedule)
  measure()
  return () => {
    active=false
    cancelAnimationFrame(frame)
    window.removeEventListener('resize',schedule)
    window.removeEventListener('hashchange',sync)
    window.removeEventListener('pageshow',sync)
    observer?.disconnect()
    preload?.disconnect()
    images.forEach(img=>img.removeEventListener('error',failed))
    scenes?.revert()
    chrome.revert()
    one('.guiding-thread').style.removeProperty('--drop')
    tracks[1].style.removeProperty('--exit-offset')
    tracks.forEach(t=>t.classList.remove('held'))
    main.classList.remove('procession')
  }
}