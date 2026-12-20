import { wedding } from './selection.ts'
import type { Celebration, Wedding } from './catalogue.ts'

export { wedding }
export type { Celebration, SymbolName } from './catalogue.ts'
export const couple = wedding.names.join(' & ')
export const single = wedding.card !== 'all'
export const occasion = single ? wedding.events[0]?.name ?? 'Nikah' : 'Wedding'

export function celebrations(data: Wedding = wedding) {
  return [
    ...(data.nikah ? [{ id: 'nikah', name: 'Nikah', date: data.nikah.date }] : []),
    ...data.events.map(e => ({ id: e.id, name: e.name, date: e.schedule[0].start })),
  ]
}

export function metadata(data: Wedding) {
  const entries = celebrations(data)
  const names = data.names.join(' & ')
  const label = data.card === 'all' ? 'Wedding' : entries[0].name
  const details = entries.map(e => e.name + ' on ' + longDate(e.date)).join(' · ')
  return {
    title: names + ' | ' + label + ' Invitation',
    description: 'Join ' + names + ' in ' + data.city + '. ' + details + '.',
  }
}

export function longDate(instant: string) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: wedding.timeZone, dateStyle: 'full',
  }).format(new Date(instant))
}

export function eventTime(instant: string) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: wedding.timeZone, hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(new Date(instant))
}

export function directions(event: Celebration) {
  const { pin, placeId, destinationLabel } = event.venue
  const destination = placeId && destinationLabel ? destinationLabel : pin
  return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(destination)
    + (placeId ? '&destination_place_id=' + encodeURIComponent(placeId) : '')
}
