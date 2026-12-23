import { wedding } from './data/wedding'

// Keep the reference and prototype independently replayable on one phone.
export const scrollMode = wedding.card === 'barat' && typeof window !== 'undefined'
  && new URLSearchParams(window.location.search).get('motion') !== 'classic'
