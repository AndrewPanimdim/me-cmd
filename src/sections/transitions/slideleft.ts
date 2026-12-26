
export function initSlideLeft(
  root: ParentNode = document,
  selector: string = '.slide-left'
): void {
  const elements = root.querySelectorAll<HTMLElement>(selector)

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const element = entry.target as HTMLElement

        element.classList.toggle('is-visible', entry.isIntersecting)
      })
    },
    {
      threshold: 0.15
    }
  )

  elements.forEach((element) => {
    observer.observe(element)
  })
}
