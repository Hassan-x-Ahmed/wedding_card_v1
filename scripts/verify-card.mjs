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
  const actions = {nikah:'Tap to reveal',barat:'Tap to enter',valima:'Tap to unseal',all:'Tap to open our story'}
  for (const [card, prompt] of Object.entries(actions)) assert.equal(code.includes(prompt),card === data.card)
  const files = await readdir(output)
  assert.deepEqual(files.filter(f => f.startsWith('opening')), ['opening.webp'])
  assert.ok(html.includes('data-card="' + data.card + '"'))
  assert.ok(html.includes(metadata(data).title.replaceAll('&', '&amp;')))
  assert.ok(html.includes('portrait-640.webp') && files.includes('portrait-1122.webp'))
  assert.ok(!files.includes('together.png') && !html.includes('together.png'))
  assert.equal(files.includes('nikah.webp'), data.events.some(e => e.id === 'nikah'))
  for (const prefix of ['share-', 'invitation-']) {
    const expected = prefix + data.card + '.jpg'
    assert.deepEqual(files.filter(f => f.startsWith(prefix)), [expected])
    if (prefix === 'invitation-') assert.ok(html.includes('href="./' + expected + '"'))
  }
  assert.ok(!files.includes('together.webp') && !files.includes('share.jpg'))
  assert.ok(!html.includes('%BASE_URL%') && !html.includes('/src/main.tsx'))
  assert.ok(html.includes('id="venue"') === Boolean(data.events.length))
  assert.equal((html.match(/download="[^"]+\.ics"/g) ?? []).length, data.events.length + Number(data.events.length > 1))
  if (url) assert.ok(html.includes(url + 'share-' + data.card + '.jpg'))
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
    if (e.venue.placeId) {
      assert.equal(html.includes(e.venue.placeId), expected)
      assert.equal(code.includes(e.venue.placeId), expected)
    } else {
      assert.equal(html.includes(e.venue.address), expected)
    }
  }
  assert.doesNotMatch(html, /time and venue to follow|Nikah time to follow|share the ceremony time/i)
  assert.ok(html.includes('google.com/maps') && html.includes('data:text/calendar'))
}
