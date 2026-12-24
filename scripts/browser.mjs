// Exercise the production output with no live map tile requests.
import assert from 'node:assert/strict'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { preview } from 'vite'

const disk = process.env.CARD_DISK === '1'
const server = disk ? null : await preview({ configFile: false, appType: 'mpa', preview: { host: '127.0.0.1', port: 4174, strictPort: true } })
const browser = await chromium.launch({channel:'chrome', headless:true})
const origin = 'http://127.0.0.1:4174'
async function newPage(options) {
  const page = await browser.newPage(options)
  if (disk) await page.route(origin+'/**',route=>{
    const path = new URL(route.request().url()).pathname
    if (!/^\/(?:invite\/[a-f0-9]{32}|(?:nikah|barat|valima|wedding)-[a-f0-9]{8})\/(?:[\w.-]+\/)*[\w.-]*$/.test(path) || path.includes('..')) return route.abort()
    const file = 'dist'+path+(path.endsWith('/')?'index.html':'')
    return existsSync(file) ? route.fulfill({path:file}) : route.fulfill({status:404,body:''})
  })
  return page
}
const errors = []
const tile = await sharp({create:{ width:256, height:256, channels:3, background:'#f3ede2' }}).png().toBuffer()
const checked = new Set()
const gallery = {}
const proofs = process.env.CARD_PROOFS === 'true'
try {
  const folders = await readdir('dist/invite')
  const barat = folders.find(dir=>existsSync('dist/invite/'+dir+'/invitation-barat.jpg'))
  for (const folder of [barat,...folders.filter(dir=>dir!==barat)]) {
    const dir = 'dist/invite/' + folder + '/'
    const legacyUrl = origin + '/invite/' + folder + '/'
    const page = await newPage({ reducedMotion: 'reduce', viewport:{ width:390, height:844 }, timezoneId:'America/New_York' })
    page.on('pageerror', e => errors.push(e.message))
    await page.clock.setFixedTime(new Date('2026-12-21T10:00:00Z'))
    await page.route('https://tile.openstreetmap.org/**', r => r.fulfill({contentType:'image/png', body:tile}))
    await page.goto(legacyUrl)
    await page.locator('.countdown').waitFor()
    await page.evaluate(() => document.fonts.ready)
    const card = await page.locator('html').getAttribute('data-card')
    const url = origin + '/' + (card === 'all' ? 'wedding' : card) + '-' + folder.slice(0, 8) + '/'
    checked.add(card)
    const ids = card === 'all' ? ['nikah','barat','valima'] : [card]
    assert.deepEqual(await page.locator('article').evaluateAll(items => items.map(e => e.id)), ids)
    // Both shimmer layers must use the couple image, even under nested guest paths.
    const masks = await page.locator('.event-art').evaluateAll(art => art.map(figure => {
      const image = figure.querySelector('.event-couple').src
      return [getComputedStyle(figure, '::after').maskImage, getComputedStyle(figure.querySelector('.silk')).maskImage]
        .every(mask => mask === 'url("' + image + '")')
    }))
    assert.deepEqual(masks, ids.filter(id => id !== 'nikah').map(() => true), card + ' artwork masks')
    assert.equal(await page.locator('.cover').count(), 0)
    assert.equal(await page.locator('.parents').count(),1)
    assert.equal(await page.locator('.dua').count(),Number(ids.includes('nikah')))
    assert.equal(await page.locator('.farewell').count(),Number(ids.includes('barat')))
    assert.equal(await page.locator('.luncheon').count(),Number(ids.includes('valima')))
    assert.equal(await page.locator('article>.chapter').count(),card === 'all' ? 3 : 0)
    if (card === 'all') await page.locator('.date-strip a[aria-current][href="#nikah"]').waitFor()
    if (proofs && card === 'all') {
      for (const name of ['parents','dua','farewell','luncheon','help']) {
        const figure = page.locator('.'+name)
        await figure.scrollIntoViewIfNeeded()
        await figure.evaluate(el => Promise.all([...el.querySelectorAll('img')].map(img=>img.decode())))
        await writeFile('node_modules/.tmp/' + name + '.jpg', await figure.screenshot({type:'jpeg'}))
      }
      await page.evaluate(()=>scrollTo(0,0))
    }
    assert.equal(await page.locator('.atlas').count(), 1)
    const save = await page.locator('.save-card').getAttribute('href')
    assert.ok(save.endsWith('invitation-' + card + '.jpg'))
    for (const prefix of ['share','invitation']) {
      const bytes = await readFile(dir + prefix + '-' + card + '.jpg')
      const {width,height} = await sharp(bytes).metadata()
      assert.deepEqual([width,height], prefix === 'share' ? [1200,630] : [1080,1500])
      if (proofs) gallery[prefix+card] = bytes
    }
    if (proofs) gallery['hero'+card] = await page.screenshot()
    for (const [width,height] of [[320,568],[375,667],[430,932],[768,1024],[1440,900]]) {
      await page.setViewportSize({width,height})
      const metrics = await page.evaluate(() => {
        const hero = document.querySelector('.hero')
        const bounds = hero.getBoundingClientRect()
        const copy = hero.querySelector('.hero-text').getBoundingClientRect()
        return [document.documentElement.scrollWidth,Math.round(bounds.height),copy.left >= bounds.left && copy.right <= bounds.right]
      })
      assert.ok(metrics[0] <= width+1 && metrics[2], card + ' overflow at ' + width + ' ' + metrics)
      console.log('Layout', card, width, height, metrics[1])
    }
    await page.setViewportSize({width:390,height:844})
    await page.locator('.expand-art').click()
    await page.locator('dialog[open]').waitFor()
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    if (card === 'all') for (const id of ids) {
      await page.locator('.date-strip a[href="#' + id + '"]').click()
      await page.waitForFunction(expected => document.activeElement.id === expected, id)
    }
    if (ids.includes('nikah')) {
      assert.deepEqual(await page.locator('#nikah li time').allTextContents(),['8:00 PM','9:00 PM'])
      assert.deepEqual(await page.locator('#nikah li h4').allTextContents(),['Nikah','Dinner'])
      assert.equal(await page.locator('[download="nikah.ics"]').count(),1)
      if (card === 'all') await page.locator('.map-tabs button[aria-label^="Nikah"]').click()
      assert.match(await page.locator('.locations address').innerText(), /opposite Nasra School/)
      assert.equal(await page.locator('.mount:visible').count(),0)
      if (card === 'all') await page.locator('.both').click()
    }
    if (card !== 'nikah') {
      await page.locator('.atlas').scrollIntoViewIfNeeded()
      await page.locator('.mount[data-status="ready"]').waitFor({timeout:10000})
      assert.equal(await page.locator('.pin').count(), card === 'all' ? 2 : 1)
      if (card === 'all') {
        await page.locator('.map-tabs button[aria-label^="Valima"]').click()
        await page.locator('.locations .place').waitFor()
        assert.match(await page.locator('.locations').innerText(), /Sapphire/)
        await page.locator('.both').click()
        assert.equal(await page.locator('.place').count(), 3)
      } else {
        assert.equal(await page.locator('address').count(),1)
        assert.equal(await page.locator('.atlas .calendar-link').count(),1)
      }
    }
    await page.evaluate(async () => Promise.all([...document.images].filter(i => !i.closest('dialog,.street')).map(i => {
      i.loading='eager'
      return i.decode()
    })))
    if (card === 'all') {
      await page.emulateMedia({ reducedMotion:'no-preference' })
      await page.goto(url + '#barat')
      await page.waitForFunction(() => document.activeElement?.id === 'barat')
      await page.locator('footer').scrollIntoViewIfNeeded()
      await page.waitForFunction(() => !document.querySelector('article.waiting'))
      await page.locator('.replay').click()
      await page.locator('.open-button').click()
      await page.locator('.skip').click()
      await page.locator('.cover').waitFor({state:'detached'})
    }
    await page.close()
    // Use the real clock for the entire interaction, including focus and session memory.
    const guest = await newPage({viewport:{width:390,height:844},hasTouch:true})
    guest.on('pageerror', e => errors.push(e.message))
    await guest.route('https://tile.openstreetmap.org/**', r => r.fulfill({contentType:'image/png', body:tile}))
    guest.setDefaultTimeout(8000)
    await guest.goto(url)
    assert.equal(await guest.locator('html').getAttribute('data-card'), card)
    await guest.locator('.texture-source').evaluate(e => e.decode())
    assert.ok(await guest.locator('.surface').evaluateAll(nodes => nodes.length && nodes.every(el =>
      getComputedStyle(el).backgroundImage.includes(document.querySelector('.texture-source').src)
    )), 'Incorrect opening texture URL for ' + card)
    assert.equal(await guest.locator('main[inert]').count(), 1)
    await guest.locator('.skip').waitFor()
    for (const [width,height] of [[320,568],[375,667],[430,932],[768,1024],[1440,900],[844,390],[390,844]]) {
      await guest.setViewportSize({width,height})
      assert.ok(await guest.locator('.stage .caption,.prompt,.skip').evaluateAll(nodes => nodes.every(el => {
        const box = el.getBoundingClientRect()
        return box.top >= -1 && box.bottom <= innerHeight+1 && box.left >= -1 && box.right <= innerWidth+1
      })), 'Opening cut off at ' + width + ' on ' + card)
    }
    if (card === 'barat') {
      await checkDoors(guest)
    }
    if (card==='valima') {
      assert.equal(await guest.locator('.envelope.folded .wax').count(),1)
      assert.equal(await guest.locator('.prompt').textContent(),'Tap to unseal')
    }
    await guest.locator('.open-button').press('Enter')
    await guest.locator('.cover.cleared').waitFor()
    await guest.locator('.cover').waitFor({state:'detached'})
    assert.equal(await guest.locator('main[inert]').count(), 0)
    assert.equal(await guest.evaluate(() => document.documentElement.style.overflow), '')
    assert.equal(await guest.evaluate(() => document.activeElement.id), 'couple')
    if (card === 'barat') {
      await checkHero(guest)
      await verifyScroll(guest, url)
    }
    else {
      assert.equal(await guest.locator('.procession,.arrival-veil,.portrait-track').count(),0)
      if(card==='nikah') await verifyNikah(guest,url)
      else assert.equal(await guest.locator(card==='all'?'.jasmine,.jasmine-track':'.jasmine,.jasmine-track,#nikah-schedule').count(),0)
    }
    if(card==='valima') await verifyValima(guest,url)
    else assert.equal(await guest.locator(card==='all'?'.afternoon,.table-track':'.afternoon,.table-track,#valima-schedule').count(),0)
    if(card==='all') await verifyAlbum(guest,url)
    await guest.reload()
    await guest.locator('.replay').waitFor({state:'attached'})
    assert.equal(await guest.locator('.cover').count(), 0)
    await guest.locator('.replay').click()
    await guest.locator('.open-button').waitFor()
    if (card === 'barat') await checkDoors(guest)
    await guest.keyboard.press('Escape')
    await guest.locator('.cover').waitFor({state:'detached'})
    if (card === 'barat') await checkHero(guest)
    await guest.close()
    const direct = await newPage()
    await direct.route('https://tile.openstreetmap.org/**', r => r.fulfill({contentType:'image/png', body:tile}))
    await direct.goto(url + '#' + ids[0])
    await direct.locator('.replay').waitFor({state:'attached'})
    assert.equal(await direct.locator('.cover').count(),0)
    assert.equal(await direct.evaluate(() => document.activeElement.id),ids[0])
    await direct.close()
    if (card === 'barat') {
      const linked = await newPage({viewport:{width:390,height:844}})
      linked.setDefaultTimeout(6000)
      await linked.route('https://tile.openstreetmap.org/**',r=>r.abort())
      await linked.goto(url+'#barat-schedule')
      await checkSchedule(linked)
      let failedTexture = false
      await linked.route('**/opening.webp', r=>{ failedTexture=true; return r.abort() })
      await linked.goto(url+'?texture=failed')
      await linked.locator('.replay').waitFor({state:'attached'})
      await linked.locator('.cover').waitFor({state:'detached'})
      assert.ok(failedTexture)
      await checkHero(linked)
      await linked.close()
    }
    const fallback = await newPage({javaScriptEnabled:false})
    await fallback.goto(url)
    assert.equal(await fallback.locator('article').count(),ids.length)
    assert.equal(await fallback.locator('a[download$=".ics"]').count(),card === 'all' ? 4 : 1)
    if(card==='nikah') {
      assert.equal(await fallback.locator('#nikah-schedule li').count(),2)
      assert.equal(await fallback.locator('a[href="#nikah-schedule"]').count(),1)
      assert.equal(await fallback.locator('.dua [lang=ar][dir=rtl]').count(),1)
    }
    if(card==='valima') {
      assert.equal(await fallback.locator('#valima-schedule li').count(),3)
      assert.equal(await fallback.locator('a[href="#valima-schedule"]').count(),1)
      assert.equal(await fallback.locator('.table-art img:visible').count(),2)
    }
    if(card==='all') {
      assert.equal(await fallback.locator('#dates a').count(),3)
      assert.equal(await fallback.locator('.chapter-links a').count(),6)
      assert.equal(await fallback.locator('.locations address').count(),3)
      assert.equal(await fallback.locator('.schedule[id] li').count(),9)
    }
    const imageURL = new URL(await fallback.locator('.save-card').getAttribute('href'),url).href
    const response = disk ? await fallback.goto(imageURL) : await fallback.request.get(imageURL)
    assert.equal(response.headers()['content-type'], 'image/jpeg')
    await fallback.close()
    console.log('Checked',card)
  }
  assert.equal(checked.size,4)
  assert.deepEqual(errors,[])
  if (proofs) {
    const files = { hero:'mobile', share:'sharing', invitation:'downloads' }
    const destination = 'node_modules/.tmp/proofs/'
    await mkdir(destination, {recursive:true})
    for (const [prefix,width,height,cols] of [['hero',390,844,4],['share',620,326,2],['invitation',360,500,4]]) {
      const layers = []
      for (const [i,key] of ['nikah','barat','valima','all'].entries()) {
        const input = await sharp(gallery[prefix+key]).resize(width,height).png().toBuffer()
        layers.push({input,left:16+(width+16)*(i%cols),top:16+(height+16)*Math.floor(i/cols)})
      }
      const w = 16+cols*(width+16)
      const sheet = await sharp({create:{width:w,height:16+4/cols*(height+16),channels:3,background:'#36251f'}}).composite(layers).png().toBuffer()
      await writeFile(destination + files[prefix] + '.jpg', await sharp(sheet).jpeg({quality:85}).toBuffer())
    }
  }
} finally {
  await browser.close()
  await server?.close()
}

async function checkDoors(page) {
  assert.equal(await page.locator('.arrival-veil,.arrival-crest').count(),0)
  assert.equal(await page.locator('.door:visible').count(),2)
  assert.ok(await page.locator('.door-copy strong').isVisible())
  assert.ok(await page.locator('.open-button').isEnabled())
  assert.equal(await page.locator('.prompt:visible').textContent(),'Tap to enter')
}

async function checkHero(page) {
  assert.equal(await page.locator('main[inert]').count(),0)
  assert.ok(await page.locator('.hero :is(.dates,.hours,.hero-venue,.shortcuts)').evaluateAll(nodes=>
    nodes.length===4 && nodes.every(el=>el.offsetHeight>0 && getComputedStyle(el).opacity==='1')))
}

async function checkSchedule(page) {
  await page.waitForFunction(()=>document.activeElement.id==='barat-schedule')
  await page.evaluate(async()=>{ await document.fonts.ready; await new Promise(requestAnimationFrame) })
  assert.equal(await page.locator('.cover').count(),0)
  const box = await page.locator('#barat-schedule').boundingBox()
  const height = page.viewportSize().height
  assert.ok(box.y>=height*.08-1 && box.y<=height*.12+1,'Schedule top: '+box.y)
  assert.ok(await page.locator('#barat-schedule li').evaluateAll(rows=>rows.length===4 && rows.every(row=>{
    const rect=row.getBoundingClientRect()
    return rect.top>=0 && rect.height>0 && rect.bottom<=innerHeight
      && [...row.querySelectorAll('time,h4,span')].every(e=>e.checkVisibility({opacityProperty:true}))
  })))
}

async function verifyScroll(page,url) {
  await page.locator('main.procession').waitFor()
  await page.evaluate(()=>document.fonts.ready)
  const out = 'node_modules/.tmp/story/'
  await mkdir(out,{recursive:true})
  const settle = () => page.evaluate(async()=>{
    for(let f=0;f<6;f++) await new Promise(requestAnimationFrame)
  })
  const curls = page.locator('.schedule .filigree')
  assert.equal(await curls.count(),3)
  for (const width of [320,390,430]) {
    await page.setViewportSize({width,height:844})
    await settle()
    assert.ok(await page.locator('.royal li').evaluateAll(rows=>rows.every(row=>{
      const icon = row.querySelector('span').getBoundingClientRect()
      const label = row.querySelector('h4')
      const line = row.querySelector('.thread svg')?.getBoundingClientRect()
      return label.offsetHeight<=Math.ceil(parseFloat(getComputedStyle(label).lineHeight))
        && row.querySelector('time').getBoundingClientRect().right < icon.left
        && label.getBoundingClientRect().left > icon.right
        && (!line || (line.height>46 && Math.abs(line.left+line.width/2-icon.left-icon.width/2)<1))
    })))
  }
  const offsets = []
  for (const position of [.74,.42,.74]) {
    await curls.first().evaluate((path,p)=>scrollBy(0,path.getBoundingClientRect().top-innerHeight*p),position)
    await settle()
    offsets.push(await curls.first().evaluate(path=>parseFloat(getComputedStyle(path).strokeDashoffset)))
  }
  assert.ok(offsets[0]>.99 && offsets[1]<.01 && offsets[2]>.99,'Gold connector should draw and reverse')
  const resize = async(width,height)=>{
    await page.setViewportSize({width,height})
    await settle()
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width)
  }
  for (const [width,height] of [[390,844],[375,667],[430,932]]) {
    await resize(width,height)
    const frames = []
    for (const name of ['portrait','farewell']) {
      const track = page.locator('.'+name+'-track')
      const {start,length} = await track.evaluate(el=>{
        const sheet = el.firstElementChild
        return {start:el.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(sheet).top),
          length:el.offsetHeight-sheet.offsetHeight}
      })
      console.log('Measured',width,name,start,length)
      assert.ok(length>height*.6 && length<height*1.11)
      if(name==='portrait') {
        await page.evaluate(y=>scrollTo(0,y),start+.08*length)
        await settle()
        const [original,copy] = await Promise.all(['.parents .divider','.arch-divider'].map(s=>track.locator(s).boundingBox()))
        assert.ok(Math.abs(original.y-copy.y)<1,'The gold divider must start on the family card')
      }
      if(name==='farewell') {
        for (const p of [.08,.17,.11]) {
          await page.evaluate(y=>scrollTo(0,y),start+p*length)
          await settle()
          const distances = await track.evaluate(el=>{
            const path=el.querySelector('.guiding-thread path')
            function distance(length,target) {
              const point=path.getPointAtLength(length).matrixTransform(path.getScreenCTM())
              const rect=document.querySelector(target).getBoundingClientRect()
              return Math.hypot(point.x-rect.left-rect.width/2,point.y-rect.top-rect.height/2)
            }
            return [distance(0,'.royal li:last-child span'),distance(path.getTotalLength(),'.ember')]
          })
          assert.ok(distances.every(d=>d<2),'Detached thread at '+width+': '+distances)
        }
      }
      const poses=[]
      for (const fraction of [0,.25,.5,.75,1,1,.75,.5,.25,0]) {
        await page.evaluate(y=>scrollTo(0,y),start+fraction*length)
        await settle()
        const state = await track.evaluate(el=>{
          const img=el.querySelector('img')
          const box=img.getBoundingClientRect()
          const elements=[...el.querySelectorAll('.arch-divider'),...el.querySelectorAll('.pen,.canopy,.ember,.letter,.farewell h3,.portrait .silk,.farewell i')]
          return {top:el.firstElementChild.getBoundingClientRect().top,
            pose:[box.top,box.left,box.width,box.height,...[...elements].flatMap(e=>{
              const r=e.getBoundingClientRect(),s=getComputedStyle(e)
              return [r.left,r.top,r.width,+s.opacity*100,parseFloat(s.strokeDashoffset)*100||0]
            })]}
        })
        assert.ok(Math.abs(state.top)<2,'sticky drift '+state.top)
        if(poses.length<5) poses.push(state.pose)
        else { assert.ok(poses[fraction*4].every((v,i)=>Math.abs(v-state.pose[i])<1.1),'reversal '+name+' '+fraction) }
        frames.push(await page.screenshot())
        if(fraction===.5 && poses.length===3) {
          const paused=await track.locator('img').boundingBox()
          await page.waitForTimeout(210)
          assert.deepEqual(paused,await track.locator('img').boundingBox())
        }
        if(name==='portrait' && fraction===1 && poses.length===5) {
          const y=await page.evaluate(()=>scrollY)
          await page.locator('.expand-art').click()
          await page.locator('dialog[open]').waitFor()
          await page.keyboard.press('Escape')
          await settle()
          assert.equal(await page.evaluate(()=>scrollY),y)
        }
      }
      assert.ok(name==='portrait'? poses[2][2]>poses[0][2]+6:poses[4][2]<poses[0][2]-12)
      if(name==='portrait') assert.ok(poses[1][7]>50 && poses[2][7]===0,'Divider yields to the arch')
      else assert.ok(await page.locator('.atlas').evaluate(el=>el.getBoundingClientRect().top>=innerHeight-2))
    }
    await sharp({create:{width:width*5,height:height*4,channels:3,background:'#231111'}})
      .composite(frames.map((input,i)=>({input,left:i%5*width,top:Math.floor(i/5)*height})))
      .jpeg({quality:90}).toFile(out+'story-'+width+'.jpg')
    if(width===390) await sharp({create:{width:width*4,height,channels:3,background:'#231111'}})
      .composite([frames[0],frames[4],frames[10],frames[14]].map((input,i)=>({input,left:i*width,top:0})))
      .jpeg({quality:90}).toFile('scroll-preview.jpg')
  }
  for(const [width,height] of [[320,568],[844,390],[1440,900]]) {
    await resize(width,height)
    if(height<650) assert.equal(await page.locator('.held').count(),0)
  }
  await resize(375,667)
  const large=await page.addStyleTag({content:'.letter p,.parents p,.farewell p {font-size:30px!important}'})
  await settle()
  assert.equal(await page.locator('.portrait-track.held').count(),0)
  await large.evaluate(el=>el.remove())
  await resize(390,844)
  await page.evaluate(()=>scrollTo(0,0))
  await settle()
  await page.locator('.hero a[href="#venue"]').click()
  await page.waitForFunction(()=>document.activeElement.id==='venue')
  await page.locator('.atlas .calendar-link').waitFor()
  await page.getByRole('button',{name:'Explore map'}).click()
  await page.locator('.street').dragTo(page.locator('.street'),{sourcePosition:{x:85,y:120},targetPosition:{x:160,y:90}})
  await page.getByRole('button',{name:'Finish exploring'}).click()
  await page.getByRole('button',{name:'Recenter'}).click()
  const shortcut = page.locator('.hero a[href="#barat-schedule"]')
  await shortcut.click()
  await checkSchedule(page)
  await page.evaluate(()=>scrollTo(0,0))
  await settle()
  await shortcut.click()
  await checkSchedule(page)
  await page.goBack()
  await page.waitForFunction(()=>document.activeElement.id==='venue')
  await page.evaluate(()=>history.replaceState(null,'',location.pathname))
  await page.locator('.portrait-track').scrollIntoViewIfNeeded()
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.locator('main.procession').waitFor({state:'detached'})
  assert.equal(await page.locator('.held').count(),0)
  assert.equal(await page.locator('.portrait img').evaluate(el=>el.style.transform),'')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.locator('main.procession').waitFor()
  await page.goto(url+'?motion=classic')
  await page.locator('.open-button').waitFor()
  assert.equal(await page.locator('.arrival-veil,.procession,.portrait-track,.royal').count(),0)
  await page.locator('.skip').click()
  await page.locator('.cover').waitFor({state:'detached'})
  await page.goto(url)
  await page.locator('main.procession').waitFor()
  assert.equal(await page.locator('.cover').count(),0)
  await page.locator('.replay').click()
  await checkDoors(page)
  await page.locator('.skip').click()
  await page.locator('.cover').waitFor({state:'detached'})
  await checkHero(page)
  await page.locator('.replay').click()
  await checkDoors(page)
  const touch = await page.context().newCDPSession(page)
  await page.locator('.open-button').tap()
  await page.locator('.cover.cleared').waitFor()
  assert.ok(await page.locator('.skip').isHidden())
  for (const y of [630,560,485,410,335]) {
    await touch.send('Input.dispatchTouchEvent',{type:y===630?'touchStart':'touchMove',touchPoints:[{x:195,y}]})
  }
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await touch.detach()
  await page.waitForFunction(()=>scrollY>100)
  await page.locator('.cover').waitFor({state:'detached'})
  await checkHero(page)
  await page.clock.setFixedTime(new Date('2027-01-17T12:00:00Z'))
  await page.goto(url+'?after=1#blessing')
  await page.waitForFunction(()=>document.activeElement.id==='blessing')
  assert.equal(await page.locator('.countdown').count(),0)
  assert.equal(await page.locator('.dusk').count(),1)
  await page.goto(url)
  console.log('Verified sticky intervals, reverse, jump, dialog, map, motion preferences and original Barat')
}

async function verifyNikah(page,url) {
  const settle = () => page.evaluate(async()=>{
    await document.fonts.ready
    for(let i=0;i<6;i++) await new Promise(requestAnimationFrame)
  })
  const resize = async(width,height)=>{
    await page.setViewportSize({width,height})
    await settle()
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Nikah overflow '+width)
  }
  const track = page.locator('.jasmine-track')
  const pose = async fraction=>{
    await track.evaluate((el,p)=>scrollTo(0,scrollY+el.getBoundingClientRect().top+p*(el.offsetHeight-el.firstElementChild.offsetHeight)),fraction)
    await settle()
    return track.evaluate(el=>{
      const css=s=>getComputedStyle(el.querySelector(s))
      const image=el.querySelector('img').getBoundingClientRect()
      return [image.x,image.y,image.width,image.height,parseFloat(css('img').getPropertyValue('--bloom')),
        +css('.parents').opacity,+css('.letter h2').opacity,parseFloat(css('.portrait svg path').strokeDashoffset),
        parseFloat(css('.pen:last-child').strokeDashoffset)]
    })
  }
  assert.equal(await page.locator('.jasmine .jasmine-track').count(),1)
  assert.equal(await page.locator('.procession,.farewell-track,.royal,.arrival-veil,#barat-schedule,.nikah-art').count(),0)
  assert.match(await page.locator('.hero-venue').innerText(),/Football Ground, Al-Ashraf Society\s+Karachi/)
  await page.locator('.portrait img').evaluate(async i=>{i.loading='eager';await i.decode()})
  for(const [w,h] of [[320,568],[375,667],[430,932],[844,390],[1440,900],[390,844]]) {
    await resize(w,h)
    const held = await track.evaluate(e=>e.classList.contains('is-held'))
    if(h<650 || w>h) assert.equal(held,false)
    if(w===390 || w===430) assert.ok(held)
    if(held) {
      const travel = await track.evaluate(e=>(e.offsetHeight-e.firstElementChild.offsetHeight)/innerHeight)
      assert.ok(travel>.7 && travel<.85)
    }
    assert.ok(await page.locator('.dua').evaluate(el=>[...el.querySelectorAll('p')].every(p=>{
      const a=el.getBoundingClientRect(), b=p.getBoundingClientRect()
      return b.top>a.top && b.bottom<a.bottom && p.scrollWidth<=el.clientWidth && getComputedStyle(p).opacity==='1'
    })))
    assert.equal(await page.locator('.royal,.jasmine .waiting:is(.parents,.portrait,.letter,.dua)').count(),0)
  }
  const saved = []
  for (const p of [0,.15,.25,.5,.75,1]) saved.push(await pose(p))
  assert.ok(saved[0][5]===1 && saved[1][4]<-5 && saved[2][5]===0)
  assert.ok(saved[2][7]>0 && saved[2][7]<1,'Continuous arch drawing')
  assert.ok(saved[3][4]>30 && saved[3][4]<85 && saved[4][4]>118)
  assert.ok(saved[4][6]===0 && saved[5][6]===1 && saved[5][8]===0)
  assert.ok(saved.every(frame=>frame.slice(0,4).every((n,i)=>Math.abs(saved[0][i]-n)<1)))
  const y=await page.evaluate(()=>scrollY)
  await page.locator('.expand-art').tap()
  await page.locator('dialog[open]').waitFor()
  await page.keyboard.press('Escape')
  await settle()
  assert.equal(await page.evaluate(()=>scrollY),y)
  for(const [p,i] of [[.75,4],[.5,3],[.25,2],[.5,3],[0,0]]) {
    const state=await pose(p)
    assert.ok(state.every((n,j)=>Math.abs(n-saved[i][j])<.05),'Nikah reversal '+p)
  }
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight))
  await settle()
  assert.ok(await page.locator('.help').isVisible())
  for(let i=0;i<2;i++){
    await page.evaluate(()=>scrollTo(0,0))
    await page.locator('.hero a[href="#nikah-schedule"]').tap()
    await checkNikahJump(page)
  }
  const sizes=await page.locator('#nikah-schedule li').evaluateAll(rows=>rows.map(row=>{
    const line=row.querySelector('.thread svg'),icon=row.querySelector('span').getBoundingClientRect()
    const bounds=line?.getBoundingClientRect()
    return [row.offsetHeight,parseFloat(getComputedStyle(row.querySelector('h4')).fontSize),
      bounds?Math.abs(bounds.left+bounds.width/2-icon.left-icon.width/2):0]
  }))
  assert.ok(sizes.every(([h,size,error])=>h>=80 && h<=96 && size>=22 && size<=26 && error<1))
  assert.equal(await page.locator('.jasmine-ink').count(),1)
  const ink = page.locator('.jasmine-ink')
  for (const [position,expected] of [[.76,1],[.4,0],[.76,1]]) {
    await ink.evaluate((el,p)=>scrollBy(0,el.getBoundingClientRect().top-innerHeight*p),position)
    await settle()
    assert.equal(await ink.evaluate(el=>parseFloat(getComputedStyle(el).strokeDashoffset)),expected)
  }
  await page.locator('.hero a[href="#venue"]').click()
  await page.waitForFunction(()=>document.activeElement.id==='venue')
  const maps = new URL(await page.locator('#venue .primary').getAttribute('href'))
  assert.match(maps.searchParams.get('destination'),/Al-Ashraf Co-operative Housing Society, opposite Nasra School/)
  assert.equal(maps.searchParams.has('destination_place_id'),false)
  assert.equal(await page.locator('.pin,.street').count(),0)
  assert.ok(await page.getByRole('button',{name:'Copy address'}).isVisible())
  const large=await page.addStyleTag({content:'.letter p,.parents p,.dua p {font-size:32px!important}'})
  await settle()
  assert.equal(await page.locator('.jasmine-track.is-held').count(),0)
  assert.ok(await page.locator('.dua').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
  await large.evaluate(el=>el.remove())
  await settle()
  await pose(.5)
  await page.emulateMedia({reducedMotion:'reduce'})
  await settle()
  assert.equal(await page.locator('main.jasmine,.is-held').count(),0)
  assert.equal(await page.locator('.portrait img').evaluate(e=>e.style.getPropertyValue('--bloom')),'')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await settle()
  await page.locator('.replay').click()
  await page.locator('.open-button').tap()
  await page.locator('.cover.cleared').waitFor()
  assert.ok(await page.locator('.skip').isHidden())
  const session = await page.context().newCDPSession(page)
  for(const y of [600,555,500,410,300]) {
    await session.send('Input.dispatchTouchEvent',{type:y===600?'touchStart':'touchMove',touchPoints:[{x:181,y}]})
  }
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await session.detach()
  await page.waitForFunction(()=>scrollY>90)
  await page.locator('.cover').waitFor({state:'detached'})
  await checkHero(page)

  const deep=await newPage({viewport:{width:390,height:844},timezoneId:'Asia/Karachi'})
  deep.setDefaultTimeout(6000)
  deep.on('pageerror',e=>errors.push(e.message))
  for(const [time,title] of [['19:55','Until our Nikah'],['20:00','The Nikah is underway'],['22:00',null]]) {
    await deep.clock.setFixedTime(new Date('2027-01-09T'+time+':00+05:00'))
    await deep.goto(url+'?at='+time+'#nikah-schedule')
    await checkNikahJump(deep)
    if(title) assert.equal(await deep.locator('.countdown h2').innerText(),title)
    else assert.equal(await deep.locator('.countdown').count(),0)
  }
  await deep.route('**/portrait-*.webp',r=>r.abort())
  await deep.goto(url+'?missing=1#our-beginning')
  await deep.locator('.no-portrait').waitFor()
  assert.equal(await deep.locator('.is-held').count(),0)
  assert.ok(await deep.locator('.letter h2').isVisible())
  await deep.goto(url+'?motion=classic#nikah')
  await deep.waitForFunction(()=>document.activeElement.id==='nikah')
  assert.equal(await deep.locator('.jasmine-track,#nikah-schedule').count(),0)
  await deep.close()
  console.log('Verified Nikah portrait, reverse, timetable, venue, clock, fallback and opening')
}

async function checkNikahJump(page) {
  await page.waitForFunction(()=>document.activeElement.id==='nikah-schedule')
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await page.locator('.cover').count(),0)
  assert.ok(await page.locator('#nikah-schedule li').evaluateAll(rows=>rows.length===2 && rows.every(row=>{
    const rect=row.getBoundingClientRect()
    return rect.top>0 && rect.bottom<=innerHeight && row.checkVisibility({opacityProperty:true})
  })))
}

async function verifyValima(page,url) {
  const settle = () => page.evaluate(async()=>{
    await document.fonts.ready
    for(let i=0;i<6;i++) await new Promise(requestAnimationFrame)
  })
  const track = page.locator('.table-track')
  const visit = async p=>{
    await track.evaluate((el,v)=>{
      const sheet=el.firstElementChild
      const start=scrollY+el.getBoundingClientRect().top-parseFloat(getComputedStyle(sheet).top)
      scrollTo(0,start+v*(el.offsetHeight-sheet.offsetHeight))
    },p)
    await settle()
    return track.evaluate(el=>{
      const style=s=>getComputedStyle(el.querySelector(s))
      const rect=el.firstElementChild.getBoundingClientRect()
      const lunch=el.querySelector('.luncheon img').getBoundingClientRect()
      return [rect.y,rect.height,+style('.event-art').opacity,parseFloat(style('.luncheon').getPropertyValue('--bloom')),
        parseFloat(style('.place-line').getPropertyValue('--tail')),lunch.width,lunch.height,
        el.querySelector('.event-couple').getBoundingClientRect().top,+style('.sunlight').opacity]
    })
  }
  await checkHero(page)
  assert.equal(await page.locator('.afternoon .table-track').count(),1)
  assert.equal(await page.locator('.table-track .schedule,.farewell-track,.is-held,.royal').count(),0)
  assert.equal(await page.locator('.keepsake .rosette').count(),1)
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('.portrait img,.table-art img')].map(i=>{
    i.loading='eager'
    return i.decode()
  })))
  for(const [width,height] of [[320,568],[375,667],[430,932],[844,390],[1440,900],[390,844]]){
    await page.setViewportSize({width,height})
    await settle()
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Valima overflow '+width)
    const sticky=width<height && height>=650
    assert.equal(await page.locator('.held-table').count(),Number(sticky),'Valima hold at '+width)
    if (!sticky) continue
    const travel=await track.evaluate(el=>(el.offsetHeight-el.firstElementChild.offsetHeight)/innerHeight)
    assert.ok(travel>=.65 && travel<=.85)
    const first=await visit(0)
    assert.ok(first[2]===1 && first[3]<-6 && first[4]===100)
    assert.ok(await track.evaluate(el=>{
      const figure=el.querySelector('.event-couple').getBoundingClientRect()
      const date=el.querySelector('.event-date').getBoundingClientRect()
      return date.top>0 && date.bottom<figure.top && figure.bottom<innerHeight
    }))
    const mid=await visit(.5)
    assert.ok(mid[2]===0 && mid[3]>10 && mid[3]<80)
    const end=await visit(1)
    assert.ok(end[2]===0 && end[3]>=79 && end[4]===0 && end[8]===0)
    assert.ok(Math.abs(end[5]/end[6]-1672/941)<.01)
    assert.ok(Math.abs(first[0]-end[0])<1 && first[1]===end[1])
    const reversed=await visit(.5)
    assert.ok(mid.every((n,i)=>Math.abs(n-reversed[i])<.2),'Reversible table at '+width)
    await visit(.25)
    const again=await visit(.5)
    assert.ok(mid.every((n,i)=>Math.abs(n-again[i])<.2),'Mid-swipe turn at '+width)
  }
  await page.locator('.portrait').evaluate(e=>e.scrollIntoView({block:'center'}))
  await settle()
  const y=await page.evaluate(()=>scrollY)
  await page.locator('.expand-art').tap()
  await page.locator('dialog[open]').waitFor()
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(()=>scrollY),y)
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight))
  await settle()
  assert.ok(await page.locator('.help').isVisible())
  for(let i=0;i<2;i++){
    await page.evaluate(()=>scrollTo(0,0))
    await page.locator('a[href="#valima-schedule"]').tap()
    await checkValimaJump(page)
  }
  assert.deepEqual(await page.locator('#valima-schedule time').allTextContents(),['1:30 PM','2:00 PM','3:30 PM'])
  assert.deepEqual(await page.locator('#valima-schedule h4').allTextContents(),['Guest welcome','Lunch','Family photos'])
  const ink=page.locator('.rose-ink')
  assert.equal(await ink.count(),2)
  for(const [p,expected] of [[.75,1],[.4,0],[.75,1]]){
    await ink.first().evaluate((el,ratio)=>scrollBy(0,el.getBoundingClientRect().top-innerHeight*ratio),p)
    await settle()
    assert.equal(await ink.first().evaluate(e=>parseFloat(getComputedStyle(e).strokeDashoffset)),expected)
  }
  await page.evaluate(()=>scrollTo(0,0))
  await page.locator('.hero a[href="#venue"]').tap()
  await page.waitForFunction(()=>document.activeElement.id==='venue')
  await page.locator('.mount[data-status="ready"]').waitFor()
  await page.getByRole('button',{name:'Explore map'}).click()
  await page.locator('.street').dragTo(page.locator('.street'),{sourcePosition:{x:55,y:80},targetPosition:{x:165,y:120}})
  await page.getByRole('button',{name:'Finish exploring'}).click()
  await page.getByRole('button',{name:'Recenter'}).click()
  const maps=new URL(await page.locator('#venue .primary').getAttribute('href'))
  assert.equal(maps.searchParams.get('destination_place_id'),'ChIJs_mRGpRBsz4RS_dzikJbWcA')
  assert.equal(maps.searchParams.get('destination'),'Sapphire Banquet, D5, Block J, North Nazimabad, Karachi, Pakistan')
  const ics=decodeURIComponent(await page.locator('[download="valima.ics"]').getAttribute('href'))
  assert.equal(ics.match(/BEGIN:VEVENT/g).length,1)
  assert.match(ics,/DTSTART:20270116T083000Z/)
  assert.match(ics,/DTEND:20270116T110000Z/)
  assert.doesNotMatch(ics,/Barat|Nikah/i)
  // Assert the address without touching the computer's clipboard.
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.addressCopy=text}}}))
  await page.getByRole('button',{name:'Copy address'}).click()
  assert.equal(await page.evaluate(()=>window.addressCopy),'D-5, Block J, North Nazimabad, Karachi')
  const large=await page.addStyleTag({content:'.table-heading p,.table-heading .event-date {font-size:36px!important}'})
  await settle()
  assert.equal(await page.locator('.held-table').count(),0)
  await large.evaluate(el=>el.remove())
  await settle()
  await visit(.5)
  await page.emulateMedia({reducedMotion:'reduce'})
  await settle()
  assert.equal(await page.locator('main.afternoon,.held-table').count(),0)
  assert.equal(await page.locator('.luncheon').evaluate(el=>el.style.getPropertyValue('--bloom')),'')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await settle()
  await page.locator('.replay').click()
  await page.locator('.open-button').tap()
  await page.locator('.cover.cleared').waitFor()
  assert.ok(await page.locator('.skip').isHidden())
  const touch=await page.context().newCDPSession(page)
  for (const y of [640,555,475,360,265]) {
    await touch.send('Input.dispatchTouchEvent',{type:y===640?'touchStart':'touchMove',touchPoints:[{x:195,y}]})
  }
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await touch.detach()
  await page.waitForFunction(()=>scrollY>100)
  await page.locator('.cover').waitFor({state:'detached'})
  await checkHero(page)

  const deep=await newPage({viewport:{width:390,height:844},timezoneId:'Asia/Karachi'})
  deep.on('pageerror',e=>errors.push(e.message))
  deep.setDefaultTimeout(8000)
  await deep.route('https://tile.openstreetmap.org/**',r=>r.abort())
  for (const [time,title] of [['13:29','Until we celebrate together'],['13:30','The Valima is underway'],['16:00',null]]){
    await deep.clock.setFixedTime(new Date('2027-01-16T'+time+':00+05:00'))
    await deep.goto(url+'?at='+time+'#valima-schedule')
    await checkValimaJump(deep)
    if (title) assert.equal(await deep.locator('.countdown h2').innerText(),title)
    else assert.equal(await deep.locator('.countdown').count(),0)
  }
  await deep.locator('#venue').scrollIntoViewIfNeeded()
  await deep.locator('.mount[data-status="failed"]').waitFor({state:'attached'})
  assert.ok(await deep.locator('.unavailable').isVisible())
  assert.equal(await deep.locator('#venue .primary').getAttribute('href'),maps.href)
  await deep.route('**/lunch.webp',r=>r.abort())
  await deep.goto(url+'?missing=1#valima')
  await deep.locator('.luncheon.missing-art').waitFor({state:'attached'})
  assert.equal(await deep.locator('.held-table').count(),0)
  assert.ok(await deep.locator('.event-couple').isVisible())
  await deep.goto(url+'?motion=classic#valima')
  await deep.waitForFunction(()=>document.activeElement.id==='valima')
  assert.equal(await deep.locator('.table-track,#valima-schedule').count(),0)
  await deep.route('**/opening.webp',r=>r.abort())
  await deep.goto(url+'?cover=missing')
  await deep.locator('.replay').waitFor({state:'attached'})
  await deep.locator('.cover').waitFor({state:'detached'})
  await checkHero(deep)
  await deep.close()
  console.log('Verified Valima unseal, table, reversal, jumps, map, calendar and fallbacks')
}

async function checkValimaJump(page) {
  await page.waitForFunction(()=>document.activeElement.id==='valima-schedule')
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await page.locator('.cover').count(),0)
  assert.ok(await page.locator('#valima-schedule li').evaluateAll(rows=>rows.length===3 && rows.every(el=>{
    const r=el.getBoundingClientRect(), label=el.querySelector('h4')
    return r.top>0 && r.bottom<=innerHeight && r.height>=82 && r.height<=98
      && parseFloat(getComputedStyle(label).fontSize)>=22 && label.checkVisibility({opacityProperty:true})
  })))
}

async function verifyAlbum(page,url) {
  const events = ['nikah','barat','valima']
  const focus = id => page.waitForFunction(expected=>document.activeElement.id===expected,id)
  const go = async (link,id) => {
    await page.locator(link).tap()
    await focus(id)
    assert.equal(await page.locator('.cover').count(),0)
  }
  assert.equal(await page.locator('.album .daybreak').count(),2)
  assert.equal(await page.locator('.royal,.story-track,.table-track,.jasmine-track,article.waiting').count(),0)
  assert.equal(await page.locator('#barat .filigree').count(),3)
  assert.equal(await page.locator('#nikah .jasmine-ink').count(),1)
  assert.equal(await page.locator('#valima .rose-ink').count(),2)
  const file=page.locator('.calendar-set a')
  assert.equal(await file.innerText(),'Add all three to calendar')
  const ics=decodeURIComponent((await file.getAttribute('href')).split(',')[1])
  assert.equal(new Set(ics.match(/^UID:.+/gm)).size,3)
  assert.equal(ics.match(/BEGIN:VEVENT/g).length,3)
  assert.deepEqual(ics.match(/^DT(?:START|END):.+/gm),[
    'DTSTART:20270109T150000Z','DTEND:20270109T170000Z',
    'DTSTART:20270114T150000Z','DTEND:20270114T170000Z',
    'DTSTART:20270116T083000Z','DTEND:20270116T110000Z',
  ])
  const touch=await page.context().newCDPSession(page)
  await page.locator('.replay').tap()
  await page.locator('.open-button').tap()
  await page.locator('.cover.cleared').waitFor()
  assert.ok(await page.locator('.skip').isHidden())
  assert.ok(await page.locator('#dates a').evaluateAll(nodes=>nodes.length===3 &&
    nodes.every(el=>getComputedStyle(el).opacity==='1' && !el.closest('[inert]'))))
  for(const y of [640,580,485,390,275]) {
    await touch.send('Input.dispatchTouchEvent',{type:y===640?'touchStart':'touchMove',touchPoints:[{x:185,y}]})
  }
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await touch.detach()
  await page.waitForFunction(()=>scrollY>100)
  await page.locator('.cover').waitFor({state:'detached'})
  await page.evaluate(()=>scrollTo(0,0))
  for(const id of events) {
    const link='#dates a[href="#'+id+'"]'
    await go(link,id)
    assert.ok(await page.locator('#'+id+'>.event-date').evaluate(el=>el.getBoundingClientRect().bottom<innerHeight))
    await page.evaluate(()=>scrollTo(0,0))
    await go(link,id)
    assert.ok(Math.abs((await page.locator('#'+id).boundingBox()).y)<2)
    await go('#'+id+' .chapter-links a:first-child',id+'-schedule')
    assert.ok(await page.locator('#'+id+' li').evaluateAll(rows=>rows.every(el=>{
      const b=el.getBoundingClientRect()
      return b.top>=0 && b.bottom<=innerHeight
    })))
    await page.goBack()
    await focus(id)
    await page.goForward()
    await focus(id+'-schedule')
    await go('#'+id+' .chapter-links a:last-child',id+'-venue')
    await go('#'+id+' .back-dates','dates')
  }
  await page.locator('.expand-art').tap()
  await page.locator('dialog[open] button').tap()
  assert.equal(await page.locator('dialog[open]').count(),0)
  for(const [width,height] of [[320,568],[375,667],[430,932],[844,390],[1440,900],[390,844]]) {
    await page.setViewportSize({width,height})
    await page.waitForTimeout(320)
    assert.ok(await page.locator('article li').evaluateAll(rows=>rows.length===9 && rows.every(row=>{
      const t=row.querySelector('time').getBoundingClientRect()
      const i=row.querySelector('span').getBoundingClientRect()
      const h=row.querySelector('h4').getBoundingClientRect()
      return t.left>=0 && t.right<i.left && i.right<h.left && h.right<=innerWidth+1
    })),'Timetable at '+width)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    for(const edge of ['.sunset','#barat .daybreak']) {
      const position=async value=>page.locator(edge).evaluate(async(el,p)=>{
        const b=el.getBoundingClientRect()
        scrollBy(0,b.top+b.height/2-innerHeight*(.82-.44*p))
        for(let i=0;i<4;i++) await new Promise(requestAnimationFrame)
        return el.querySelector('.paper-fold').getBoundingClientRect().right/b.width
      },value)
      const first=await position(0), mid=await position(.5), last=await position(1)
      assert.ok(first>.95 && mid>.2 && mid<.85 && last<.1,[edge,width,first,mid,last].join(' '))
      assert.ok(Math.abs(await position(.5)-mid)<.025)
      assert.ok(Math.abs(await position(0)-first)<.025)
    }
  }
  await page.evaluate(()=>document.documentElement.style.fontSize='150%')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.locator('main.album').waitFor({state:'detached'})
  assert.equal(await page.locator('.album,.paper-fold:visible').count(),0)
  assert.ok(await page.locator('article li').evaluateAll(rows=>rows.every(row=>
    row.querySelector('time').scrollWidth<=row.querySelector('time').clientWidth+1)))
  await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'))
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.locator('.album').waitFor()
  await page.goto(url+'?map=direct#map-valima')
  await focus('venue')
  await page.locator('.mount[data-status=ready]').waitFor()
  const address=page.locator('.locations address')
  assert.match(await address.innerText(),/North Nazimabad/)
  const query=new URL(await page.locator('.locations .primary').getAttribute('href')).searchParams
  assert.equal(query.get('destination_place_id'),'ChIJs_mRGpRBsz4RS_dzikJbWcA')
  assert.match(query.get('destination'),/Sapphire Banquet/)
  for(const label of ['Barat','Valima','Show all venues']) {
    await page.locator('.map-tabs button[aria-label^="Nikah"]').tap()
    assert.ok(await page.locator('.mount').isHidden())
    assert.match(await address.innerText(),/opposite Nasra School/)
    await page.locator('.map-tabs button[aria-label^="'+label+'"]').tap()
    await page.waitForFunction(()=>document.querySelector('.street').clientWidth>200)
    assert.equal(await page.locator('.pin:visible').count(),2)
  }
  assert.equal(await page.locator('.locations address:visible').count(),3)
  assert.match(await page.locator('.map-key').innerText(),/written address/)
  const deep=await newPage({viewport:{width:390,height:844},timezoneId:'Asia/Karachi'})
  deep.setDefaultTimeout(7000)
  deep.on('pageerror',e=>errors.push(e.message))
  await deep.route('https://tile.openstreetmap.org/**',r=>r.abort())
  await deep.route('**/lunch.webp',r=>r.abort())
  await deep.goto(url+'#map-nikah')
  await deep.locator('.replay').waitFor({state:'attached'})
  assert.equal(await deep.locator('.mount:visible,.cover').count(),0)
  await deep.locator('.map-tabs button[aria-label^="Barat"]').click()
  await deep.locator('.diagram').waitFor()
  assert.equal(await deep.locator('.diagram button').count(),2)
  for(const [time,id,label] of [
    ['08T19:00','nikah','Next'],['09T20:15','nikah','Now'],['09T22:01','barat','Next'],
    ['14T21:59','barat','Now'],['14T22:01','valima','Next'],['16T13:30','valima','Now'],['16T15:59','valima','Now'],['16T16:01',null,null],
  ]) {
    await deep.clock.setFixedTime(new Date('2027-01-'+time+':00+05:00'))
    await deep.goto(url+'?at='+time+'#valima-schedule')
    await deep.waitForFunction(()=>document.activeElement.id==='valima-schedule')
    const active=deep.locator('#dates [aria-current]')
    if(!id) {
      assert.equal(await active.count(),0)
      assert.equal(await deep.locator('.countdown').count(),0)
    } else {
      assert.equal(await active.getAttribute('href'),'#'+id)
      assert.equal(await active.locator('b').innerText(),label)
      assert.match(await deep.locator('.countdown').innerText(),new RegExp(id,'i'))
    }
    await deep.locator('.luncheon img[data-failed]').waitFor({state:'attached'})
    assert.ok((await deep.locator('#valima-schedule').boundingBox()).y<150)
  }
  await deep.close()
  console.log('Verified album turns, shortcuts, history, map, calendars and clock')
}
