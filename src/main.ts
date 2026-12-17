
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

    

  </main>
`

// =========================
// GENERAL SETUP
// =========================

//setupFloat()
setupAboutMe()




const cleanupTerminal = initTerminal()

initCurserTrack()



setupHello()


initScrollDelay()


initGithubBadge()


// =========================
// VITE HOT MODULE REPLACEMENT
// =========================

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    cleanupTerminal()
  })
}