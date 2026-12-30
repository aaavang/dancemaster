import '../style.css'
import './explorer.css'
import { danceMonitor } from '../danceMonitor'
import { DanceMaster } from '../danceMaster'
import { BEATS_PER_BAR, Formations, MoveTraits } from '../enums'
import { describeWhatsGoingOn } from '../feedback/details'
import { setUpReportButton } from '../feedback/reportButton'
import { headerManager } from '../header'
import { categoryLabels, moveCategories } from '../moveCatalog'
import { getBeatsCounted, getMoveFormations, getMoveTraits, positionManager, registerDanceMaster } from '../moves'
import { pauseAnimations, resumeAnimations, setPlaybackSpeed } from '../playback'
import { setupWarningsPanel } from '../warningsPanel'
import { BOOK, getBookQuotes } from './bookQuotes'
import { getDanceUses } from './danceUses'
import { getMoveText } from './moveText'
import { Trails } from './trails'
import type { BookQuote } from './bookQuotes'
import type { DanceUse } from './danceUses'
import type { Formation, MoveFunction } from '../types'

const FORMATIONS: Formation[] = Object.values(Formations)
const REPEAT_DELAY_MS = 1000
const SHOW_SOURCE_KEY = 'explorer-show-source'

const Playing = { YES: 'YES', PAUSED: 'PAUSED', FINISHED: 'FINISHED' } as const
const PLAY_LABELS = { [Playing.YES]: 'Pause', [Playing.PAUSED]: 'Resume', [Playing.FINISHED]: 'Play' }

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!
const stage = find<HTMLElement>('#stage')
const list = find<HTMLElement>('#move-list')
const search = find<HTMLInputElement>('#explorer-search')
const formationSelect = find<HTMLSelectElement>('#formation')
const speedSelect = find<HTMLSelectElement>('#speed')
const repeat = find<HTMLInputElement>('#repeat')
const showPaths = find<HTMLInputElement>('#show-paths')
const showSource = find<HTMLInputElement>('#show-source')
const sourceText = find<HTMLElement>('#move-source')
const playButton = find<HTMLButtonElement>('#play')
const info = find<HTMLElement>('#move-info')

showSource.checked = localStorage.getItem(SHOW_SOURCE_KEY) === 'true'
sourceText.hidden = !showSource.checked

const fitToStage = () => positionManager.recalculate(stage.clientWidth, stage.clientHeight)
fitToStage()

const danceMaster = new DanceMaster({
  formation: Formations.EIGHT_HAND_SQUARE,
  danceFloor: find<HTMLDivElement>('#dance-floor'),
  headerManager,
})
registerDanceMaster(danceMaster)
const clearWarnings = setupWarningsPanel(danceMonitor, find('#dance-warnings'))
const trails = new Trails(find<SVGSVGElement>('#trails'), danceMaster)

const buttons = new Map<string, HTMLButtonElement>()
const moves = new Map<string, MoveFunction>()
let selected = ''
/** What to go back to after a move that can't be danced in it */
let chosenFormation: Formation = Formations.EIGHT_HAND_SQUARE
let playing: keyof typeof Playing = Playing.FINISHED
// Goes up every time something starts from the beginning, so anything left over from before knows to give up
let currentRun = 0

const setPlaying = (state: keyof typeof Playing) => {
  playing = state
  playButton.textContent = PLAY_LABELS[state]
}

const describeLength = (beats: number) => {
  if (beats === 0) return 'No counted beats'
  const bars = beats / BEATS_PER_BAR
  return `${beats} beats (${bars} ${bars === 1 ? 'bar' : 'bars'})`
}

/** Put everyone home, then dance the selected move */
async function playFromHome(): Promise<void> {
  const run = ++currentRun
  danceMaster.restart(formationSelect.value as Formation)
  trails.clear()
  setPlaying(Playing.YES)

  const beatsBefore = getBeatsCounted()
  try {
    await danceMaster.performMove(moves.get(selected)!)
    if (run !== currentRun) return
    info.textContent = describeLength(getBeatsCounted() - beatsBefore)
  } catch (e) {
    if (run !== currentRun) return
    console.error(e)
    info.textContent = `Can't be danced here: ${(e as Error).message}`
    setPlaying(Playing.FINISHED)
    return
  }

  if (repeat.checked) await new Promise((resolve) => setTimeout(resolve, REPEAT_DELAY_MS))
  if (run !== currentRun) return
  if (repeat.checked && playing === Playing.YES) void playFromHome()
  else setPlaying(Playing.FINISHED)
}

function listDance({ dance, figures }: DanceUse): HTMLLIElement {
  const item = document.createElement('li')
  const link = document.createElement('a')
  link.href = `/?dance=${encodeURIComponent(dance)}`
  link.textContent = dance
  const where = figures.map(({ name, within }) => (within.length > 0 ? `${name} (in ${within.join(', ')})` : name))
  item.append(link, `: ${where.join(', ')}`)
  return item
}

function showQuote({ text, dance, section, page }: BookQuote): HTMLElement {
  const figure = document.createElement('figure')
  const words = document.createElement('blockquote')
  words.textContent = text
  const source = document.createElement('figcaption')
  source.textContent = `${dance}, “${section}”, PDF page ${page}`
  figure.append(words, source)
  return figure
}

/** What the move is meant to do, where it's danced, and how it does it */
function showText(name: string): void {
  const text = getMoveText(name)
  const quotes = getBookQuotes(name)
  const paragraphs = (text?.description ?? []).map((description) => {
    const paragraph = document.createElement('p')
    paragraph.textContent = description
    return paragraph
  })
  // Our own words are for what the book doesn't describe
  find('#move-description').replaceChildren(...(quotes.length > 0 ? quotes.map(showQuote) : paragraphs))
  find('#move-book').textContent = quotes.length > 0 ? `From ${BOOK}` : ''
  const uses = getDanceUses(name).map(listDance)
  find('#move-dances').replaceChildren(...(uses.length > 0 ? uses : ['None of the dances']))
  find('#move-path').textContent = text?.path ?? ''
  sourceText.textContent = text?.source ?? ''
  sourceText.scrollTop = 0
  find('#move-text').scrollTop = 0
}

function select(name: string): void {
  buttons.get(selected)?.removeAttribute('aria-current')
  selected = name
  const button = buttons.get(name)!
  button.setAttribute('aria-current', 'true')
  find('#move-title').textContent = name
  info.textContent = ''
  showText(name)
  button.scrollIntoView({ block: 'nearest' })
  const formations = getMoveFormations(moves.get(name)!) ?? FORMATIONS
  formationSelect.replaceChildren(...formations.map((formation) => new Option(formation)))
  formationSelect.value = formations.includes(chosenFormation) ? chosenFormation : formations[0]
  formationSelect.disabled = formations.length === 1
  startOver()
}

/** After choosing something else to look at */
function startOver(): void {
  clearWarnings()
  const url = new URL(window.location.href)
  url.searchParams.set('move', selected)
  url.searchParams.set('formation', formationSelect.value)
  window.history.replaceState(null, '', url)
  void playFromHome()
}

function togglePlaying(): void {
  if (playing === Playing.YES) {
    pauseAnimations()
    setPlaying(Playing.PAUSED)
  } else if (playing === Playing.PAUSED) {
    resumeAnimations()
    setPlaying(Playing.YES)
  } else {
    void playFromHome()
  }
}

let isPausedForReport = false
setUpReportButton(find<HTMLButtonElement>('#report'), {
  describe: () => describeWhatsGoingOn(danceMaster, { Move: selected, 'Clicked dancer': trails.followed }),
  pause: () => {
    isPausedForReport = playing === Playing.YES
    if (isPausedForReport) togglePlaying()
  },
  resume: () => {
    if (isPausedForReport && playing === Playing.PAUSED) togglePlaying()
  },
})

for (const [category, entries] of Object.entries(moveCategories)) {
  const section = document.createElement('section')
  const heading = document.createElement('h2')
  heading.textContent = categoryLabels[category]
  section.append(heading)
  for (const { name, func } of entries) {
    // Mingling and the like aren't moves in a dance, and may never end
    if (getMoveTraits(func).has(MoveTraits.UNCHECKED)) continue
    const button = document.createElement('button')
    button.textContent = name
    button.addEventListener('click', () => select(name))
    section.append(button)
    buttons.set(name, button)
    moves.set(name, func)
  }
  list.append(section)
}

search.addEventListener('input', () => {
  const query = search.value.toLowerCase().trim()
  for (const [name, button] of buttons) button.hidden = !name.toLowerCase().includes(query)
  for (const section of list.querySelectorAll('section')) {
    section.hidden = !section.querySelector('button:not([hidden])')
  }
})

formationSelect.addEventListener('change', () => {
  chosenFormation = formationSelect.value as Formation
  startOver()
})
speedSelect.addEventListener('change', () => setPlaybackSpeed(Number(speedSelect.value)))
showPaths.addEventListener('change', () => stage.classList.toggle('hide-paths', !showPaths.checked))
playButton.addEventListener('click', togglePlaying)
find('#restart').addEventListener('click', () => void playFromHome())
const refit = () => {
  fitToStage()
  void playFromHome()
}
showSource.addEventListener('change', () => {
  sourceText.hidden = !showSource.checked
  localStorage.setItem(SHOW_SOURCE_KEY, String(showSource.checked))
  refit()
})
window.addEventListener('resize', refit)

const params = new URLSearchParams(window.location.search)
const wantedFormation = FORMATIONS.find((formation) => formation === params.get('formation'))
if (wantedFormation) chosenFormation = wantedFormation
const wantedMove = params.get('move')
select(wantedMove && moves.has(wantedMove) ? wantedMove : 'advanceAndRetire')
