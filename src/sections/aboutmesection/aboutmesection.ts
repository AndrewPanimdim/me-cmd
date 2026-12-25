
import './aboutmesection.css'

import {
  createParallaxImage,
  initParallax
} from '../parallax/parallax'

export function initAboutMeSection(): void {
  const root = document.querySelector<HTMLElement>('#aboutmesection')

  if (!root) throw new Error('Missing #aboutmesection element')

  root.innerHTML = `
    <div class="aboutme-container">

      <h1>
        Hello <br>
        I'm Andrew
      </h1>

      ${createParallaxImage({
        src: `${import.meta.env.BASE_URL}presentation-3.jpg`,
        alt: 'About me image',
        className: 'aboutme-image',
        speed: 0.55
      })}

      <p>
        I am currently a second year BS Computer Science
        major in Cybersecurity and Forensics student.
      </p>

    </div>
  `

  initParallax(root)
}
