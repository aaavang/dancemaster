import './style.css'
import { Formations } from './enums'
import {
  canBeDancedIn, getMoveFormations, positionManager, registerDanceMaster, mingle, randomizeDancerOffsets,
} from './moves'
import { categoryLabels, moveCategories } from './moveCatalog'
import { danceMonitor } from './danceMonitor'
import { setupWarningsPanel } from './warningsPanel'
import { dances } from './dances'
import { DanceMaster } from './danceMaster'
import { describeDance, describeWhatsGoingOn } from './feedback/details'
import { setUpFormButton } from './feedback/formButton'
import { headerManager } from './header'
import { pauseAnimations, resumeAnimations } from './playback'
import type { Formation, MoveFunction } from './types'

let danceMaster: DanceMaster | undefined

/** What was chosen last, for reports */
let chosen: Record<string, string> = {}

/** Remember what was chosen, and keep the address pointing at it if it's a dance, so it can be copied and shared */
const choose = (what: Record<string, string>, dance: string | null = null) => {
  chosen = what
  const url = new URL(window.location.href)
  if (dance === null) url.searchParams.delete('dance')
  else url.searchParams.set('dance', dance)
  window.history.replaceState(null, '', url)
}

const isSupported = (move: MoveFunction): boolean => canBeDancedIn(move, danceMaster!.state.formation)

const MOST_FORMATIONS = 3

/** Where you can dance a move that isn't for this formation */
const describeFormations = (move: MoveFunction): string => {
  const formations = getMoveFormations(move) ?? []
  const more = formations.length - MOST_FORMATIONS
  return `Only in ${formations.slice(0, MOST_FORMATIONS).join(', ')}${more > 0 ? ` and ${more} more` : ''}`
}

/** Say why a move is gray, if it is */
const explainUnsupported = (item: HTMLElement, move: MoveFunction, addTo: HTMLElement): void => {
  if (isSupported(move)) return
  item.classList.add('unsupported')
  const note = document.createElement('small')
  note.textContent = describeFormations(move)
  addTo.append(note)
}

window.onload = async () => {
  const danceFloor = document.getElementById('dance-floor') as HTMLDivElement

  danceMaster = new DanceMaster({
    formation: Formations.EIGHT_HAND_SQUARE,
    danceFloor,
    headerManager,
  })
  registerDanceMaster(danceMaster)

  setupWarningsPanel(danceMonitor, document.getElementById('dance-warnings')!)

  window.addEventListener('resize', function () {
    positionManager.recalculate(window.innerWidth, window.innerHeight)
    danceMaster!.adjustPositions()
  })

  setUpFormButton(document.getElementById('report') as HTMLButtonElement, {
    title: 'Report a problem',
    describe: () => describeWhatsGoingOn(danceMaster!, chosen),
    pause: pauseAnimations,
    resume: resumeAnimations,
  })

  // Panel toggle
  const panelToggle = document.getElementById('panel-toggle')!
  const controls = document.getElementById('controls')!

  const closePanel = () => {
    controls.classList.remove('panel-open')
    panelToggle.innerHTML = '&#9776;'
  }

  panelToggle.addEventListener('click', () => {
    const isOpen = controls.classList.toggle('panel-open')
    panelToggle.innerHTML = isOpen ? '&#10005;' : '&#9776;'
  })

  // Default panel state based on viewport
  if (window.innerWidth > 768) {
    controls.classList.add('panel-open')
    panelToggle.innerHTML = '&#10005;'
  }

  // Accordion headers
  document.querySelectorAll('.accordion-header').forEach((header) => {
    header.addEventListener('click', () => {
      const section = header.parentElement!
      const expanded = section.getAttribute('data-expanded') === 'true'
      section.setAttribute('data-expanded', String(!expanded))
    })
  })

  // Formations
  const formationButtons = document.getElementById('formations')!
  for (const formation of Object.values(Formations)) {
    const button = document.createElement('button')
    button.innerHTML = formation
    button.onclick = async () => {
      choose({})
      await danceMaster!.transitionToFormation(formation)
    }
    formationButtons.appendChild(button)
  }

  // Dances
  const danceButtons = document.getElementById('dances')!
  for (const [key, dance] of Object.entries(dances)) {
    const button = document.createElement('button')
    button.innerHTML = dance.name
    button.onclick = async () => {
      choose({ Dance: key }, key)
      await performDance(dance)
    }
    danceButtons.appendChild(button)
  }
  // Close panel when a dance button is clicked
  danceButtons.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).tagName === 'BUTTON') {
      closePanel()
    }
  })

  // Categorized moves
  const moveButtons: Array<{ button: HTMLButtonElement; func: MoveFunction }> = []
  for (const [containerId, moves] of Object.entries(moveCategories)) {
    const container = document.getElementById(containerId)!
    for (const move of moves) {
      const button = document.createElement('button')
      button.innerHTML = move.name
      button.onclick = () => {
        choose({ Move: move.name })
        danceMaster!.runMove(move.func)
      }
      container.appendChild(button)
      moveButtons.push({ button, func: move.func })
    }
  }
  const updateMoveButtons = () => {
    for (const { button, func } of moveButtons) {
      button.disabled = !isSupported(func)
      button.title = button.disabled ? describeFormations(func) : ''
    }
  }
  updateMoveButtons()

  // Move Builder
  const allMoves: Array<{ name: string; func: MoveFunction; category: string }> = []
  for (const [containerId, moves] of Object.entries(moveCategories)) {
    for (const move of moves) {
      allMoves.push({ name: move.name, func: move.func, category: categoryLabels[containerId] || containerId })
    }
  }

  const movesByName = new Map<string, MoveFunction>()
  for (const move of allMoves) {
    movesByName.set(move.name, move.func)
  }

  const compressMoveNames = async (names: string[]): Promise<string> => {
    const text = names.join('|')
    const blob = new Blob([text])
    const stream = blob.stream().pipeThrough(new CompressionStream('deflate-raw'))
    const compressed = new Uint8Array(await new Response(stream).arrayBuffer())
    let binary = ''
    for (const b of compressed) binary += String.fromCharCode(b)
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  }

  const decompressMoveNames = async (encoded: string): Promise<string[]> => {
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    while (base64.length % 4) base64 += '='
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    const blob = new Blob([bytes])
    const stream = blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))
    const text = await new Response(stream).text()
    return text.split('|')
  }

  const loadQueueFromNames = (names: string[]) => {
    moveQueue.length = 0
    for (const name of names) {
      const func = movesByName.get(name)
      if (func) moveQueue.push({ name, func })
    }
    renderQueue()
  }

  const moveQueue: Array<{ name: string; func: MoveFunction }> = []
  const moveSearchInput = document.getElementById('move-search') as HTMLInputElement
  const moveSearchResults = document.getElementById('move-search-results')!
  const moveQueueList = document.getElementById('move-queue')!
  const playQueueBtn = document.getElementById('play-queue') as HTMLButtonElement
  const clearQueueBtn = document.getElementById('clear-queue') as HTMLButtonElement
  const saveQueueBtn = document.getElementById('save-queue') as HTMLButtonElement
  const loadQueueBtn = document.getElementById('load-queue') as HTMLButtonElement
  const shareQueueBtn = document.getElementById('share-queue') as HTMLButtonElement
  const submitQueueBtn = document.getElementById('submit-queue') as HTMLButtonElement
  let highlightedIndex = -1
  let isPlayingQueue = false

  const STORAGE_KEY = 'dancemaster-move-queue'

  const updateQueueButtons = () => {
    const hasItems = moveQueue.length > 0
    playQueueBtn.disabled = isPlayingQueue || !moveQueue.some(({ func }) => isSupported(func))
    clearQueueBtn.disabled = !hasItems
    saveQueueBtn.disabled = !hasItems
    shareQueueBtn.disabled = !hasItems
    submitQueueBtn.disabled = !hasItems
    loadQueueBtn.disabled = !localStorage.getItem(STORAGE_KEY)
  }

  const renderQueue = () => {
    moveQueueList.innerHTML = ''
    moveQueue.forEach((move, i) => {
      const li = document.createElement('li')
      li.draggable = true
      li.dataset.index = String(i)

      const num = document.createElement('span')
      num.className = 'move-number'
      num.textContent = String(i + 1)

      const name = document.createElement('span')
      name.className = 'move-name'
      name.textContent = move.name
      explainUnsupported(li, move.func, name)

      const removeBtn = document.createElement('button')
      removeBtn.className = 'remove-move'
      removeBtn.innerHTML = '&times;'
      removeBtn.onclick = () => {
        moveQueue.splice(i, 1)
        renderQueue()
      }

      li.appendChild(num)
      li.appendChild(name)
      li.appendChild(removeBtn)

      // Drag and drop reordering
      li.addEventListener('dragstart', (e) => {
        e.dataTransfer!.setData('text/plain', String(i))
        li.style.opacity = '0.4'
      })
      li.addEventListener('dragend', () => {
        li.style.opacity = '1'
        moveQueueList.querySelectorAll('li').forEach((el) => el.classList.remove('drag-over'))
      })
      li.addEventListener('dragover', (e) => {
        e.preventDefault()
        li.classList.add('drag-over')
      })
      li.addEventListener('dragleave', () => {
        li.classList.remove('drag-over')
      })
      li.addEventListener('drop', (e) => {
        e.preventDefault()
        li.classList.remove('drag-over')
        const fromIndex = parseInt(e.dataTransfer!.getData('text/plain'), 10)
        const toIndex = i
        if (fromIndex !== toIndex) {
          const [moved] = moveQueue.splice(fromIndex, 1)
          moveQueue.splice(toIndex, 0, moved)
          renderQueue()
        }
      })

      moveQueueList.appendChild(li)
    })
    updateQueueButtons()
  }

  const showResults = (matches: typeof allMoves) => {
    moveSearchResults.innerHTML = ''
    highlightedIndex = -1
    if (matches.length === 0) {
      moveSearchResults.classList.remove('visible')
      return
    }
    matches.forEach((move, i) => {
      const li = document.createElement('li')
      li.dataset.index = String(i)
      li.innerHTML = `${move.name}<span class="category">${move.category}</span>`
      explainUnsupported(li, move.func, li)
      li.addEventListener('mousedown', (e) => {
        e.preventDefault()
        moveQueue.push({ name: move.name, func: move.func })
        renderQueue()
        moveSearchInput.value = ''
        moveSearchResults.classList.remove('visible')
      })
      moveSearchResults.appendChild(li)
    })
    moveSearchResults.classList.add('visible')
  }

  const getFilteredMoves = () => {
    const query = moveSearchInput.value.toLowerCase().trim()
    if (!query) return []
    const matches = allMoves.filter((m) => m.name.toLowerCase().includes(query))
    return [...matches.filter((m) => isSupported(m.func)), ...matches.filter((m) => !isSupported(m.func))]
  }

  const updateHighlight = (items: NodeListOf<HTMLLIElement>) => {
    items.forEach((li, i) => {
      li.classList.toggle('highlighted', i === highlightedIndex)
    })
    if (highlightedIndex >= 0 && highlightedIndex < items.length) {
      items[highlightedIndex].scrollIntoView({ block: 'nearest' })
    }
  }

  moveSearchInput.addEventListener('input', () => {
    showResults(getFilteredMoves())
  })

  moveSearchInput.addEventListener('keydown', (e) => {
    const items = moveSearchResults.querySelectorAll('li') as NodeListOf<HTMLLIElement>
    if (!items.length) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      highlightedIndex = Math.min(highlightedIndex + 1, items.length - 1)
      updateHighlight(items)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      highlightedIndex = Math.max(highlightedIndex - 1, 0)
      updateHighlight(items)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (highlightedIndex >= 0 && highlightedIndex < items.length) {
        items[highlightedIndex].dispatchEvent(new MouseEvent('mousedown'))
      }
    } else if (e.key === 'Escape') {
      moveSearchInput.value = ''
      moveSearchResults.classList.remove('visible')
    }
  })

  moveSearchInput.addEventListener('blur', () => {
    moveSearchResults.classList.remove('visible')
  })

  moveSearchInput.addEventListener('focus', () => {
    const matches = getFilteredMoves()
    if (matches.length > 0) showResults(matches)
  })

  playQueueBtn.addEventListener('click', async () => {
    if (moveQueue.length === 0) return
    isPlayingQueue = true
    updateQueueButtons()
    choose({ 'Move list': moveQueue.map(({ name }) => name).join(', ') })

    for (const move of moveQueue) {
      if (isSupported(move.func)) await danceMaster!.runMove(move.func)
    }
    isPlayingQueue = false
    updateQueueButtons()
  })

  clearQueueBtn.addEventListener('click', () => {
    moveQueue.length = 0
    renderQueue()
  })

  saveQueueBtn.addEventListener('click', () => {
    const names = moveQueue.map((m) => m.name)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(names))
    saveQueueBtn.textContent = 'Saved!'
    setTimeout(() => { saveQueueBtn.textContent = 'Save' }, 1000)
  })

  loadQueueBtn.addEventListener('click', () => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return
    loadQueueFromNames(JSON.parse(stored))
  })

  /** Opens the list for somebody else, in the formation it's for */
  const linkToQueue = async (): Promise<string> => {
    const url = new URL(window.location.href)
    url.searchParams.delete('dance')
    url.searchParams.set('formation', danceMaster!.state.formation)
    url.searchParams.set('moves', await compressMoveNames(moveQueue.map((m) => m.name)))
    return url.toString()
  }

  shareQueueBtn.addEventListener('click', async () => {
    if (moveQueue.length === 0) return
    await navigator.clipboard.writeText(await linkToQueue())
    shareQueueBtn.textContent = 'Copied!'
    setTimeout(() => { shareQueueBtn.textContent = 'Share' }, 1500)
  })

  setUpFormButton(submitQueueBtn, {
    title: 'Submit your dance',
    hint: "Tell us what your dance is called, and anything else we should know about it. The moves are filled in already.",
    describe: async () =>
      describeDance(danceMaster!.state.formation, moveQueue.map(({ name }) => name), await linkToQueue()),
    pause: pauseAnimations,
    resume: resumeAnimations,
  })

  danceMaster.onFormationChange = () => {
    updateMoveButtons()
    renderQueue()
    moveSearchResults.classList.remove('visible')
  }

  // Check for URL parameters to auto-play a dance or load a shared move list
  const params = new URLSearchParams(window.location.search)
  const danceName = params.get('dance')
  const sharedMoves = params.get('moves')
  if (danceName && dances[danceName]) {
    choose({ Dance: danceName }, danceName)
    await performDance(dances[danceName])
  } else if (sharedMoves) {
    const names = await decompressMoveNames(sharedMoves)
    loadQueueFromNames(names)
    const cleanUrl = new URL(window.location.href)
    cleanUrl.searchParams.delete('moves')
    cleanUrl.searchParams.delete('formation')
    window.history.replaceState(null, '', cleanUrl.toString())
    if (window.innerWidth <= 768) {
      controls.classList.add('panel-open')
      panelToggle.innerHTML = '&#10005;'
    }
    const formation = Object.values(Formations).find((name) => name === params.get('formation'))
    if (formation && formation !== danceMaster.state.formation) await danceMaster.transitionToFormation(formation)
  } else {
    await danceMaster.runMove(randomizeDancerOffsets)
    await danceMaster.runMove(mingle)
  }
}

const performDance = async (dance: { formation: Formation; executor: { do: () => Promise<void> } }): Promise<void> => {
  await danceMaster!.transitionToFormation(dance.formation)
  await dance.executor.do()
}
