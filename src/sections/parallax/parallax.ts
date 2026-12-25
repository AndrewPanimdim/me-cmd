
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

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }

  const images = Array.from(elements).map((container) => ({
    container,
    image: container.querySelector<HTMLImageElement>('.parallax__image'),
    current: 0,
    target: 0,
    speed: Number(container.dataset.speed) || 0.15,
  })).filter(item => item.image !== null)

  const LERP = 0.08
  let animationFrame = 0

  function updateParallax(): void {

    const viewportHeight = window.innerHeight
    let needsUpdate = false

    images.forEach(({ container, image, speed, current }, index) => {

      if (!image) return

      const rect = container.getBoundingClientRect()

      const center = rect.top + rect.height / 2

      const displacement =
        (center - viewportHeight / 2) /
        ((viewportHeight + rect.height) / 2)

      const progress = Math.max(-1, Math.min(1, displacement))

      const target = -progress * rect.height * speed

      const item = images[index]

      item.target = target
      item.current += (target - item.current) * LERP

      image.style.transform = `translate3d(0, ${item.current}px, 0)`

      if (Math.abs(item.target - item.current) > 0.1) {
        needsUpdate = true
      }
    })

    if (needsUpdate) {
      animationFrame = requestAnimationFrame(updateParallax)
    } else {
      animationFrame = 0
    }
  }

  function requestUpdate(): void {
    if (animationFrame) return

    animationFrame = requestAnimationFrame(updateParallax)
  }

  window.addEventListener('scroll', requestUpdate, { passive: true })
  window.addEventListener('resize', requestUpdate)

  updateParallax()
}
