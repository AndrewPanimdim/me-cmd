
import { scrambleText } from 'andrewpanimdim'

const SCRAMBLE_TO = 'Meet Andrew.'
const SCRAMBLE_DELAY = 1500
const TOP_ZONE = 10
const BOTTOM_MARGIN = '30%'

export function setupHello(): () => void {
  const el = document.querySelector<HTMLElement>('#hello')

  if (!el) {
    console.error('Missing #hello element')
    return () => {}
  }

  el.style.marginBottom = BOTTOM_MARGIN

  const originalText = el.textContent || "Hello, I'm Andrew"

  let scrambleTimer: ReturnType<typeof setTimeout> | null = null
  let hasScrambled = false

  const sync = () => {
    const atTop = window.scrollY <= TOP_ZONE

    el.classList.toggle('visible', atTop)

    if (atTop && scrambleTimer === null && !hasScrambled) {
      scrambleTimer = setTimeout(() => {
        scrambleText(el, {
          text: SCRAMBLE_TO,
          duration: 1500,
        })

        hasScrambled = true
        scrambleTimer = null
      }, SCRAMBLE_DELAY)
    }

    if (!atTop) {
      if (scrambleTimer !== null) {
        clearTimeout(scrambleTimer)
        scrambleTimer = null
      }

      el.textContent = originalText
      hasScrambled = false
    }
  }

  sync()

  window.addEventListener('scroll', sync, { passive: true })

  // CLEANUP
  return () => {
    window.removeEventListener('scroll', sync)

    if (scrambleTimer !== null) {
      clearTimeout(scrambleTimer)
    }

    el.classList.remove('visible')
    el.textContent = originalText
  }
}
