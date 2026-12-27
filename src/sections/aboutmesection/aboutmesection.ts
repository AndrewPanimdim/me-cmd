import './aboutmesection.css'

import {
  createParallaxImage,
  initParallax
} from '../parallax/parallax'

import { initSlideLeft } from '../transitions/slideleft'
import { initSlideUp } from '../transitions/slideup.ts'

export function initAboutMeSection(): void {
  const root = document.querySelector<HTMLElement>('#aboutmesection')

  if (!root) throw new Error('Missing #aboutmesection element')

  root.innerHTML = `
    <div class="aboutme-container">

      <h1 class="slide-left">
        Hello <br>
        I'm Andrew
      </h1>

      ${createParallaxImage({
        src: `${import.meta.env.BASE_URL}presentation-3.jpg`,
        alt: 'About me image',
        className: 'aboutme-image',
        speed: 0.55
      })}

      <p class="slide-up">
       
        A creative developer and computer science student in Makati, I love building and learning math and software.

      </p>

    </div>
  `

  initParallax(root)

  initSlideLeft(root)
  initSlideUp(root)
}