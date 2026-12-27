import './global.css'
import './sections/hero/css/hero.css'
import './sections/terminal/terminal.css'

import { initTerminal } from './sections/terminal/terminal.ts'
import { setupAboutMe } from './sections/hero/aboutme.ts'
import { setupHello } from './sections/hero/hello.ts'
import { initCurserTrack } from './sections/cursortrack/cursortrack.ts'
import { initGithubBadge } from './sections/githubbadge/githubbadge.ts'
import { initScrollDelay } from './sections/scrolldelay.ts'
import { initAboutMeSection } from './sections/aboutmesection/aboutmesection.ts'
import { initFooter } from './sections/footer/footer.ts'
import { playIntro } from './sections/intro/intro.ts'

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Missing #app element in index.html')
}

let cleanupTerminal: (() => void) | undefined

// runs immediately, so the cursor is visible during the intro
initCurserTrack()

playIntro({
  // runs right before the slide: page content only
  render: () => {
    app.innerHTML = `
      <main>
        <div id="hello">hello world</div>
        <div id="aboutme"></div>
        <div id="aboutmesection"></div>
        <div id="footer"></div>
      </main>
    `
    // show the heading while the page slides down
    app.querySelector('#hello')?.classList.add('visible')
  },

  // runs after the slide: everything else
  start: () => {
    setupAboutMe()
    cleanupTerminal = initTerminal()
    setupHello()
    initScrollDelay()
    initGithubBadge()
    initAboutMeSection()
    initFooter()
  },
})

if (import.meta.hot) {
  import.meta.hot.dispose(() => cleanupTerminal?.())
}