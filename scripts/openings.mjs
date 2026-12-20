// Capture all four real invitations with a shared, deterministic browser clock.
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import sharp from 'sharp'
import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { cards } from '../src/data/catalogue.ts'

const out = 'node_modules/.tmp/openings/'
await mkdir(out, {recursive:true})
const server = await preview({ configFile:false,appType:'mpa',preview:{host:'127.0.0.1',port:4176,strictPort:true} })
const browser = await chromium.launch({channel:'chrome',headless:true})
const width = 288, height = 624, fps = 25
const pages = {}
try {
  for (const dir of await readdir('dist/invite')) {
    const page = await browser.newPage({viewport:{width,height}})
    await page.route('https://tile.openstreetmap.org/**', r => r.abort())
    await page.clock.install({time:new Date('2026-12-21T12:00:00Z')})
    await page.clock.pauseAt(new Date('2026-12-21T12:00:02Z'))
    await page.goto('http://127.0.0.1:4176/invite/'+dir+'/')
    await page.locator('.texture-source').evaluate(img => img.decode())
    await page.evaluate(() => document.fonts.ready)
    await page.evaluate(() => Promise.all([...document.querySelectorAll('.stage img')].map(i => i.decode())))
    pages[await page.locator('html').getAttribute('data-card')] = page
  }
  for (let i=0; i<=115; i++) {
    const frames = await Promise.all(cards.map(async (key,index) => {
      const page = pages[key]
      if (i===1) await page.evaluate(() => document.querySelector('.open-button').click())
      if (i) await page.clock.runFor(1000/fps)
      return { input:await page.screenshot({type:'png'}), left:8+index*(width+8), top:8 }
    }))
    const sheet = sharp({ create:{width:4*(width+8)+8,height:height+16,channels:3,background:'#25180f'} }).composite(frames)
    const frame = await sheet.png().toBuffer()
    await writeFile(out + (i + fps) + '.png',frame)
    if ([0,24,39,49,58,77,110].includes(i)) {
      const jpg = await sharp(frame).jpeg({quality:86}).toBuffer()
      await writeFile(out + i + '.jpg',jpg)
      console.log('Captured', i)
    }
  }
} finally {
  await browser.close()
  await server.close()
}
for (let i=0; i<fps; i++) {
  await copyFile(out + fps + '.png',out + i + '.png')
  await copyFile(out + (115+fps) + '.png',out + (116+fps+i) + '.png')
}
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate',String(fps),'-i',out+'%d.png',
  '-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',out+'openings.mp4'])
