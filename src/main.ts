
import './global.css'

import './sections/hero/css/hero.css'

import './sections/terminal/terminal.css'



import { initTerminal } from './sections/terminal/terminal.ts'

import { setupAboutMe } from './sections/hero/aboutme.ts'

import { setupHello } from './sections/hero/hello.ts'

import { initCurserTrack } from './sections/cursortrack/cursortrack.ts'

//import { initTopNav } from './sections/topnav'

import { initGithubBadge } from './sections/githubbadge/githubbadge.ts'

import { initScrollDelay } from './sections/scrolldelay.ts'

import { initAboutMeSection } from './sections/aboutmesection/aboutmesection.ts'

import {initFooter} from './sections/footer/footer.ts'




// =========================
// APPLICATION INITIALIZATION
// =========================

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Missing #app element in index.html')
}

// =========================
// HTML STRUCTURE
// =========================

app.innerHTML = `
  <main>


    
    <div id="hello">hello world</div>

    <div id="aboutme"></div>

    <div id="aboutmesection"></div>



    <div id="footer"></div>    

  </main>
`

// =========================
// GENERAL SETUP
// =========================

setupAboutMe()

const cleanupTerminal = initTerminal()

initCurserTrack()

setupHello()

initScrollDelay()

initGithubBadge()

initAboutMeSection()





initFooter()





// =========================
// VITE HOT MODULE REPLACEMENT
// =========================

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    cleanupTerminal()
  })
}