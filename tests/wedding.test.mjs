import { test } from 'node:test'
import assert from 'node:assert/strict'
import { invitationFor } from '../src/data/catalogue.ts'
import { wedding, eventTime, longDate, directions, celebrations, metadata } from '../src/data/wedding.ts'
import { countdown, calendar, invitationCountdown } from '../src/data/timing.ts'
import { selectedVenue, mapHash, dates } from '../src/data/venues.ts'
import { guardOpening } from '../src/opening.ts'

const [nikah, barat, valima] = wedding.events

test('dates, weekdays and start times stay in Karachi', () => {
  assert.equal(longDate(barat.schedule[0].start), 'Thursday, 14 January 2027')
  assert.equal(longDate(valima.schedule[0].start), 'Saturday, 16 January 2027')
  assert.equal(eventTime('2027-01-14T15:00Z'), '8:00 PM')
  assert.equal(eventTime(valima.schedule[0].start), '1:30 PM')
  assert.equal(eventTime(valima.schedule[1].start), '2:00 PM')
})

test('guests overseas see the same countdown', () => {
  for (const now of ['2027-01-12T10:00-05:00', '2027-01-13T00:00+09:00']) {
    assert.deepEqual(countdown(Date.parse(now)).remaining, {days:2,hours:0,minutes:0})
  }
})

for (const [boundary, expected] of [
  ['2027-01-09T20:00', ['nikah', 'nikah active', 'nikah active']],
  ['2027-01-09T22:00', ['nikah active', 'barat', 'barat']],
  ['2027-01-14T20:00', ['barat', 'barat active', 'barat active']],
  ['2027-01-14T22:00', ['barat active', 'valima', 'valima']],
  ['2027-01-16T13:30', ['valima', 'valima active', 'valima active']],
  ['2027-01-16T16:00', ['valima active', null, null]],
]) {
  test('one minute before, at and after ' + boundary + ' Karachi', () => {
    const t = Date.parse(boundary + ':00+05:00')
    const actual = [-60000, 0, 60000].map(dt => {
      const state = countdown(t + dt)
      if (!state) return null
      if (!state.remaining) return state.event.id + ' active'
      const values = Object.values(state.remaining)
      assert(values.every(n => n >= 0) && values.some(n => n > 0))
      return state.event.id
    })
    assert.deepEqual(actual, expected)
  })
}

test('map hash, dated labels and venue identity stay in sync', () => {
  assert.equal(dates(), '9, 14 & 16 January 2027')
  assert.equal(mapHash(), '#venue')
  for (const hash of ['#venue', '#events', '#unknown', '#map-unknown']) assert.equal(selectedVenue(hash), undefined)
  assert.equal(selectedVenue('#map-barat'), barat)
  assert.equal(selectedVenue('#map-valima'), valima)
  for (const e of wedding.events) {
    assert.equal(selectedVenue(mapHash(e)), e)
    if (e.id !== 'nikah') assert.ok(e.venue.coordinates.every(Number.isFinite))
    assert.ok(e.venue.source)
    const url = new URL(directions(e))
    assert.equal(url.searchParams.get('destination_place_id'), e.venue.placeId ?? null)
    assert.equal(url.searchParams.has('origin'), false)
    assert.equal(url.searchParams.get('destination'), e.venue.destinationLabel ?? e.venue.pin)
  }
})

test('calendar entries require confirmed, offset-qualified ranges', () => {
  assert.equal(calendar({ ...barat, confirmed:false }, 0), null)
  assert.equal(calendar({ ...barat, end:'2027-01-14T22:00' }, 0), null)
  assert.equal(calendar({ ...barat, end:barat.schedule[1].start }, 0), null)
  assert.equal(countdown(0, [{ ...barat, confirmed:false }]), null)
  assert.match(calendar(barat, 0), /DTSTART:20270114T150000Z\r\nDTEND:20270114T170000Z/)
  assert.match(calendar(valima, 0), /DTSTART:20270116T083000Z\r\nDTEND:20270116T110000Z/)
  for (const e of wedding.events) {
    assert.ok(calendar(e, 0).split('\r\n').every(line => Buffer.byteLength(line) <= 75))
  }
})

test('repeated activation, skip and completion finish once', () => {
  let started = 0, finished = 0
  const gate = guardOpening(() => finished++, 'barat')
  gate.start(() => started++)
  gate.start(() => started++)
  gate.finish()
  gate.finish()
  assert.deepEqual([started, finished], [1,1])
})

test('animation errors fail open and unmount cancels recovery', () => {
  let finished = 0
  guardOpening(() => finished++, 'barat').start(() => {throw Error('animation failed')})
  const gate = guardOpening(() => finished++, 'barat')
  gate.cancel()
  gate.finish()
  assert.equal(finished, 1)
})

for (const [card, ms] of Object.entries({ nikah:4400, barat:4800, valima:4600, all:4400 })) {
  test(card + ' recovers if its opening stalls', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    let finished = 0
    guardOpening(() => finished++, card).start(() => {})
    t.mock.timers.tick(ms - 1)
    assert.equal(finished, 0)
    t.mock.timers.tick(1)
    assert.equal(finished, 1)
  })
}

test('each link includes only its intended celebrations and preview text', () => {
  for (const card of ['nikah', 'barat', 'valima', 'all']) {
    const data = invitationFor(card)
    assert.deepEqual(celebrations(data).map(e => e.id), card === 'all' ? ['nikah', 'barat', 'valima'] : [card])
    for (const { id, name } of celebrations(wedding)) {
      assert.equal(metadata(data).description.includes(name), card === 'all' || id === card)
    }
  }
  assert.throws(() => invitationFor('unknown'))
})

test('Nikah schedule, address and calendar match the family details', () => {
  assert.equal(longDate(nikah.schedule[0].start), 'Saturday, 9 January 2027')
  assert.deepEqual(nikah.schedule.map(s => [s.name, eventTime(s.start)]), [['Nikah','8:00 PM'], ['Dinner','9:00 PM']])
  assert.equal(nikah.venue.coordinates, undefined)
  assert.match(new URL(directions(nikah)).searchParams.get('destination'), /Football Ground, Al-Ashraf Co-operative Housing Society, opposite Nasra School, Main Super Highway, Sector 2-A, Gulzar-e-Hijri, Scheme 33, Karachi/)
  const saved = calendar(invitationFor('nikah').events, 0)
  assert.match(saved, /DTSTART:20270109T150000Z\r\nDTEND:20270109T170000Z/)
  assert.match(saved, /Dinner at 9:00 PM/)
  const day = Date.parse('2027-01-08T19:00Z')
  assert.equal(invitationCountdown(Date.parse(nikah.end), invitationFor('nikah')), null)
  assert.equal(invitationCountdown(day, invitationFor('valima')).event.id, 'valima')
  assert.equal(invitationCountdown(Date.parse(barat.end), invitationFor('barat')), null)
})

test('one calendar groups only confirmed times and preserves individual event IDs', () => {
  const both = calendar(wedding.events, 0)
  assert.equal((both.match(/BEGIN:VCALENDAR/g) ?? []).length, 1)
  assert.equal((both.match(/BEGIN:VEVENT/g) ?? []).length, 3)
  for (const event of wedding.events) {
    assert.ok(both.includes(calendar(event, 0).match(/UID:.+/)[0]))
  }
  assert.match(both, /DTSTART:20270109T150000Z/)
  assert.equal(calendar([{ ...barat, confirmed:false }, valima], 0), calendar(valima, 0))
})

test('each invitation has its own message and farewell', () => {
  const cards = ['nikah', 'barat', 'valima', 'all'].map(id => invitationFor(id))
  for (const part of ['invitation', 'lead', 'body', 'farewell', 'countdown']) {
    assert.equal(new Set(cards.map(data => data.copy[part])).size, 4)
  }
})
