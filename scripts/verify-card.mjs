import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { invitationFor } from '../src/data/catalogue.ts'
import { celebrations, metadata } from '../src/data/wedding.ts'

// Check the actual build, including what a guest sees before JavaScript loads.
export async function verify(output, data, url) {
  const html = await readFile(output + 'index.html', 'utf8')
  const assets = await readdir(output + 'assets')
  const scripts = await Promise.all(assets.filter(f => f.endsWith('.js'))
    .map(f => readFile(output + 'assets/' + f, 'utf8')))
  assert.ok(scripts.length > 0)
  const code = scripts.join('\n')
  const files = await readdir(output)
  assert.ok(html.includes('data-card="' + data.card + '"'))
  assert.ok(html.includes(metadata(data).title.replaceAll('&', '&amp;')))
  assert.ok(html.includes('together.png') && files.includes('together.png'))
  assert.ok(!files.includes('together.webp') && !files.includes('share.jpg'))
  assert.ok(!html.includes('%BASE_URL%') && !html.includes('/src/main.tsx'))
  assert.ok(html.includes('id="venue"') === Boolean(data.events.length))
  assert.equal((html.match(/download="[^"]+\.ics"/g) ?? []).length, data.events.length)
  if (url) assert.ok(html.includes(url + 'monogram.png'))
  const ids = celebrations(data).map(e => e.id)
  const all = invitationFor('all')
  for (const e of celebrations(all)) {
    const expected = ids.includes(e.id)
    assert.equal(html.includes('id="' + e.id + '"'), expected)
    assert.equal(html.includes(e.date.slice(0, 10)), expected)
    assert.equal(code.includes(e.date.slice(0, 10)), expected)
  }
  for (const e of all.events) {
    const expected = ids.includes(e.id)
    assert.equal(files.includes(e.id + '.webp'), expected)
    assert.equal(html.includes(e.venue.name), expected)
    assert.equal(code.includes(e.venue.name), expected)
    assert.equal(html.includes(e.venue.placeId), expected)
    assert.equal(code.includes(e.venue.placeId), expected)
  }
  if (data.card === 'nikah') {
    assert.ok(!html.includes('google.com/maps') && !html.includes('data:text/calendar'))
  }
}
