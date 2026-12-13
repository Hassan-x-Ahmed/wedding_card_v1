import { wedding, type Celebration } from './wedding.ts'

export function selectedVenue(hash: string) {
  return wedding.events.find(event => hash === mapHash(event))
}

export function mapHash(event?: Celebration) {
  return event ? '#map-' + event.id : '#venue'
}

export function shortDate(event: Celebration) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: wedding.timeZone })
    .format(new Date(event.schedule[0].start))
}

export function dates() {
  const dates = wedding.events.map(e => new Date(e.schedule[0].start))
  const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-GB', { ...options, timeZone: wedding.timeZone }).format(date)
  const month = (d: Date) => format(d, { month: 'long', year: 'numeric' })
  return dates.every(d => month(d) === month(dates[0]))
    ? dates.map(d => format(d, { day: 'numeric' })).join(' & ') + ' ' + month(dates[0])
    : dates.map(d => format(d, { dateStyle: 'long' })).join(' & ')
}
