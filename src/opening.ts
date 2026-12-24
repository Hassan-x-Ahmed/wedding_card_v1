import type { Card } from './data/catalogue.ts'

export const openingConfig = {
  nikah: { duration: 3.6, release: 2.3 },
  barat: { duration: 4, release: 2.7 },
  valima: { duration: 3.8, release: 2.6 },
  all: { duration: 3.6, release: 2.6 },
} satisfies Record<Card, { duration: number; release: number }>

export function openingTiming(card: Card, enhanced = false) {
  return enhanced && card === 'barat' ? { duration:3.3, release:2.3 } : openingConfig[card]
}

export const motionQuery = '(prefers-reduced-motion: reduce)'
const storageKey = () => 'invitation-opened:' + window.location.pathname +
  (new URLSearchParams(window.location.search).get('motion') === 'classic' ? ':classic' : '')

export function skipCover() {
  if (typeof window === 'undefined' || window.location.hash || window.scrollY > 0 || window.matchMedia?.(motionQuery).matches) return true
  try { return window.sessionStorage.getItem(storageKey()) === 'yes' }
  catch { return false }
}

export function rememberOpening() {
  try { window.sessionStorage.setItem(storageKey(), 'yes') }
  catch { /* Storage may be disabled in embedded browsers. */ }
}

export function guardOpening(complete: () => void, card: Card, enhanced = false) {
  const recoveryMs = openingTiming(card, enhanced).duration * 1000 + 800
  let done = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const cancel = () => {
    done = true
    clearTimeout(timer)
  }
  const finish = () => {
    if (done) return
    cancel()
    complete()
  }
  return {
    finish, cancel,
    start(animate: () => void) {
      if (done || timer !== undefined) return
      timer = setTimeout(finish, recoveryMs)
      try { animate() } catch { finish() }
    },
  }
}
