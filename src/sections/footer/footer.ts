import './footer.css'

export function initFooter(): void {

  const root = document.querySelector<HTMLElement>('#footer')

  if (!root) throw new Error('Missing #aboutmesection element')

  root.innerHTML = `
    footer
  
  ` 

}