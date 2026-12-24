import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function mountValimaMotion(main:HTMLElement) {
  main.classList.add('afternoon')
  const one = (selector:string) => main.querySelector<HTMLElement>(selector)!
  const track = one('.table-track')
  const sheet = one('.table-sheet')
  const heading = one('.table-heading')
  const art = one('.table-art')
  const lunch = one('.luncheon')
  const images = [...main.querySelectorAll<HTMLImageElement>('.portrait img,.table-art img')]
  const trace = {strokeDashoffset:0,autoRound:false}

  const stationery = gsap.context(()=>{
    function draw(trigger:Element|string,start:string,end:string) {
      return gsap.timeline({defaults:{ease:'none',duration:1},
        scrollTrigger:{trigger,start,end,scrub:true,invalidateOnRefresh:true}})
    }
    draw('.portrait','top 97%','center 51%')
      .fromTo('.parents .divider',{scaleX:.75},{scaleX:1,duration:.35},0)
      .fromTo('.portrait img',{clipPath:'ellipse(0% 0% at 61% 68%)'},
        {clipPath:'ellipse(102% 105% at 61% 68%)',ease:'power1.out'},0)
      .fromTo('.rose-left',{x:14,y:12},{x:-9,y:-10},0)
      .fromTo('.rose-right',{x:-14,y:-12},{x:9,y:10},0)
      .fromTo('.expand-art',{autoAlpha:0},{autoAlpha:1,duration:.15},.84)
    draw('.letter','top 98%','top 69%')
      .fromTo('.letter h2,.letter>p:not(.signature)',{y:8,opacity:.3},{y:0,opacity:1})
    const sign = draw('.letter .signature','top 95%','bottom 74%')
    main.querySelectorAll('.letter .pen').forEach((pen,i)=>{
      sign.fromTo(pen,{strokeDashoffset:1},{...trace,duration:[.43,.16,.41][i]},[0,.43,.59][i])
    })
    for(const row of main.querySelectorAll('#valima-schedule li')) {
      draw(row,'top 60%','bottom 60%')
        .fromTo(row.querySelector('span')!,{'--halo':0},{'--halo':1,duration:.5,yoyo:true,repeat:1})
      const ink = row.querySelector('.rose-ink')
      if (ink) draw(ink.parentElement!,'top 60%','bottom 60%').fromTo(ink,{strokeDashoffset:1},trace)
    }
  },main)

  function tableScene() {
    // Move the bouquet towards the centrepiece without scaling the table.
    const rise = art.offsetHeight * .045
    const travel = () => track.offsetHeight - sheet.offsetHeight
    const t = gsap.timeline({
      defaults:{ease:'none'},
      scrollTrigger:{trigger:track,start:()=> 'top '+getComputedStyle(sheet).top,
        end:()=>'+='+travel(),scrub:true,invalidateOnRefresh:true},
    })
    t.fromTo('.event-couple',{x:0,y:0,scale:1},
      {xPercent:-5,y:-rise,scale:.98,duration:.19,ease:'power1.inOut'},.2)
      .fromTo('.bouquet-line path',{strokeDashoffset:1},{...trace,duration:.17},.2)
      .fromTo('.bouquet-line',{opacity:0},{opacity:1,duration:.07},.21)
      .to('.bouquet-line',{opacity:0,duration:.09},.415)
      .fromTo('.table-left',{x:15,y:18},{x:-4,y:-8,duration:.28},.2)
      .fromTo('.table-right',{x:-15,y:-18},{x:4,y:8,duration:.28},.2)
      .fromTo('.art-arch',{opacity:.35},{opacity:0,duration:.15},.3)
      .fromTo('.event-art',{opacity:1},{opacity:0,duration:.08,ease:'power1.in'},.32)
      .fromTo(lunch,{'--bloom':'-7%'},{'--bloom':'80%',duration:.195,ease:'power1.out'},.386)
      .fromTo('.sunlight',{backgroundPosition:'100% 0%'},{backgroundPosition:'0% 0%',duration:.2},.58)
      .fromTo('.sunlight',{opacity:0},{opacity:.75,duration:.1,repeat:1,yoyo:true},.58)
      .fromTo(lunch,{'--edge':'96%'},{'--edge':'83%',duration:.18},.78)
      .fromTo('.place-line',{'--tail':'100%'},{'--tail':'0%',duration:.22},.78)
  }

  let active = true
  let frame = 0
  let signature = ''
  let scene:gsap.Context|undefined
  function measure() {
    frame = 0
    const height = window.innerHeight
    const failed = images.map(img=>img.complete && !img.naturalWidth)
    const key = [height,innerWidth,heading.offsetHeight,track.offsetWidth,one('.letter').offsetHeight,
      getComputedStyle(document.documentElement).fontSize,...failed].join('/')
    if (signature===key) return
    signature=key
    scene?.revert()
    scene=undefined
    images.forEach((img,i)=>img.closest('figure')!.classList.toggle('missing-art',failed[i]))
    // Try the compact composition first. A tall reading block always stays in flow.
    const portrait = innerWidth<810 && height>=650 && height>innerWidth
      && parseFloat(getComputedStyle(document.documentElement).fontSize)<=18
    sheet.style.removeProperty('--lead')
    track.classList.toggle('held-table',portrait && !failed[1] && !failed[2])
    if (track.classList.contains('held-table')) {
      const top = parseFloat(getComputedStyle(sheet).top)
      if (sheet.offsetHeight+top*2>height || heading.offsetHeight>height*.34) {
        track.classList.remove('held-table')
      } else {
        sheet.style.setProperty('--lead',Math.max(0,(art.offsetHeight-lunch.offsetHeight)/2)+'px')
        scene=gsap.context(tableScene,track)
      }
    }
    ScrollTrigger.refresh()
  }
  function schedule() {
    if(active && !frame) frame=requestAnimationFrame(measure)
  }
  const resize = typeof ResizeObserver==='undefined' ? null : new ResizeObserver(schedule)
  for (const el of [heading,track,one('.letter')]) resize?.observe(el)
  const near = typeof IntersectionObserver==='undefined' ? null : new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting) continue
      const image=entry.target as HTMLImageElement
      near?.unobserve(image)
      image.loading='eager'
      image.decode?.().catch(schedule)
    }
  },{rootMargin:'110% 0px'})
  for (const image of images) {
    near?.observe(image)
    image.addEventListener('load',schedule)
    image.addEventListener('error',schedule)
  }
  window.addEventListener('resize',schedule)
  document.fonts.ready.then(schedule)
  measure()
  return ()=>{
    active=false
    cancelAnimationFrame(frame)
    near?.disconnect()
    resize?.disconnect()
    window.removeEventListener('resize',schedule)
    for(const image of images) {
      image.removeEventListener('load',schedule)
      image.removeEventListener('error',schedule)
      image.closest('figure')!.classList.remove('missing-art')
    }
    scene?.revert()
    stationery.revert()
    sheet.style.removeProperty('--lead')
    track.classList.remove('held-table')
    main.classList.remove('afternoon')
  }
}
