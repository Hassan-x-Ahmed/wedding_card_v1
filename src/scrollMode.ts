import { wedding } from './data/wedding'

// Keep the reference and prototype independently replayable on one phone.
export const scrollMode = wedding.card === 'barat' && typeof window !== 'undefined'
  && new URLSearchParams(window.location.search).get('motion') !== 'classic'

// The static invitation includes the same landmarks without sticky positioning.
export const nikahMode = wedding.card === 'nikah' && (typeof window === 'undefined'
  || new URLSearchParams(window.location.search).get('motion') !== 'classic')

export const valimaMode = wedding.card === 'valima' && (typeof window === 'undefined'
  || new URLSearchParams(window.location.search).get('motion') !== 'classic')
