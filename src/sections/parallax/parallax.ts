
import './parallax.css'

interface ParallaxImageOptions {
  src: string
  alt?: string
  className?: string
  speed?: number
}

interface ParallaxItem {
  container: HTMLElement
  image: HTMLImageElement
  speed: number
  current: number
  target: number
}

export function createParallaxImage({
  src,
  alt = '',
  className = '',
  speed = 0.70,
}: ParallaxImageOptions): string {
  return `
    <div class="parallax ${className}" data-parallax data-speed="${speed}">
      <img
        class="parallax__image"
        src="${src}"
        alt="${alt}"
        loading="eager"
        decoding="async"
      >
    </div>
  `
}

export function initParallax(root: ParentNode = document): void {
  const elements = root.querySelectorAll<HTMLElement>('[data-parallax]')

  if (!elements.length) return

  const items: ParallaxItem[] = []

  elements.forEach((container) => {
    const image = container.querySelector<HTMLImageElement>(
      '.parallax__image'
    )

    if (!image) return

    items.push({
      container,
      image,
      speed: Number(container.dataset.speed) || 0.15,
      current: 0,
      target: 0,
    })
  })

  if (!items.length) return

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }

  const LERP = 0.08
  const THRESHOLD = 0.1

  let ticking = false
  let initialized = false

  function updateTargets(): void {
    const viewportHeight = window.innerHeight

    items.forEach((item) => {
      const rect = item.container.getBoundingClientRect()

      const center = rect.top + rect.height / 2

      const progress = Math.max(
        -1,
        Math.min(
          1,
          (center - viewportHeight / 2) /
          ((viewportHeight + rect.height) / 2)
        )
      )

      item.target = -progress * rect.height * item.speed

      if (!initialized) {
        item.current = item.target
        item.image.style.transform =
          `translate3d(0, ${item.current}px, 0)`
      }
    })

    initialized = true
  }

  function animate(): void {
    let moving = false

    items.forEach((item) => {
      const difference = item.target - item.current

      if (Math.abs(difference) > THRESHOLD) {
        item.current += difference * LERP
        moving = true
      } else {
        item.current = item.target
      }

      item.image.style.transform =
        `translate3d(0, ${item.current}px, 0)`
    })

    if (moving) {
      requestAnimationFrame(animate)
    } else {
      ticking = false
    }
  }

  function requestUpdate(): void {
    updateTargets()

    if (ticking) return

    ticking = true
    requestAnimationFrame(animate)
  }

  window.addEventListener('scroll', requestUpdate, { passive: true })
  window.addEventListener('resize', requestUpdate)

  updateTargets()

  // Recalculate after images load
  items.forEach(({ image }) => {
    image.addEventListener('load', requestUpdate, { once: true })
  })
}
