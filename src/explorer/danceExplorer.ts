import '../style.css'
import './explorer.css'
import { danceMonitor } from '../danceMonitor'
import { DanceMaster } from '../danceMaster'
import { dances } from '../dances'
import { BEATS_PER_BAR } from '../enums'
import { describeWhatsGoingOn } from '../feedback/details'
import { setUpFormButton } from '../feedback/formButton'
import { headerManager } from '../header'
import { positionManager, registerDanceMaster, watchParts } from '../moves'
import { isSkipping } from '../playback'
import { setupWarningsPanel } from '../warningsPanel'
import { danceFrom, outlineDance } from './outline'
import { PartTree } from './partTree'
import { PlayControls, Playing } from './playControls'
import { Trails } from './trails'
import type { OutlinePart } from './outline'

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!
const stage = find<HTMLElement>('#stage')
const list = find<HTMLElement>('#dance-list')
const info = find<HTMLElement>('#dance-info')
const openAll = find<HTMLInputElement>('#open-all')

const fitToStage = () => positionManager.recalculate(stage.clientWidth, stage.clientHeight)
fitToStage()

const danceMaster = new DanceMaster({
  formation: Object.values(dances)[0].formation,
  danceFloor: find<HTMLDivElement>('#dance-floor'),
  headerManager,
})
registerDanceMaster(danceMaster)
const clearWarnings = setupWarningsPanel(danceMonitor, find('#dance-warnings'))
const trails = new Trails(find<SVGSVGElement>('#trails'), danceMaster)
const tree = new PartTree(find('#dance-parts'), (id) => {
  setAddress(id)
  void playFrom(id)
})
const controls = new PlayControls(() => {
  setAddress()
  void playFrom()
})

const buttons = new Map<string, HTMLButtonElement>()
const outlines = new Map<string, OutlinePart[]>()
let selected = ''
/** The move of the dance that's being danced, or the last one */
let currentMove: string | undefined
// Goes up every time something starts, so anything left over from before knows to give up
let currentRun = 0

/** So it can be copied and shared */
const setAddress = (part?: string) => {
  const url = new URL(window.location.href)
  url.searchParams.set('dance', selected)
  if (part === undefined) url.searchParams.delete('part')
  else url.searchParams.set('part', part)
  window.history.replaceState(null, '', url)
}

// Figures are '0' and the moves in them are '0.0'
const isMoveOfTheDance = (id: string) => id.split('.').length === 2

/** Parts that are being danced. While skipping, only the ones that haven't ended when it gets there matter. */
const danced = new Set<string>()
watchParts({
  onStart: ({ id }) => {
    danced.add(id)
    if (isMoveOfTheDance(id)) currentMove = id
    if (isSkipping()) return
    // The paths of a whole dance would cover the floor
    if (isMoveOfTheDance(id)) trails.clear()
    tree.start(id)
  },
  onEnd: ({ id }) => {
    danced.delete(id)
    if (!isSkipping()) tree.end(id)
  },
})

const explain = (error: unknown) => {
  console.error(error)
  info.textContent = `Something went wrong: ${(error as Error).message}`
  controls.state = Playing.FINISHED
}

/** Dance from a part of the dance on, or all of it */
async function playFrom(id?: string): Promise<void> {
  const run = ++currentRun
  tree.endAll()
  danced.clear()
  currentMove = undefined
  controls.state = Playing.YES
  try {
    const { dancing } = await danceFrom(danceMaster, dances[selected], id)
    // Those before it were danced out of sight
    if (id !== undefined) {
      clearWarnings()
      danced.forEach((part) => tree.start(part))
    }
    trails.clear()
    await dancing
    if (run === currentRun) controls.state = Playing.FINISHED
  } catch (e) {
    if (run === currentRun) explain(e)
  }
}

async function select(name: string, part?: string): Promise<void> {
  buttons.get(selected)?.removeAttribute('aria-current')
  selected = name
  const button = buttons.get(name)!
  button.setAttribute('aria-current', 'true')
  button.scrollIntoView({ block: 'nearest' })
  find('#dance-title').textContent = dances[name].name
  info.textContent = ''
  tree.show([])

  const run = ++currentRun
  let outline = outlines.get(name)
  if (!outline) {
    try {
      outline = await outlineDance(danceMaster, dances[name])
      outlines.set(name, outline)
    } catch (e) {
      if (run === currentRun) explain(e)
      return
    }
    if (run !== currentRun) return
  }
  clearWarnings()
  tree.show(outline)
  if (openAll.checked) tree.openAll()
  const beats = outline.reduce((total, figure) => total + figure.beats, 0)
  info.textContent = `${beats / BEATS_PER_BAR} bars`

  const start = part !== undefined && tree.has(part) ? part : undefined
  if (start !== undefined) tree.reveal(start)
  setAddress(start)
  void playFrom(start)
}

setUpFormButton(find<HTMLButtonElement>('#report'), {
  title: 'Report a problem',
  describe: () => describeWhatsGoingOn(danceMaster, { Dance: selected, 'Clicked dancer': trails.followed }),
  pause: () => controls.pauseForReport(),
  resume: () => controls.resumeAfterReport(),
})

for (const [key, { name }] of Object.entries(dances)) {
  const button = document.createElement('button')
  button.textContent = name
  button.addEventListener('click', () => void select(key))
  list.append(button)
  buttons.set(key, button)
}

openAll.addEventListener('change', () => (openAll.checked ? tree.openAll() : tree.openFigures()))
window.addEventListener('resize', () => {
  fitToStage()
  void playFrom(currentMove)
})

const params = new URLSearchParams(window.location.search)
const wanted = params.get('dance')
void select(wanted && buttons.has(wanted) ? wanted : Object.keys(dances)[0], params.get('part') ?? undefined)
