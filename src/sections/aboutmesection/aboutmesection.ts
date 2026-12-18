import './aboutmesection.css'

export function initAboutMeSection(): void {
  const root = document.querySelector<HTMLElement>('#aboutmesection')
  if (!root) throw new Error('Missing #aboutmesection element')

  root.innerHTML = `
    <div>

      <h2>About Me</h2>
      
      <p>Your bio here.</p>
    
      </div>
  `
}