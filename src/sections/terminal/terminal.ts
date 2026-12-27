// =====================================================
// TYPES
// Describe the two kinds of items in the virtual file system.
// =====================================================

// A file holds text.
type FileNode = {
  type: 'file'
  content: string
}

// A directory holds other files or directories, looked up by name.
type DirectoryNode = {
  type: 'directory'
  children: Record<string, FSNode>
}

// Any item in the file system is one of the two above.
type FSNode = FileNode | DirectoryNode

// Shortcut for creating a file node.
const file = (content: string): FileNode => ({
  type: 'file',
  content
})

// Shortcut for creating a directory node.
const directory = (children: Record<string, FSNode>): DirectoryNode => ({
  type: 'directory',
  children
})

// =====================================================
// VIRTUAL FILE SYSTEM
// The fake folders and files that `ls`, `cd` and `cat` work with.
// =====================================================

const FILE_SYSTEM: DirectoryNode = directory({
  home: directory({
    andrew: directory({
      'aboutme.txt': file(
        'Hello, I am Andrew Panimdim.\n' +
        'Currently a second year Computer Science Student at National University - Asia Pacific College.\n' +
        'I enjoy building and learning about softwares.\n' +
        'I also enjoy playing basketball'
      ),

      'skills.txt': file(
        'Programming:\n' +
        '- JavaScript\n' +
        '- Python\n' +
        '- HTML / CSS\n\n' +
        'Interests:\n' +
        '- Basketball\n' +
        '- Coffee\n' +
        '- Music\n' +
        '- Cybersecurity\n' +
        '- Artificial Intelligence\n' +
        '- Web Development '
      ),

      'contact.txt': file(
        'GitHub: github.com/AndrewPanimdim\n' +
        'Portfolio: andrewpanimdim.vercel.app'
      ),

      projects: directory({
        'websitepractice.txt': file(
          'Websitepractice\n\n' +
          'A little website practice built to experiment and learn JavaScript, CSS/HTML .\n' +
          'Stack: TypeScript, Vite, HTML, CSS. \n' +
          '\nRepository: AndrewPanimdim/practicewebsite'
        ),

        'nroute.txt': file(
          'NRoute\n\n' +
          'A data structures and algorithms project that uses 3 algorithm to find the best path to a sequence of stops, mainly focusing on the application of pathfinding algorithms\n' +
          '\nStack:  Backend: Python (Flask, Flask-CORS) Frontend: HTML, CSS, JavaScript (Leaflet.js for maps) Routing/Geocoding: OSRM (router.project-osrm.org), Nominatim (OpenStreetMap) Deployment: Render (render.yaml) \n' +
          '\nRepository: AndrewPanimdim/nroute'
        ),

        'asl-reader.txt': file(
          'ASL Reader\n\n' +
          'A little experiment sign language recognition project that uses hand landmarks.\n' +
          '\nStack: Python and Machine Learning.' +
          '\nRepository: AndrewPanimdim/mini-ASL-reader-ML-'
        ),

        'Chat-Cache.txt': file(
          'Chat-cache\n\n' +
          'A little experiment inspired from omegle.\n' +
          '\nStack: JavaScript, CSS/HTML.' +
          '\nRepository: AndrewPanimdim/chat-cache'
        )
      })
    })
  })
})

// The folder the terminal starts in (also what `~` means).
const START_PATH = ['home', 'andrew']

// =====================================================
// FILE SYSTEM HELPERS
// Paths are arrays, e.g. /home/andrew -> ['home', 'andrew']
// =====================================================

// Walks down from the root and returns the directory at `path`.
function getDirectory(
  path: string[],
  root: DirectoryNode = FILE_SYSTEM
): DirectoryNode | undefined {
  let current = root

  for (const part of path) {
    const next = current.children[part]

    // Stop if the name doesn't exist or is a file.
    if (!next || next.type !== 'directory') {
      return undefined
    }

    current = next
  }

  return current
}

// Turns a typed path (used by `cd` and `ls`) into a directory path array.
function resolvePath(
  currentPath: string[],
  target: string
): string[] | undefined {
  // No argument or `~` goes home.
  if (!target || target === '~') {
    return [...START_PATH]
  }

  // A leading `/` starts from the root, otherwise from the current folder.
  const startingPath = target.startsWith('/')
    ? []
    : [...currentPath]

  const parts = target.split('/')
  const resolved = [...startingPath]

  for (const part of parts) {
    // Skip empty pieces and `.` (current folder).
    if (!part || part === '.') continue

    // `~` jumps back to home.
    if (part === '~') {
      resolved.length = 0
      resolved.push(...START_PATH)
      continue
    }

    // `..` goes up one level.
    if (part === '..') {
      resolved.pop()
      continue
    }

    resolved.push(part)
  }

  // Only return the path if it really is a directory.
  return getDirectory(resolved) ? resolved : undefined
}

// Finds the item (file or directory) that `cat` was asked to read.
function resolveFile(
  currentPath: string[],
  target: string
): FSNode | undefined {
  if (!target) return undefined

  const parts = target.startsWith('/')
    ? target.split('/').filter(Boolean)
    : [...currentPath, ...target.split('/')]

  const resolved: string[] = []

  // Same `.`, `..` and `~` handling as resolvePath.
  for (const part of parts) {
    if (!part || part === '.') continue

    if (part === '~') {
      resolved.length = 0
      resolved.push(...START_PATH)
      continue
    }

    if (part === '..') {
      resolved.pop()
      continue
    }

    resolved.push(part)
  }

  // The last piece is the item name; the rest is its parent folder.
  const name = resolved.pop()

  if (!name) return undefined

  const parent = getDirectory(resolved)

  return parent?.children[name]
}

// Type guard: tells TypeScript the node is a file.
function isFile(node: FSNode | undefined): node is FileNode {
  return node?.type === 'file'
}

// Builds the text shown before the input, e.g. andrew@portfolio:home/andrew$
function getPrompt(path: string[]): string {
  const location = path.join('/') || '/'
  return `andrew@portfolio:${location}$`
}

// =====================================================
// TERMINAL
// Creates the terminal and returns a cleanup function.
// =====================================================

export function initTerminal(): () => void {
  const existing = document.querySelector('#portfolio-terminal')

  // Don't create a second terminal.
  if (existing) return () => {}

  // ----- State -----
  let currentPath = [...START_PATH]
  let history: string[] = [] // commands typed so far
  let historyIndex = 0 // position when using the arrow keys

  let expanded = false // is it maximized?
  let dragging = false // is it being dragged right now?

  // Tracks whether the terminal has ever been dragged.
  let hasBeenDragged = false

  // Throw momentum (velocity is in px per millisecond).
  let velocityX = 0
  let velocityY = 0
  let lastX = 0
  let lastY = 0
  let lastTime = 0
  let momentumFrame = 0

  function stopMomentum(): void {
    cancelAnimationFrame(momentumFrame)
  }

  // Size and position before maximizing, used to restore.
  let previousBounds: {
    left: number
    top: number
    width: number
    height: number
  } | null = null

  // ----- Terminal markup -----
  const terminal = document.createElement('section')
  terminal.id = 'portfolio-terminal'

  terminal.innerHTML = `
    <div class="terminal-header">
      <div class="terminal-title">
        <span class="terminal-indicator"></span>
        <span>andrew@portfolio: ~</span>
      </div>

      <div class="terminal-controls">
        <button type="button" class="terminal-expand" aria-label="Maximize" title="Maximize">□</button>
        <button type="button" class="terminal-close" aria-label="Close" title="Close">×</button>
      </div>
    </div>

    <div class="terminal-body">
      <div class="terminal-output"></div>

      <form class="terminal-input-line">
        <label class="terminal-prompt"></label>
        <input
          class="terminal-input"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          aria-label="Terminal command"
        />
      </form>
    </div>
  `

  // =====================================================
  // TERMINAL LAUNCHER
  // Desktop button that reopens a closed terminal.
  // =====================================================

  const launcher = document.createElement('button')

  launcher.type = 'button'
  launcher.className = 'terminal-launcher'
  launcher.textContent = '>_'
  launcher.setAttribute('aria-label', 'Open terminal')
  launcher.hidden = true

  document.body.append(terminal, launcher)

  // Keep the terminal hidden until the initial 2-second delay ends.
  terminal.classList.add('terminal-hidden')
  let terminalReady = false

  // =====================================================
  // ELEMENT REFERENCES
  // The `!` tells TypeScript these elements definitely exist.
  // =====================================================

  const header = terminal.querySelector<HTMLElement>('.terminal-header')!
  const body = terminal.querySelector<HTMLElement>('.terminal-body')!
  const output = terminal.querySelector<HTMLElement>('.terminal-output')!

  const form = terminal.querySelector<HTMLFormElement>('.terminal-input-line')!
  const input = terminal.querySelector<HTMLInputElement>('.terminal-input')!
  const prompt = terminal.querySelector<HTMLElement>('.terminal-prompt')!

  const expandButton = terminal.querySelector<HTMLButtonElement>(
    '.terminal-expand'
  )!

  const closeButton = terminal.querySelector<HTMLButtonElement>(
    '.terminal-close'
  )!

  // =====================================================
  // OUTPUT AND PROMPT
  // =====================================================

  // Adds one line to the terminal and scrolls to the bottom.
  function print(content: string, className = ''): void {
    const line = document.createElement('div')

    line.className = `terminal-line ${className}`
    line.textContent = content // textContent never runs typed HTML

    output.appendChild(line)
    body.scrollTop = body.scrollHeight
  }

  // Prints an entered command: green prompt, white command text.
  function printCommand(command: string, path: string[] = currentPath): void {
    const line = document.createElement('div')
    line.className = 'terminal-line terminal-command'

    const promptText = document.createElement('span')
    promptText.className = 'terminal-prompt' // reuses the green CSS color
    promptText.textContent = getPrompt(path)

    line.append(promptText, ` ${command}`)
    output.appendChild(line)
    body.scrollTop = body.scrollHeight
  }

  // Updates the prompt and header title to the current folder.
  function updatePrompt(): void {
    // Mobile always shows the home folder.
    const path = mobileQuery.matches ? START_PATH : currentPath

    prompt.textContent = getPrompt(path)

    const title = header.querySelector('.terminal-title span:last-child')

    if (title) {
      title.textContent = `andrew@portfolio: ${path.join('/')}`
    }
  }

  // =====================================================
  // MOBILE / TABLET
  // Keep 1024px in sync with the CSS media query.
  // =====================================================

  // `matches` is true when the screen is 1024px wide or less.
  const mobileQuery = window.matchMedia('(max-width: 1024px)')

  // Mobile rule: visible only when the page is at the top.
  function syncMobile(): void {
    const hide = !terminalReady || window.scrollY > 5 // 5px tolerance

    terminal.classList.toggle('terminal-hidden', hide)
    launcher.hidden = true // no launcher on mobile

    // Removing focus closes the on-screen keyboard.
    if (hide) input.blur()
  }

  // Desktop lines are saved here while the mobile view is showing.
  let desktopLines: ChildNode[] = []

  // Mobile view: only `cat aboutme.txt`, with the prompt below it.
  function showMobileView(): void {
    desktopLines = Array.from(output.childNodes) // save the desktop session
    output.replaceChildren() // empty the screen

    input.value = ''
    input.readOnly = true // no typing or on-screen keyboard
    updatePrompt()

    printCommand('cat aboutme.txt', START_PATH)

    const about = resolveFile(START_PATH, 'aboutme.txt')
    if (isFile(about)) print(about.content)
  }

  // Desktop view: bring the saved session back.
  function showDesktopView(): void {
    output.replaceChildren(...desktopLines)
    input.readOnly = false
    updatePrompt()
  }

  // Runs when the screen crosses 1024px (resize or rotation).
  function handleBreakpoint(): void {
    dragging = false
    resetPosition()

    if (mobileQuery.matches) {
      showMobileView()
      syncMobile()
    } else {
      showDesktopView()
      launcher.hidden =
        !terminalReady || !terminal.classList.contains('terminal-hidden')
    }
  }

  // =====================================================
  // WINDOW POSITION AND STATE
  // =====================================================

  // Un-maximizes and puts the terminal back in its default spot.
  function resetPosition(): void {
    stopMomentum()

    terminal.classList.remove('expanded')

    expanded = false
    previousBounds = null

    // Desktop position (inline styles override the CSS).
    terminal.style.left = '80%'
    terminal.style.top = '20%'
    terminal.style.right = 'auto'
    terminal.style.bottom = 'auto'
    terminal.style.width = ''
    terminal.style.height = ''
    terminal.style.transform = 'translateX(-50%)'

    expandButton.textContent = '□'
    expandButton.setAttribute('aria-label', 'Maximize')
    expandButton.title = 'Maximize'

    // Mobile: clear the inline styles so the CSS centers it at 50vh.
    if (mobileQuery.matches) {
      terminal.style.left = ''
      terminal.style.top = ''
      terminal.style.transform = ''
    }
  }

  // Shows the terminal (from the launcher).
  function openTerminal(): void {
    resetPosition()

    terminal.classList.remove('terminal-hidden')
    launcher.hidden = true

    input.focus()
  }

  // Hides the terminal and shows the launcher (CSS hides it on mobile).
  function closeTerminal(): void {
    dragging = false

    resetPosition()

    terminal.classList.add('terminal-hidden')
    launcher.hidden = false
  }

  // =====================================================
  // COMMAND EXECUTION
  // =====================================================

  function execute(rawCommand: string): void {
    const command = rawCommand.trim()

    if (!command) return

    // Save to history.
    history.push(command)
    historyIndex = history.length

    // Echo what was typed.
    printCommand(command)

    // Split into the command name and its argument.
    const [name, ...args] = command.split(/\s+/)
    const argument = args.join(' ')

    switch (name.toLowerCase()) {
      case 'help':
        print(
          'Available commands:\n' +
          '  help       Show available commands\n' +
          '  whoami     Show current user\n' +
          '  pwd        Show current directory\n' +
          '  ls         List files and folders\n' +
          '  cd         Change directory\n' +
          '  cat        Read a file\n' +
          '  clear      Clear terminal\n' +
          '  history    Show command history\n' +
          '  echo       Print text\n' +
          '  date       Show current date\n' +
          '  exit       Hide terminal'
        )
        break

      case 'whoami':
        print('Hello, I am Andrew Panimdim')
        break

      case 'pwd':
        print('/' + currentPath.join('/'))
        break

      case 'ls': {
        // List the given folder, or the current one.
        const target = argument
          ? resolvePath(currentPath, argument)
          : currentPath

        if (!target) {
          print(`ls: cannot access '${argument}': directory not found`, 'terminal-error')
          break
        }

        const dir = getDirectory(target)

        if (!dir) {
          print('ls: not a directory', 'terminal-error')
          break
        }

        const entries = Object.entries(dir.children)

        if (!entries.length) {
          print('(empty directory)')
          break
        }

        // Folders get a trailing `/` and their own color.
        for (const [entryName, node] of entries) {
          print(
            node.type === 'directory'
              ? `${entryName}/`
              : entryName,

            node.type === 'directory'
              ? 'terminal-directory'
              : 'terminal-file'
          )
        }

        break
      }

      case 'cd': {
        const target = resolvePath(currentPath, argument)

        if (!target) {
          print(`cd: no such directory: ${argument}`, 'terminal-error')
          break
        }

        currentPath = target
        updatePrompt()

        break
      }

      case 'cat': {
        if (!argument) {
          print('Usage: cat filename', 'terminal-error')
          break
        }

        const node = resolveFile(currentPath, argument)

        if (!node) {
          print(`cat: ${argument}: file not found`, 'terminal-error')
          break
        }

        if (!isFile(node)) {
          print(`cat: ${argument}: is a directory`, 'terminal-error')
          break
        }

        print(node.content)

        break
      }

      case 'clear':
        output.replaceChildren() // removes all lines
        break

      case 'history':
        history.forEach((item, index) => {
          print(`${index + 1}  ${item}`)
        })
        break

      case 'echo':
        print(argument)
        break

      case 'date':
        print(new Date().toString())
        break

      case 'exit':
        closeTerminal()
        break

      // Anything else is not a known command.
      default:
        print(
          `Permission denied: '${name}'.`,
          'terminal-error'
        )
    }
  }

  // =====================================================
  // INPUT
  // =====================================================

  // Pressing Enter submits the form and runs the command.
  form.addEventListener('submit', (event) => {
    event.preventDefault() // don't reload the page

    if (mobileQuery.matches) return // no commands on mobile

    const command = input.value

    input.value = ''

    execute(command)
    updatePrompt()

    // Keep typing unless the command closed the terminal.
    if (!terminal.classList.contains('terminal-hidden')) {
      input.focus()
    }
  })

  // Up/Down arrows browse the command history.
  input.addEventListener('keydown', (event) => {
    if (mobileQuery.matches) return // no history on mobile

    if (event.key === 'ArrowUp') {
      event.preventDefault()

      if (historyIndex > 0) {
        historyIndex--
        input.value = history[historyIndex]
      }
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()

      if (historyIndex < history.length - 1) {
        historyIndex++
        input.value = history[historyIndex]
      } else {
        // Past the newest command: empty the input.
        historyIndex = history.length
        input.value = ''
      }
    }
  })

  // =====================================================
  // EXPAND / RESTORE / CLOSE
  // Expand is desktop only (the button is hidden on mobile).
  // =====================================================

  expandButton.addEventListener('click', () => {
    stopMomentum()

    if (!expanded) {
      // Remember the current size and position.
      const rect = terminal.getBoundingClientRect()

      previousBounds = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      }

      terminal.classList.add('expanded')

      // Clear inline styles so the `.expanded` CSS can apply.
      terminal.style.left = ''
      terminal.style.top = ''
      terminal.style.right = ''
      terminal.style.bottom = ''
      terminal.style.width = ''
      terminal.style.height = ''
      terminal.style.transform = ''

      expanded = true

      expandButton.textContent = '❐'
      expandButton.setAttribute('aria-label', 'Restore')
      expandButton.title = 'Restore'
    } else {
      terminal.classList.remove('expanded')

      // Restore the saved size and position.
      if (previousBounds) {
        terminal.style.left = `${previousBounds.left}px`
        terminal.style.top = `${previousBounds.top}px`
        terminal.style.right = 'auto'
        terminal.style.bottom = 'auto'

        terminal.style.width = `${previousBounds.width}px`
        terminal.style.height = `${previousBounds.height}px`

        terminal.style.transform = 'none'
      }

      expanded = false
      previousBounds = null

      expandButton.textContent = '□'
      expandButton.setAttribute('aria-label', 'Maximize')
      expandButton.title = 'Maximize'
    }

    input.focus()
  })

  closeButton.addEventListener('click', closeTerminal)

  launcher.addEventListener('click', openTerminal)

  // =====================================================
  // SCROLL BEHAVIOR
  // Mobile: visible only at the top of the page.
  // Desktop: hides on scroll down, only if never dragged.
  // =====================================================

  let lastScrollY = window.scrollY

  function handleScroll(): void {
    // Mobile has its own rule, so skip the desktop logic.
    if (mobileQuery.matches) {
      syncMobile()
      return
    }

    // Ignore desktop scroll behavior until the terminal is ready.
    if (!terminalReady) {
      lastScrollY = window.scrollY
      return
    }

    const currentScrollY = window.scrollY
    const scrollingDown = currentScrollY > lastScrollY

    const isAtTop = currentScrollY <= 5

    // Automatically show terminal when returning to hero section.
    if (isAtTop && !hasBeenDragged) {
      terminal.classList.remove('terminal-hidden')
      launcher.hidden = true
    }

    // Hide terminal when scrolling down if it has never been dragged.
    else if (
      scrollingDown &&
      !hasBeenDragged &&
      !expanded &&
      !terminal.classList.contains('terminal-hidden')
    ) {
      closeTerminal()
    }

    lastScrollY = currentScrollY
  }

  // `passive` keeps scrolling smooth.
  window.addEventListener('scroll', handleScroll, { passive: true })

  // =====================================================
  // DRAGGING (desktop only)
  // =====================================================

  // Where the pointer and terminal were when the drag began.
  let startX = 0
  let startY = 0

  let initialLeft = 0
  let initialTop = 0

  // Start dragging from the header.
  header.addEventListener('pointerdown', (event) => {
    // Left button only; not while maximized or on mobile.
    if (event.button !== 0 || expanded || mobileQuery.matches) return

    // Clicking a header button is not a drag.
    if ((event.target as HTMLElement).closest('button')) {
      return
    }

    dragging = true

    const rect = terminal.getBoundingClientRect()

    startX = event.clientX
    startY = event.clientY

    initialLeft = rect.left
    initialTop = rect.top

    // Switch to pixel positioning so it doesn't jump.
    terminal.style.left = `${rect.left}px`
    terminal.style.top = `${rect.top}px`

    terminal.style.right = 'auto'
    terminal.style.bottom = 'auto'
    terminal.style.transform = 'none'

    stopMomentum() // lets you "catch" a gliding terminal
    velocityX = 0
    velocityY = 0
    lastX = event.clientX
    lastY = event.clientY
    lastTime = event.timeStamp

    // Keep receiving events even if the pointer leaves the header.
    header.setPointerCapture(event.pointerId)
  })

  // Move the terminal with the pointer.
  header.addEventListener('pointermove', (event) => {
    if (!dragging) return

    const elapsed = event.timeStamp - lastTime

    if (elapsed > 0) {
      // Weighted toward the newest movement to smooth out jitter.
      velocityX = 0.8 * ((event.clientX - lastX) / elapsed) + 0.2 * velocityX
      velocityY = 0.8 * ((event.clientY - lastY) / elapsed) + 0.2 * velocityY
      lastX = event.clientX
      lastY = event.clientY
      lastTime = event.timeStamp
    }

    const deltaX = event.clientX - startX
    const deltaY = event.clientY - startY

    // Remember if the terminal has ever been dragged (over 3px).
    if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
      hasBeenDragged = true
    }

    // Furthest it can go while staying on screen.
    const maxLeft = Math.max(
      0,
      window.innerWidth - terminal.offsetWidth
    )

    const maxTop = Math.max(
      0,
      window.innerHeight - terminal.offsetHeight
    )

    // Clamp between 0 and the maximum.
    const left = Math.max(
      0,
      Math.min(
        maxLeft,
        initialLeft + deltaX
      )
    )

    const top = Math.max(
      0,
      Math.min(
        maxTop,
        initialTop + deltaY
      )
    )

    terminal.style.left = `${left}px`
    terminal.style.top = `${top}px`
  })

  function stopDragging(event: PointerEvent): void {
    if (!dragging) return
    dragging = false

    // No throw if cancelled, held still before release, or moving slowly.
    if (
      event.type !== 'pointerup' ||
      event.timeStamp - lastTime > 80 ||
      Math.hypot(velocityX, velocityY) < 0.5
    ) return

    glide()
  }

  // Slides the terminal in the thrown direction and slows it to a stop.
  function glide(): void {
    const glideTime = 100 // higher = slides farther
    const maxSpeed = 3 // caps very hard throws

    let { left, top } = terminal.getBoundingClientRect()
    let vx = Math.max(-maxSpeed, Math.min(maxSpeed, velocityX))
    let vy = Math.max(-maxSpeed, Math.min(maxSpeed, velocityY))
    let previous = performance.now()

    function step(now: number): void {
      const dt = Math.max(0, Math.min(32, now - previous))
      previous = now

      const maxLeft = Math.max(0, window.innerWidth - terminal.offsetWidth)
      const maxTop = Math.max(0, window.innerHeight - terminal.offsetHeight)

      left = Math.max(0, Math.min(maxLeft, left + vx * dt))
      top = Math.max(0, Math.min(maxTop, top + vy * dt))

      terminal.style.left = `${left}px`
      terminal.style.top = `${top}px`

      // Friction, consistent across screen refresh rates.
      const friction = Math.exp(-dt / glideTime)
      vx *= friction
      vy *= friction

      if (Math.hypot(vx, vy) > 0.02) {
        momentumFrame = requestAnimationFrame(step)
      }
    }

    momentumFrame = requestAnimationFrame(step)
  }

  // Every way a drag can end.
  header.addEventListener('pointerup', stopDragging)
  header.addEventListener('pointercancel', stopDragging)
  header.addEventListener('lostpointercapture', stopDragging)

  // =====================================================
  // RESPONSIVE WINDOW POSITION
  // Keeps the desktop terminal on screen after a resize.
  // =====================================================

  function handleResize(): void {
    if (
      mobileQuery.matches || // CSS handles mobile
      expanded ||
      terminal.classList.contains('terminal-hidden')
    ) {
      return
    }

    // Nothing to adjust if it was never positioned by script.
    if (
      terminal.style.left === '' ||
      terminal.style.left === '50%'
    ) {
      return
    }

    const maxLeft = Math.max(
      0,
      window.innerWidth - terminal.offsetWidth
    )

    const maxTop = Math.max(
      0,
      window.innerHeight - terminal.offsetHeight
    )

    const rect = terminal.getBoundingClientRect()

    const left = Math.min(
      maxLeft,
      Math.max(0, rect.left)
    )

    const top = Math.min(
      maxTop,
      Math.max(0, rect.top)
    )

    terminal.style.left = `${left}px`
    terminal.style.top = `${top}px`
  }

  window.addEventListener('resize', handleResize)

  // =====================================================
  // INITIALIZATION
  // =====================================================

  updatePrompt()

  // Welcome message.
  //print('Hello I\'m Andrew.')
  //print('')
  //print('Type "help" to see available commands.')
  //print('')

  // Watch for switching between mobile and desktop.
  mobileQuery.addEventListener('change', handleBreakpoint)

  // Mobile: prepare the aboutme.txt view while keeping the terminal hidden.
  if (mobileQuery.matches) {
    showMobileView()
    syncMobile()
  }

  // Reveal the terminal after the initial 2-second delay.
  const openTimeout = window.setTimeout(() => {
    terminalReady = true

    if (mobileQuery.matches) {
      syncMobile()
    } else {
      terminal.classList.remove('terminal-hidden')
      input.focus()
    }
  }, 4700)

  // =====================================================
  // CLEANUP
  // Removes timers, listeners and elements.
  // =====================================================

  return () => {
    stopMomentum()
    window.clearTimeout(openTimeout)

    window.removeEventListener('resize', handleResize)
    window.removeEventListener('scroll', handleScroll)
    mobileQuery.removeEventListener('change', handleBreakpoint)

    terminal.remove()
    launcher.remove()
  }
}