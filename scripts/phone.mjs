// Serve only built invitations on a private LAN. Keep the link sheet outside dist.
import { networkInterfaces } from 'node:os'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { preview } from 'vite'
import qrcode from 'qrcode-generator'
import { guestRoute } from './guest-route.mjs'

const pages = {}
for (const folder of await readdir('dist/invite')) {
  if (!/^[a-f0-9]{32}$/.test(folder)) throw Error('Unexpected invitation folder')
  const html = await readFile('dist/invite/' + folder + '/index.html','utf8')
  const key = html.match(/data-card="(nikah|barat|valima|all)"/)?.[1]
  if (!key || pages[key]) throw Error('Unexpected invitation')
  pages[key] = '/' + guestRoute(key, folder)
}
const labels = {barat:'Barat · Scroll',classic:'Barat · Original',nikah:'Nikah',valima:'Valima',all:'All celebrations'}
if (Object.keys(pages).length !== 4) throw Error('Expected four invitations')
pages.classic = pages.barat + '?motion=classic'
const style = '<meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>Test invitations</title><style>body{background:#fff6e8;color:#342016;text-align:center;font:18px Georgia;margin:5vw}main{display:flex;justify-content:center;flex-wrap:wrap;gap:20px}a{display:grid;color:#592938;justify-items:center;gap:14px;padding:18px;border:1px solid #bb9859;background:white}input,button{font:inherit;padding:10px;margin-bottom:22px}svg{max-width:100%;height:auto}</style><h1>Ammar &amp; Areej</h1>'
if (process.argv.includes('--offline')) {
  // Keep this file on the reviewer's computer. Only upload dist.
  const { createRequire } = await import('node:module')
  const library = await readFile(createRequire(import.meta.url).resolve('qrcode-generator'),'utf8')
  await writeFile('phone-links.html', style + '<p>Enter the HTTPS address Netlify assigned to the test site.</p><form><input type="url" required placeholder="https://your-site.netlify.app"><button>Show invitations</button></form><main></main><script>' + library + '\n</script><script>' +
    'const pages='+ JSON.stringify(pages)+',labels='+JSON.stringify(labels)+';' +
    'document.querySelector("form").onsubmit=e=>{e.preventDefault();const url=new URL(document.querySelector("input").value);if(url.protocol!=="https:")return alert("Use an HTTPS address");const main=document.querySelector("main");main.replaceChildren();for(const key of Object.keys(labels)){const a=document.createElement("a");a.href=url.origin+pages[key];const qr=qrcode(0,"M");qr.addData(a.href);qr.make();a.innerHTML=qr.createSvgTag(5,20);a.append(labels[key]);a.target="_blank";a.rel="noreferrer";main.append(a)}}<\/script>')
} else {
  const networks = Object.entries(networkInterfaces()).flatMap(([name,addresses]) =>
    addresses.filter(a => !a.internal && a.family === 'IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))
      .map(a => ({name,ip:a.address})))
  const chosen = process.env.PHONE_IP
    ? networks.find(a => a.ip === process.env.PHONE_IP)
    : networks.find(a => /wi-?fi|wireless|wlan/i.test(a.name)) ?? networks[0]
  if (process.argv.includes('--verify')) {
    const { chromium } = await import('playwright-core')
    const { pathToFileURL } = await import('node:url')
    const browser = await chromium.launch({channel:'chrome',headless:true})
    try {
      const page = await browser.newPage()
      await page.goto(pathToFileURL('phone-links.html').href)
      await page.fill('input','https://example.invalid/')
      await page.click('button')
      const links = await page.locator('a').evaluateAll(nodes => nodes.map(node => node.href))
      if (await page.locator('a svg').count() !== 5 || links.length !== 5 || !Object.values(pages).every(path => links.includes('https://example.invalid'+path))) throw Error('Offline sheet mismatch')
    } finally { await browser.close() }
  }
  if (!chosen && !process.argv.includes('--verify')) throw Error('Connect the PC to your private Wi-Fi network and try again.')
  const host = process.argv.includes('--verify') ? '127.0.0.1' : chosen.ip
  const base = 'http://' + host + ':4173'
  const server = await preview({configFile:false,appType:'mpa',preview:{host,port:4173,strictPort:true}})
  const links = []
  for (const [key,label] of Object.entries(labels)) {
    const url = base + pages[key]
    const qr = qrcode(0,'M')
    qr.addData(url)
    qr.make()
    links.push('<a href="'+url+'">'+qr.createSvgTag(5,20)+label+'</a>')
    if (process.argv.includes('--verify')) {
      const result = await fetch(url)
      if (!result.ok || !(await result.text()).includes('data-card="'+(key === 'classic' ? 'barat' : key)+'"')) throw Error('Incorrect phone link for ' + key)
      console.log('Verified phone link for ' + key)
    } else console.log(label,url)
  }
  await writeFile('.phone-links.local.html',style+'<p>Scan on the same Wi-Fi while the terminal is running.</p><main>'+links.join('')+'</main>')
  if (process.argv.includes('--verify')) await server.close()
  else console.log('Open .phone-links.local.html on this computer for QR codes. Press Ctrl+C to stop.')
}
