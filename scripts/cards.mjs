import { createHmac, randomBytes } from 'node:crypto'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { build, createServer, loadEnv } from 'vite'
import { cards, invitationFor } from '../src/data/catalogue.ts'
import { stationery } from './stationery.mjs'
import { verify } from './verify-card.mjs'
import { guestRoute } from './guest-route.mjs'

const [, , command, selected] = process.argv
const localSeed = '.invite-seed.local'
const env = loadEnv('production', process.cwd(), ['INVITE_', 'VITE_SITE_URL'])
const netlifyURL = process.env.CONTEXT === 'production' ? process.env.URL : process.env.DEPLOY_PRIME_URL || process.env.URL
const site = env.VITE_SITE_URL || (process.env.NETLIFY ? netlifyURL : '')
const root = site ? new URL(site.replace(/\/?$/, '/')) : null

async function readSeed() {
  if (env.INVITE_SEED) {
    if (env.INVITE_SEED.length < 32) throw Error('Use at least 32 random characters for INVITE_SEED.')
    return env.INVITE_SEED
  }
  if (process.env.NETLIFY) throw Error('Set INVITE_SEED in Netlify so existing invitation links stay the same.')
  try {
    return (await readFile(localSeed, 'utf8')).trim()
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    const seed = randomBytes(32).toString('hex')
    await writeFile(localSeed, seed, { flag: 'wx', mode: 0o600 })
    return seed
  }
}

async function makeCard(card, route) {
  const output = 'dist/' + route
  const data = invitationFor(card)
  process.env.INVITE_CARD = card
  process.env.INVITE_PAGE_URL = root ? new URL(route, root).href : ''
  await build({ logLevel: 'warn', build: { outDir: output, copyPublicDir: false } })
  const files = ['licenses', 'lattice.svg', 'monogram.png', 'paper-texture.webp', 'pavilion.webp',
    'seal.svg', ...data.events.filter(e => e.id !== 'nikah').map(e => e.id + '.webp')]
  for (const file of files) await cp('public/' + file, output + file, { recursive: true })
  await stationery(data, output)
  const result = spawnSync(process.execPath, ['scripts/prerender.mjs'], {
    stdio: 'inherit', env: { ...process.env, INVITE_OUTPUT: output },
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw Error('Could not prerender ' + card)
  await verify(output, data, process.env.INVITE_PAGE_URL)
  console.log('Verified ' + card)
}

if (command === 'dev') {
  // Keep development renders outside public/ and serve only this invitation's files.
  const directory = 'node_modules/.tmp/invitations/' + selected + '/'
  const generated = await stationery(invitationFor(selected), directory)
  process.env.INVITE_CARD = selected
  const server = await createServer({ plugins: [{
    name: 'local-stationery',
    configureServer(dev) {
      dev.middlewares.use((req, res, next) => {
        const name = req.url.split('?')[0].slice(1)
        if (!generated.includes(name)) return next()
        readFile(directory + name).then(bytes => {
          res.setHeader('Content-Type', name.endsWith('.jpg') ? 'image/jpeg' : 'image/webp')
          res.end(bytes)
        }, next)
      })
    },
  }] })
  await server.listen()
  server.printUrls()
} else if (command === 'links' || command === 'build') {
  const seed = await readSeed()
  if (command === 'build') {
    await rm('dist', { recursive: true, force: true })
    await mkdir('dist')
    const landing = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Wedding invitation</title>
<style>body{margin:0;background:#1f1915;color:#ebd3a3;display:grid;place-items:center;min-height:100svh;text-align:center}
main{padding:2rem;font:1.3rem/1.5 Georgia,serif}h1{font-size:2.1rem;font-weight:400}</style>
<main><h1>Wedding invitation</h1>Please open the full invitation link sent to you.</main></html>`
    await writeFile('dist/index.html', landing)
    await writeFile('dist/404.html', landing)
  }
  for (const card of cards) {
    const code = createHmac('sha256', seed).update(card).digest('hex').slice(0, 32)
    const route = guestRoute(card, code)
    if (command === 'build') {
      await makeCard(card, route)
      // Keep previously sent URLs, relative assets and deep links working on static hosts.
      await cp('dist/' + route, 'dist/invite/' + code, { recursive: true })
    }
    if (command === 'links' || !process.env.CI && !process.env.NETLIFY) {
      console.log(card, new URL(route, root ?? 'http://localhost:4173/').href)
    }
  }
} else throw Error('Expected build, links or dev')
