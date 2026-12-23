// Exercise the production output with no live map tile requests.
import assert from 'node:assert/strict'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { preview } from 'vite'

const server = await preview({ configFile: false, appType: 'mpa', preview: { host: '127.0.0.1', port: 4174, strictPort: true } })
const browser = await chromium.launch({channel:'chrome', headless:true})
const origin = 'http://127.0.0.1:4174'
const errors = []
const tile = await sharp({create:{ width:256, height:256, channels:3, background:'#f3ede2' }}).png().toBuffer()
const checked = new Set()
const gallery = {}
const proofs = process.env.CARD_PROOFS === 'true'
try {
  for (const folder of await readdir('dist/invite')) {
    const dir = 'dist/invite/' + folder + '/'
    const url = origin + '/invite/' + folder + '/'
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport:{ width:390, height:844 }, timezoneId:'America/New_York' })
    page.on('pageerror', e => errors.push(e.message))
    await page.clock.setFixedTime(new Date('2026-12-21T10:00:00Z'))
    await page.route('https://tile.openstreetmap.org/**', r => r.fulfill({contentType:'image/png', body:tile}))
    await page.goto(url)
    await page.locator('.countdown').waitFor()
    await page.evaluate(() => document.fonts.ready)
    const card = await page.locator('html').getAttribute('data-card')
    checked.add(card)
    const ids = card === 'all' ? ['nikah','barat','valima'] : [card]
    assert.deepEqual(await page.locator('article').evaluateAll(items => items.map(e => e.id)), ids)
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
    const guest = await browser.newPage({viewport:{width:390,height:844}})
    guest.on('pageerror', e => errors.push(e.message))
    await guest.route('https://tile.openstreetmap.org/**', r => r.fulfill({contentType:'image/png', body:tile}))
    guest.setDefaultTimeout(8000)
    await guest.goto(url)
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
      assert.equal(await guest.locator('.arrival-veil').count(),1)
      await guest.locator('.arrival-veil').waitFor({state:'hidden'})
    }
    await guest.locator('.open-button').press('Enter')
    await guest.locator('.cover.cleared').waitFor()
    await guest.locator('.cover').waitFor({state:'detached'})
    assert.equal(await guest.locator('main[inert]').count(), 0)
    assert.equal(await guest.evaluate(() => document.documentElement.style.overflow), '')
    assert.equal(await guest.evaluate(() => document.activeElement.id), 'couple')
    if (card === 'barat') await verifyScroll(guest, url)
    else assert.equal(await guest.locator('.procession,.arrival-veil,.portrait-track').count(),0)
    await guest.reload()
    await guest.locator('.replay').waitFor({state:'attached'})
    assert.equal(await guest.locator('.cover').count(), 0)
    await guest.locator('.replay').click()
    await guest.locator('.open-button').waitFor()
    await guest.keyboard.press('Escape')
    await guest.locator('.cover').waitFor({state:'detached'})
    await guest.close()
    const direct = await browser.newPage()
    await direct.route('https://tile.openstreetmap.org/**', r => r.fulfill({contentType:'image/png', body:tile}))
    await direct.goto(url + '#' + ids[0])
    await direct.locator('.replay').waitFor({state:'attached'})
    assert.equal(await direct.locator('.cover').count(),0)
    assert.equal(await direct.evaluate(() => document.activeElement.id),ids[0])
    await direct.close()
    const fallback = await browser.newPage({javaScriptEnabled:false})
    await fallback.goto(url)
    assert.equal(await fallback.locator('article').count(),ids.length)
    assert.equal(await fallback.locator('a[download$=".ics"]').count(),card === 'all' ? 4 : 1)
    const response = await fallback.request.get(new URL(await fallback.locator('.save-card').getAttribute('href'),url).href)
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
  await server.close()
}

async function verifyScroll(page, url) {
  await page.evaluate(() => document.fonts.ready)
  const frames = []
  async function seek(selector, fraction, screenshot=false) {
    await page.locator(selector).evaluate(async (el, f) => {
      const box = el.getBoundingClientRect()
      scrollTo(0, box.top + scrollY + box.height * f - innerHeight / 2)
      for (let i=0;i<5;i++) await new Promise(r => requestAnimationFrame(r))
      await Promise.all([...el.querySelectorAll('img')].filter(img=>img.getClientRects().length).map(img=>{
        img.loading = 'eager'
        return Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Image did not load')),5000))])
      }))
    },fraction)
    if (screenshot) frames.push(await page.screenshot())
  }
  await page.locator('main.procession').waitFor()
  const pose = () => page.locator('.portrait img').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a)
  await seek('.blessing',.64,true)
  await seek('.portrait-track',.18)
  const first = await pose()
  await seek('.portrait-track',.61,true)
  await seek('.portrait-track',.72)
  const later = await pose()
  assert.ok(later > first + .025,'Portrait should move forward during the swipe')
  await seek('.portrait-track',.18)
  assert.ok(Math.abs(await pose()-first)<.006,'Portrait should reverse to the same pose')
  await seek('.schedule',.05,true)
  const threads = await page.locator('li .thread').evaluateAll(nodes => nodes.map(el=>Number(el.style.getPropertyValue('--progress'))))
  assert.ok(threads[0]>.95 && threads.at(-1)<.98, 'Schedule follows the viewport')
  await seek('.farewell-track',.58,true)
  for (const [width,height] of [[320,568],[844,390],[390,844],[1440,900]]) {
    await page.setViewportSize({width,height})
    const layout = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      getComputedStyle(document.querySelector('.portrait-sheet')).position,
    ])
    assert.ok(layout[0] <= width+1, 'Scroll layout overflow at '+width)
    assert.equal(layout[1],height<650 ? 'static' : 'sticky')
  }
  await page.setViewportSize({width:390,height:844})
  await page.locator('.hero a[href="#venue"]').click()
  await page.waitForFunction(()=>document.activeElement.id==='venue')
  await page.locator('.atlas .calendar-link').waitFor()
  await page.locator('.hero a[href="#barat"]').click()
  await page.waitForFunction(()=>document.activeElement.id==='barat')
  await page.evaluate(()=>history.replaceState(null,'',location.pathname))
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.locator('main.procession').waitFor({state:'detached'})
  assert.equal(await page.locator('.portrait').evaluate(el=>getComputedStyle(el).position),'relative')
  assert.equal(await page.locator('.portrait img').evaluate(el=>el.style.transform),'')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.locator('main.procession').waitFor()
  await page.goto(url + '?motion=classic')
  await page.locator('.open-button').waitFor()
  assert.equal(await page.locator('.arrival-veil,.procession,.portrait-track').count(),0)
  await page.locator('.skip').click()
  await page.locator('.cover').waitFor({state:'detached'})
  await page.goto(url)
  await page.locator('main.procession').waitFor()
  assert.equal(await page.locator('.cover').count(),0)
  const proof = await sharp({create:{width:390*4,height:844,channels:3,background:'#231111'}})
    .composite(frames.map((input,i)=>({input,left:i*390,top:0}))).png().toBuffer()
  await sharp(proof).jpeg({quality:90}).toFile('scroll-preview.jpg')
  console.log('Verified scroll reversal, timeline, shortcuts, motion preference and original Barat')
}
