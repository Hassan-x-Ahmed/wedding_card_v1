export type SymbolName = 'lantern' | 'procession' | 'dish' | 'car' | 'arch' | 'setting' | 'camera' | 'jasmine'
export type Celebration = {
  id: 'nikah' | 'barat' | 'valima'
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
  names: [string, string]
  city: string
  timeZone: string
  events: Celebration[]
  copy: {
    prelude: string; invitation: string; lead: string; body: string
    countdown: string; farewell: string
  }
  parents?: [string, string]
  assistance?: string
  rsvp?: { url: string; instructions: string }
}

const copy: Record<Card, Wedding['copy']> = {
  nikah: {
    prelude: 'With the blessings of Allah Almighty and their families',
    invitation: 'Invite you to join them for their Nikah and dinner.',
    lead: 'With faith, we begin.',
    body: 'As we enter the sacred bond of Nikah, we pray for a lifetime of love, mercy and understanding. Your presence and your duas would mean the world to us.',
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
    invitation: 'Invite you to celebrate their marriage over a Valima lunch.',
    lead: 'An afternoon at our table',
    body: 'We’d love to spend our first days of married life with the people who’ve made our lives so special. Come share a meal and a laugh with us.',
    countdown: 'Until we celebrate together',
    farewell: 'We look forward to an afternoon of good company, family photographs and laughter with you.',
  },
  all: {
    prelude: 'Together with their families',
    invitation: 'Request the pleasure of your company as they celebrate their wedding.',
    lead: 'From this moment, together.',
    body: 'From our first prayers as husband and wife to an afternoon around the table, we’d love to have you with us for all three celebrations.',
    countdown: 'Our next celebration',
    farewell: 'From the prayers at our Nikah to lunch at our Valima, we’re grateful to share these days with you.',
  },
}

// Each day's first entry is its start. All instants specify the Karachi offset.
const groundAddress = 'Al-Ashraf Co-operative Housing Society, opposite Nasra School, Main Super Highway, Sector 2-A, Gulzar-e-Hijri, Scheme 33, Karachi'
const wedding: Wedding = {
  card: 'all',
  names: ['Ammar', 'Areej'],
  city: 'Karachi',
  timeZone: 'Asia/Karachi',
  copy: copy.all,
  events: [
    {
      id: 'nikah', name: 'Nikah', confirmed: true,
      schedule: [
        { name: 'Nikah', start: '2027-01-09T20:00:00+05:00', symbol: 'arch' },
        { name: 'Dinner', start: '2027-01-09T21:00:00+05:00', symbol: 'dish' },
      ],
      end: '2027-01-09T22:00:00+05:00',
      venue: {
        name: 'Football Ground',
        address: groundAddress,
        pin: 'Football Ground, ' + groundAddress + ', Pakistan',
        source: 'Address supplied by the family. Exact entrance unverified.',
      },
    },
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
    events: wedding.events.filter(event => event.id === card),
  }
}
