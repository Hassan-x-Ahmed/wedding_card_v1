export type SymbolName = 'lantern' | 'procession' | 'dish' | 'car' | 'arch' | 'setting' | 'camera' | 'jasmine'
export type Celebration = {
  id: 'barat' | 'valima'
  name: string
  confirmed: boolean
  schedule: { name: string; start: string; room?: string; symbol: SymbolName }[]
  end?: string
  venue: { name: string; address: string; pin: string; placeId?: string; destinationLabel?: string; coordinates?: [number, number]; source: string }
}

export const cards = ['nikah', 'barat', 'valima', 'all'] as const
export type Card = typeof cards[number]
export type Wedding = {
  card: Card
  nikah?: { date: string; note: string }
  names: [string, string]
  city: string
  timeZone: string
  events: Celebration[]
  note?: { lead: string; body: string }
  rsvp?: { url: string; instructions: string }
}

// Each day's first entry is its start. All instants specify the Karachi offset.
const wedding: Wedding = {
  card: 'all',
  nikah: {
    date: '2027-01-09',
    note: 'We’ll share the ceremony time and venue soon.',
  },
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

export function invitationFor(card: Card): Wedding {
  if (!cards.includes(card)) throw Error('Unknown invitation')
  if (card === 'all') return wedding
  return {
    ...wedding, card,
    nikah: card === 'nikah' ? wedding.nikah : undefined,
    events: wedding.events.filter(event => event.id === card),
  }
}
