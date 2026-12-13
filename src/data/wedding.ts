export type SymbolName = 'lantern' | 'procession' | 'dish' | 'car' | 'arch' | 'setting' | 'camera' | 'jasmine'
export type Celebration = {
  id: 'barat' | 'valima'
  name: string
  confirmed: boolean
  schedule: { name: string; start: string; room?: string; symbol: SymbolName }[]
  end?: string
  venue: { name: string; address: string; pin: string; placeId?: string; destinationLabel?: string; coordinates?: [number, number]; source: string }
}

type Wedding = {
  names: [string, string]
  city: string
  timeZone: string
  events: Celebration[]
  note?: { lead: string; body: string }
  rsvp?: { url: string; instructions: string }
}

// Each day's first entry is its start. All instants specify the Karachi offset.
export const wedding: Wedding = {
  names: ['Ammar', 'Areej'],
  city: 'Karachi',
  timeZone: 'Asia/Karachi',
  note: {
    lead: 'From this moment, together.',
    body: 'With grateful hearts and the blessings of our families, we invite you to share in the beginning of our forever.',
  },
  events: [
    {
      id: 'barat', name: 'Barat', confirmed: true,
      schedule: [
        { name: 'Guest welcome', start: '2027-01-14T20:00:00+05:00', symbol: 'lantern' },
        { name: 'Barat arrival', start: '2027-01-14T20:30:00+05:00', symbol: 'procession' },
        { name: 'Dinner', start: '2027-01-14T21:00:00+05:00', symbol: 'dish' },
        { name: 'Rukhsati', start: '2027-01-14T21:45:00+05:00', symbol: 'car' },
      ],
      end: '2027-01-14T22:00:00+05:00',
      venue: {
        name: 'La Grande Marquee',
        address: 'Rashid Minhas Road, near Lucky One Mall, Federal B Area Block 21, Gulberg Town, Karachi',
        pin: 'W3QP+Q5Q, Karachi, Pakistan',
        placeId: 'ChIJF8YSyrs_sz4R45PFtZKxuL0',
        coordinates: [24.9394625, 67.085484375],
        source: 'Waze property listing, centre of 7JP9W3QP+Q5Q. Entrance unverified.',
      },
    },
    {
      id: 'valima', name: 'Valima', confirmed: true,
      schedule: [
        { name: 'Guest welcome', start: '2027-01-16T14:00:00+05:00', symbol: 'arch' },
        { name: 'Lunch', start: '2027-01-16T14:30:00+05:00', symbol: 'setting' },
        { name: 'Family photos', start: '2027-01-16T15:30:00+05:00', symbol: 'camera' },
      ],
      end: '2027-01-16T16:00:00+05:00',
      venue: {
        name: 'The Sapphire Banquet',
        address: 'D-5, Block J, North Nazimabad, Karachi',
        pin: '24.9528076,67.0557227',
        placeId: 'ChIJs_mRGpRBsz4RS_dzikJbWcA',
        // Bare coordinates can resolve to a neighbouring shop in Maps.
        destinationLabel: 'Sapphire Banquet, D5, Block J, North Nazimabad, Karachi, Pakistan',
        coordinates: [24.9528076, 67.0557227],
        source: 'Halls.com.pk D-5 listing linked to the Google Maps property pin. Entrance unverified.',
      },
    },
  ],
}

export const couple = wedding.names.join(' & ')
export const title = couple + ' | Wedding Invitation'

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

export const description = 'Celebrate with ' + couple + ' in ' + wedding.city + '. ' +
  wedding.events.filter(e => e.confirmed).map(e => e.name + ' on ' + longDate(e.schedule[0].start)).join(' and ') + '.'
