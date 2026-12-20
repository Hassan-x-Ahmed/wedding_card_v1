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
  copy: {
    prelude: string; invitation: string; lead: string; body: string
    countdown: string; farewell: string
  }
  rsvp?: { url: string; instructions: string }
}

const copy: Record<Card, Wedding['copy']> = {
  nikah: {
    prelude: 'With the blessings of Allah Almighty and their families',
    invitation: 'Request the honour of your presence at their Nikah ceremony.',
    lead: 'With faith, we begin.',
    body: 'As we make our vows, we would be honoured to have you beside us and to be remembered in your duas.',
    countdown: 'Until our Nikah',
    farewell: 'Thank you for keeping us in your prayers as we begin our married life.',
  },
  barat: {
    prelude: 'Together with their families',
    invitation: 'Cordially invite you to celebrate their wedding and Barat.',
    lead: 'An evening we will cherish forever.',
    body: 'When the Barat arrives, it’s your familiar faces we’ll look for. We hope you’ll join our families for dinner and celebration.',
    countdown: 'Until the celebration begins',
    farewell: 'We look forward to sharing this evening with you and the stories we’ll tell about it for years to come.',
  },
  valima: {
    prelude: 'With love and gratitude',
    invitation: 'Invite you to join them for their Valima reception.',
    lead: 'Our first days together.',
    body: 'We would love to gather our families and friends around the table for a celebratory lunch as we begin married life.',
    countdown: 'Until we celebrate together',
    farewell: 'We look forward to an afternoon of good company, family photographs and laughter with you.',
  },
  all: {
    prelude: 'Together with their families',
    invitation: 'Request the pleasure of your company as they celebrate their wedding.',
    lead: 'From this moment, together.',
    body: 'With grateful hearts and the blessings of our families, we invite you to share in the beginning of our forever.',
    countdown: 'Our next celebration',
    farewell: 'From the prayers at our Nikah to lunch at our Valima, we’re grateful to share these days with you.',
  },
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
  copy: copy.all,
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
    ...wedding, card, copy: copy[card],
    nikah: card === 'nikah' ? wedding.nikah : undefined,
    events: wedding.events.filter(event => event.id === card),
  }
}
