import './style.css'
import { Formations } from './enums'
import {
  positionManager,
  goHome,
  mingle,
  randomizeDancerOffsets,
  quarterHouseRight,
  quarterHouseLeft,
  aroundTheHouse,
  swingPartner,
  leadsTurnAround,
  followsTurnAround,
  allTurnAround,
  turnPartnerHalfwayByTheRight,
  turnPartnerHalfwayByTheLeft,
  turnCornerHalfwayByTheRight,
  turnCornerHalfwayByTheLeft,
  sidestepRight,
  sidestepLeft,
  faceCenter,
  facePartner,
  twoThreesToTheRight,
  twoThreesToTheLeft,
  twoThreesToTheRightEndFacingPartner,
  twoThreesToTheLeftEndFacingPartner,
  advanceAndRetire,
  fastSevensWithPartner,
  switchWithPartner,
  fastSwitchWithPartner,
  pullByPartner,
  pullByCorner,
  quarterCircle,
  quarterCircleLeft,
  quarterCircleRight,
  circleLeftHalfway,
  circleRightHalfway,
  followsFastInnerCircleLeft,
  leadsFastInnerCircleLeft,
  leadsInnerQuarterCircleRight,
  leadsInnerQuarterCircleLeft,
  followsInnerQuarterCircleRight,
  followsInnerQuarterCircleLeft,
  leadsInnerQuarterCircleRightEndHome,
  leadsInnerQuarterCircleLeftEndHome,
  followsInnerQuarterCircleRightEndHome,
  followsInnerQuarterCircleLeftEndHome,
  fullChain,
  fullChainInBeats,
  halfChain,
  reverseHalfChain,
  reverseFullChain,
  clapTwice,
  followsTwoThreesToTheLeftWhileTurningAround,
  leadsTwoThreesToTheLeftWhileTurningAround,
  leadsTwoThreesToTheRightWhileTurningAround,
  followsTwoThreesToTheRightWhileTurningAround,
  turnPartnerHalfwayByTheRightEndFacingCenter,
  turnPartnerHalfwayByTheLeftEndFacingCenter,
  leadAround,
  seeSaw,
  stampAndClap,
  rolyPoly,
  archesTopsLeft,
  archesTopsRight,
  threadTheNeedleThroughTops,
  threadTheNeedleThroughSides,
  rollIn,
  rollOut,
  fullTurnInPlace,
  leadsAdvanceWithStomps,
  followsAdvanceWithStomps,
  ringTheBell,
  leadsFaceCenter,
  followsFaceCenter,
  followsCrossOver,
  leadsCrossOver,
  leadsSidestepOneWayLeft,
  leadsSidestepOneWayRight,
  followsSidestepOneWayLeft,
  followsSidestepOneWayRight,
  aroundTheHouseToProgress,
} from './moves'
import { dances } from './dances'
import { DanceMaster } from './danceMaster'
import { headerManager } from './header'
import type { DanceMasterInstance, Formation, MoveFunction } from './types'

let danceMaster: DanceMaster | undefined

window.onload = async () => {
  const danceFloor = document.getElementById('dance-floor') as HTMLDivElement

  danceMaster = new DanceMaster({
    formation: Formations.EIGHT_HAND_SQUARE,
    danceFloor,
    headerManager,
  })

  window.addEventListener('resize', function () {
    positionManager.recalculate(window.innerWidth, window.innerHeight)
    danceMaster!.adjustPositions()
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
    button.onclick = () => {
      resetDanceMaster(formation)
    }
    formationButtons.appendChild(button)
  }

  // Dances
  const danceButtons = document.getElementById('dances')!
  for (const dance of Object.values(dances)) {
    const button = document.createElement('button')
    button.innerHTML = dance.name
    button.onclick = async () => {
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
  const moveCategories: Record<string, Array<{ name: string; func: MoveFunction }>> = {
    'moves-special': [
      { name: 'goHome', func: goHome },
      { name: 'mingle', func: mingle },
      { name: 'randomizeDancerOffsets', func: randomizeDancerOffsets },
      { name: 'clapTwice', func: clapTwice },
      { name: 'followsCrossOver', func: followsCrossOver as MoveFunction },
      { name: 'leadsCrossOver', func: leadsCrossOver as MoveFunction },
    ],
    'moves-partner': [
      { name: 'swingPartner', func: swingPartner },
      { name: 'turnPartnerHalfwayByTheRight', func: turnPartnerHalfwayByTheRight },
      { name: 'turnPartnerHalfwayByTheRightEndFacingCenter', func: turnPartnerHalfwayByTheRightEndFacingCenter },
      { name: 'turnPartnerHalfwayByTheLeft', func: turnPartnerHalfwayByTheLeft },
      { name: 'turnPartnerHalfwayByTheLeftEndFacingCenter', func: turnPartnerHalfwayByTheLeftEndFacingCenter },
      { name: 'turnCornerHalfwayByTheRight', func: turnCornerHalfwayByTheRight },
      { name: 'turnCornerHalfwayByTheLeft', func: turnCornerHalfwayByTheLeft },
      { name: 'switchWithPartner', func: switchWithPartner },
      { name: 'fastSwitchWithPartner', func: fastSwitchWithPartner },
      { name: 'pullByPartner', func: pullByPartner },
      { name: 'pullByCorner', func: pullByCorner },
      { name: 'fastSevensWithPartner', func: fastSevensWithPartner },
      { name: 'advanceAndRetire', func: advanceAndRetire },
    ],
    'moves-circle': [
      { name: 'quarterCircle', func: quarterCircle as MoveFunction },
      { name: 'quarterCircleLeft', func: quarterCircleLeft },
      { name: 'quarterCircleRight', func: quarterCircleRight },
      { name: 'circleLeftHalfway', func: circleLeftHalfway },
      { name: 'circleRightHalfway', func: circleRightHalfway },
      { name: 'followsFastInnerCircleLeft', func: followsFastInnerCircleLeft },
      { name: 'leadsFastInnerCircleLeft', func: leadsFastInnerCircleLeft },
      { name: 'leadsInnerQuarterCircleRight', func: leadsInnerQuarterCircleRight },
      { name: 'leadsInnerQuarterCircleLeft', func: leadsInnerQuarterCircleLeft },
      { name: 'followsInnerQuarterCircleRight', func: followsInnerQuarterCircleRight },
      { name: 'followsInnerQuarterCircleLeft', func: followsInnerQuarterCircleLeft },
      { name: 'leadsInnerQuarterCircleRightEndHome', func: leadsInnerQuarterCircleRightEndHome },
      { name: 'leadsInnerQuarterCircleLeftEndHome', func: leadsInnerQuarterCircleLeftEndHome },
      { name: 'followsInnerQuarterCircleRightEndHome', func: followsInnerQuarterCircleRightEndHome },
      { name: 'followsInnerQuarterCircleLeftEndHome', func: followsInnerQuarterCircleLeftEndHome },
    ],
    'moves-chain': [
      { name: 'fullChain', func: fullChain },
      { name: 'fullChainInBeats(30)', func: ((dm: DanceMasterInstance) => fullChainInBeats(dm, 30)) as MoveFunction },
      { name: 'halfChain', func: halfChain },
      { name: 'reverseHalfChain', func: reverseHalfChain },
      { name: 'reverseFullChain', func: reverseFullChain },
    ],
    'moves-facing': [
      { name: 'faceCenter', func: faceCenter },
      { name: 'facePartner', func: facePartner },
      { name: 'leadsTurnAround', func: leadsTurnAround },
      { name: 'followsTurnAround', func: followsTurnAround },
      { name: 'allTurnAround', func: allTurnAround },
      { name: 'leadsFaceCenter', func: leadsFaceCenter },
      { name: 'followsFaceCenter', func: followsFaceCenter },
    ],
    'moves-steps': [
      { name: 'sidestepRight', func: sidestepRight },
      { name: 'sidestepLeft', func: sidestepLeft },
      { name: 'twoThreesToTheRight', func: twoThreesToTheRight },
      { name: 'twoThreesToTheLeft', func: twoThreesToTheLeft },
      { name: 'twoThreesToTheRightEndFacingPartner', func: twoThreesToTheRightEndFacingPartner },
      { name: 'twoThreesToTheLeftEndFacingPartner', func: twoThreesToTheLeftEndFacingPartner },
      { name: 'followsTwoThreesToTheLeftWhileTurningAround', func: followsTwoThreesToTheLeftWhileTurningAround },
      { name: 'leadsTwoThreesToTheLeftWhileTurningAround', func: leadsTwoThreesToTheLeftWhileTurningAround },
      { name: 'followsTwoThreesToTheRightWhileTurningAround', func: followsTwoThreesToTheRightWhileTurningAround },
      { name: 'leadsTwoThreesToTheRightWhileTurningAround', func: leadsTwoThreesToTheRightWhileTurningAround },
      { name: 'leadsSidestepOneWayLeft', func: leadsSidestepOneWayLeft },
      { name: 'leadsSidestepOneWayRight', func: leadsSidestepOneWayRight },
      { name: 'followsSidestepOneWayLeft', func: followsSidestepOneWayLeft },
      { name: 'followsSidestepOneWayRight', func: followsSidestepOneWayRight },
    ],
    'moves-house': [
      { name: 'quarterHouseRight', func: quarterHouseRight },
      { name: 'quarterHouseLeft', func: quarterHouseLeft },
      { name: 'aroundTheHouse', func: aroundTheHouse },
      { name: 'leadAround', func: leadAround },
      { name: 'seeSaw', func: seeSaw },
      { name: 'aroundTheHouseToProgress', func: aroundTheHouseToProgress },
    ],
    'moves-theatrical': [
      { name: 'stampAndClap', func: stampAndClap },
      { name: 'rolyPoly', func: rolyPoly },
      { name: 'rollIn', func: rollIn },
      { name: 'rollOut', func: rollOut },
      { name: 'fullTurnInPlace', func: fullTurnInPlace },
      { name: 'archesTopsLeft', func: archesTopsLeft },
      { name: 'archesTopsRight', func: archesTopsRight },
      { name: 'threadTheNeedleThroughTops', func: threadTheNeedleThroughTops },
      { name: 'threadTheNeedleThroughSides', func: threadTheNeedleThroughSides },
      { name: 'leadsAdvanceWithStomps', func: leadsAdvanceWithStomps },
      { name: 'followsAdvanceWithStomps', func: followsAdvanceWithStomps },
      { name: 'ringTheBell', func: ((dm: DanceMasterInstance) => ringTheBell(dm, 4)) as MoveFunction },
    ],
  }

  for (const [containerId, moves] of Object.entries(moveCategories)) {
    const container = document.getElementById(containerId)!
    for (const move of moves) {
      const button = document.createElement('button')
      button.innerHTML = move.name
      button.onclick = () => {
        danceMaster!.runMove(move.func)
      }
      container.appendChild(button)
    }
  }

  // Move Builder
  const allMoves: Array<{ name: string; func: MoveFunction; category: string }> = []
  const categoryLabels: Record<string, string> = {
    'moves-special': 'Special',
    'moves-partner': 'Partner',
    'moves-circle': 'Circle',
    'moves-chain': 'Chain',
    'moves-facing': 'Facing',
    'moves-steps': 'Steps',
    'moves-house': 'House',
    'moves-theatrical': 'Theatrical',
  }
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
  let highlightedIndex = -1

  const STORAGE_KEY = 'dancemaster-move-queue'

  const updateQueueButtons = () => {
    const hasItems = moveQueue.length > 0
    playQueueBtn.disabled = !hasItems
    clearQueueBtn.disabled = !hasItems
    saveQueueBtn.disabled = !hasItems
    shareQueueBtn.disabled = !hasItems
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
    return allMoves.filter((m) => m.name.toLowerCase().includes(query))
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
    playQueueBtn.disabled = true

    for (const move of moveQueue) {
      await danceMaster!.runMove(move.func)
    }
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

  shareQueueBtn.addEventListener('click', async () => {
    if (moveQueue.length === 0) return
    const encoded = await compressMoveNames(moveQueue.map((m) => m.name))
    const url = new URL(window.location.href)
    url.searchParams.delete('dance')
    url.searchParams.set('moves', encoded)
    await navigator.clipboard.writeText(url.toString())
    shareQueueBtn.textContent = 'Copied!'
    setTimeout(() => { shareQueueBtn.textContent = 'Share' }, 1500)
  })

  // Check for URL parameters to auto-play a dance or load a shared move list
  const params = new URLSearchParams(window.location.search)
  const danceName = params.get('dance')
  const sharedMoves = params.get('moves')
  if (danceName && dances[danceName]) {
    await performDance(dances[danceName])
  } else if (sharedMoves) {
    const names = await decompressMoveNames(sharedMoves)
    loadQueueFromNames(names)
    const cleanUrl = new URL(window.location.href)
    cleanUrl.searchParams.delete('moves')
    window.history.replaceState(null, '', cleanUrl.toString())
    if (window.innerWidth <= 768) {
      controls.classList.add('panel-open')
      panelToggle.innerHTML = '&#10005;'
    }
  } else {
    await danceMaster.runMove(randomizeDancerOffsets)
    await danceMaster.runMove(mingle)
  }
}

const resetDanceMaster = (formation: Formation): void => {
  danceMaster!.mingling = false
  const danceFloor = danceMaster!.danceFloor
  danceMaster!.clear()
  danceMaster = new DanceMaster({
    formation,
    danceFloor,
    headerManager,
  })
}

const performDance = async (dance: { formation: Formation; executor: { do: (dm: DanceMasterInstance) => Promise<void> } }): Promise<void> => {
  danceMaster!.mingling = false
  resetDanceMaster(dance.formation)
  await goHome(danceMaster!)
  await dance.executor.do(danceMaster!)
}
