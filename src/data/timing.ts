import { wedding, couple, directions, eventTime, type Celebration } from './wedding.ts'

function instant(value?: string) {
  return value && /(?:Z|[+-]\d\d:\d\d)$/.test(value) ? Date.parse(value) : NaN
}

export function countdown(now: number, events: Celebration[] = wedding.events) {
  for (const event of events) {
    const start = instant(event.schedule[0]?.start)
    const end = instant(event.end)
    if (!event.confirmed || !(end > start) || now >= end) continue
    if (now >= start) return { event, remaining: null }
    const minutes = Math.ceil((start - now) / 60000)
    return { event, remaining: {
      days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60,
    } }
  }
  return null
}

// RFC 5545 text escaping, UTC instants and folding by UTF-8 octets.
const utc = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '')
const escapeText = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
function fold(line: string) {
  const encoder = new TextEncoder()
  let result = ''
  let length = 0
  for (const point of line) {
    const size = encoder.encode(point).length
    if (length + size > 75) {
      result += '\r\n '
      length = 1
    }
    result += point
    length += size
  }
  return result
}

export function calendar(data: Celebration | Celebration[], now: number) {
  const items = (Array.isArray(data) ? data : [data]).flatMap(e => calendarEntry(e, now) ?? [])
  if (!items.length) return null
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gatefold//Wedding//EN',
    ...items, 'END:VCALENDAR', '',
  ].map(fold).join('\r\n')
}

export function calendarEligible(data: Celebration) {
  const start = instant(data.schedule[0]?.start)
  const end = instant(data.end)
  if (!data.confirmed || !(end > start)) return false
  return data.schedule.every((e, i, all) =>
    instant(e.start) < end && (!i || instant(e.start) > instant(all[i - 1].start)))
}

function calendarEntry(data: Celebration, now: number) {
  if (!calendarEligible(data)) return null
  const start = instant(data.schedule[0].start)
  const end = instant(data.end)
  return [
    'BEGIN:VEVENT', 'UID:' + utc(start) + '-aa@wedding-card.local',
    'DTSTAMP:' + utc(now), 'DTSTART:' + utc(start), 'DTEND:' + utc(end),
    'SUMMARY:' + escapeText(couple + ' | ' + data.name),
    'DESCRIPTION:' + escapeText(data.schedule.map(item => item.name + ' at ' + eventTime(item.start)).join('\n') + ' (Karachi time)'),
    'LOCATION:' + escapeText(data.venue.name + ', ' + data.venue.address),
    'URL:' + directions(data),
    'END:VEVENT',
  ]
}

export function invitationCountdown(now: number, data = wedding) {
  return countdown(now, data.events)
}
