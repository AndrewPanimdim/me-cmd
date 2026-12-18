
import './parallax.css'

interface ParallaxImageOptions {
  src: string
  alt?: string
  className?: string
  speed?: number
}

export function createParallaxImage({
  src,
  alt = '',
  className = '',
  speed = 0.15,
}: ParallaxImageOptions): string {

  return `
    <div class="parallax ${className}" data-parallax data-speed="${speed}">
      <img
        class="parallax__image"
        src="${src}"
        alt="${alt}"
        loading="lazy"
      >
    </div>
  `
}

export function initParallax(root: ParentNode = document): void {

  const elements = root.querySelectorAll<HTMLElement>('[data-parallax]')

  if (!elements.length) return

  // Respect reduced motion preferences
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }

  let ticking = false

  function updateParallax(): void {

    const viewportHeight = window.innerHeight

    elements.forEach((container) => {

      const image = container.querySelector<HTMLImageElement>(
        '.parallax__image'
      )

      if (!image) return

      const rect = container.getBoundingClientRect()

      const speed = Number(container.dataset.speed) || 0.15

      // Calculate the container's position relative to the viewport
      const center = rect.top + rect.height / 2

      const displacement =
        (center - viewportHeight / 2) /
        ((viewportHeight + rect.height) / 2)

      // Limit the movement range
      const progress = Math.max(-1, Math.min(1, displacement))

      const movement = -progress * rect.height * speed

      image.style.transform = `translate3d(0, ${movement}px, 0)`
    })

    ticking = false
  }

  function requestUpdate(): void {

    if (ticking) return

    ticking = true
    requestAnimationFrame(updateParallax)
  }

  window.addEventListener('scroll', requestUpdate, { passive: true })
  window.addEventListener('resize', requestUpdate)

  // Initial positioning
  updateParallax()
}
