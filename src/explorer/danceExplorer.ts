import '../style.css'
import './explorer.css'
import { danceMonitor } from '../danceMonitor'
import { DanceMaster } from '../danceMaster'
import { dances } from '../dances'
import { BEATS_PER_BAR } from '../enums'
import { describeWhatsGoingOn } from '../feedback/details'
import { setUpFormButton } from '../feedback/formButton'
import { headerManager } from '../header'
import { positionManager, registerDanceMaster } from '../moves'
import { setupWarningsPanel } from '../warningsPanel'
import { DancePlayer } from './dancePlayer'
import { outlineDance } from './outline'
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

/** So it can be copied and shared */
const setAddress = (part?: string) => {
  const url = new URL(window.location.href)
  url.searchParams.set('dance', selected)
  if (part === undefined) url.searchParams.delete('part')
  else url.searchParams.set('part', part)
  window.history.replaceState(null, '', url)
}

const explain = (error: unknown) => {
  console.error(error)
  info.textContent = `Something went wrong: ${(error as Error).message}`
  controls.state = Playing.FINISHED
}

const player = new DancePlayer({ danceMaster, controls, trails, clearWarnings, list: tree, onError: explain })
const playFrom = (id?: string) => player.playFrom(dances[selected], id)

async function select(name: string, part?: string): Promise<void> {
  buttons.get(selected)?.removeAttribute('aria-current')
  selected = name
  const button = buttons.get(name)!
  button.setAttribute('aria-current', 'true')
  button.scrollIntoView({ block: 'nearest' })
  find('#dance-title').textContent = dances[name].name
  info.textContent = ''
  tree.show([])

  const isCurrent = player.begin()
  let outline = outlines.get(name)
  if (!outline) {
    try {
      outline = await outlineDance(danceMaster, dances[name])
      outlines.set(name, outline)
    } catch (e) {
      if (isCurrent()) explain(e)
      return
    }
    if (!isCurrent()) return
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
  void playFrom(player.currentMove)
})

const params = new URLSearchParams(window.location.search)
const wanted = params.get('dance')
void select(wanted && buttons.has(wanted) ? wanted : Object.keys(dances)[0], params.get('part') ?? undefined)
