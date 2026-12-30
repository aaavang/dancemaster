import '../style.css'
import '../explorer/explorer.css'
import './builder.css'
import { danceMonitor } from '../danceMonitor'
import { DanceMaster } from '../danceMaster'
import { describeFormations } from '../describeFormations'
import { BEATS_PER_BAR, Formations } from '../enums'
import { DancePlayer } from '../explorer/dancePlayer'
import { PlayControls, Playing } from '../explorer/playControls'
import { Trails } from '../explorer/trails'
import { describeMade, describeWhatsGoingOn, isShortEnough } from '../feedback/details'
import { setUpFormButton } from '../feedback/formButton'
import { headerManager } from '../header'
import { canBeDancedIn, positionManager, registerDanceMaster } from '../moves'
import { setupWarningsPanel } from '../warningsPanel'
import {
  addFigure, addStep, addToStep, copyFigure, moveFigure, moveStep, removeFigure, removeMove, renameFigure,
} from './edits'
import { MadeKinds, countSteps, findMadeWithin, tidyName } from './made'
import { linkTo, readLink } from './madeLink'
import { MadeStore } from './madeStore'
import { MoveBook, everyonesMoves } from './moveBook'
import { MoveLibrary } from './moveLibrary'
import { check, idOf, prepare } from './prepare'
import { StepList } from './stepList'
import type { Formation } from '../types'
import type { Place } from './edits'
import type { Figure, Made, MadeKind } from './made'
import type { Checked, Prepared } from './prepare'

const WORDS = {
  [MadeKinds.MOVE]: { what: 'move', firstName: 'My move', label: 'Move' },
  [MadeKinds.DANCE]: { what: 'dance', firstName: 'My dance', label: 'Dance' },
}
const COPIED_MS = 1500

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!

/** Runs the page where you make a move or a dance. They work the same way, but a dance has figures. */
export async function startBuilder(kind: MadeKind): Promise<void> {
  const { what, firstName, label } = WORDS[kind]
  const hasFigures = kind === MadeKinds.DANCE
  const stage = find<HTMLElement>('#stage')
  const info = find<HTMLElement>('#dance-info')
  const formationSelect = find<HTMLSelectElement>('#formation')
  const choice = find<HTMLSelectElement>('#made-choice')
  const nameInput = find<HTMLInputElement>('#made-name')
  const note = find<HTMLElement>('#made-note')
  const deleteButton = find<HTMLButtonElement>('#made-delete')
  const undoButton = find<HTMLButtonElement>('#made-undo')
  const shareButton = find<HTMLButtonElement>('#made-share')
  const submitButton = find<HTMLButtonElement>('#made-submit')

  let floorSize = ''
  /** Says whether there was anything to change. Scrolling on a phone resizes the window, but not the floor. */
  const fitToStage = (): boolean => {
    const { clientWidth, clientHeight } = stage
    const size = `${clientWidth} x ${clientHeight}`
    if (size === floorSize) return false
    floorSize = size
    positionManager.recalculate(clientWidth, clientHeight)
    return true
  }
  fitToStage()
  const danceMaster = new DanceMaster({
    formation: Formations.EIGHT_HAND_SQUARE,
    danceFloor: find<HTMLDivElement>('#dance-floor'),
    headerManager,
  })
  registerDanceMaster(danceMaster)
  // Everything that goes wrong anywhere is found by the check, so what you happen to watch has nothing to add
  let isChecking = false
  const clearWarnings = setupWarningsPanel(
    { onWarning: (listener) => danceMonitor.onWarning((warning) => { if (isChecking) listener(warning) }) },
    find('#dance-warnings'),
  )

  const store = new MadeStore(new Set(everyonesMoves.keys()))
  const makeNew = (): Made => ({
    name: store.freeName(kind, firstName),
    formation: Formations.EIGHT_HAND_SQUARE,
    figures: [{ name: hasFigures ? 'Figure 1' : '', steps: [] }],
  })

  let made = makeNew()
  /** A new one is only kept once there's something in it */
  let isKept = false
  let book = new MoveBook(new Map())
  let prepared: Prepared
  let checked: Checked | undefined
  /** Where the next move goes */
  let currentFigure = 0
  let addingTo: Place | undefined
  let undoable: (readonly Figure[])[] = []

  const library = new MoveLibrary((name) => {
    if (addingTo) {
      const place = addingTo
      addingTo = undefined
      change(addToStep(made.figures, place, name), place)
    } else {
      const place = { figure: currentFigure, step: made.figures[currentFigure].steps.length }
      change(addStep(made.figures, currentFigure, name), place)
    }
  })

  const steps = new StepList(find('#dance-parts'), {
    hasFigures,
    findProblem: (name) => {
      const move = book.find(name)
      if (!move) return "Isn't there any more"
      return canBeDancedIn(move, made.formation) ? undefined : describeFormations(move)
    },
    onJump: (id) => {
      const part = id.includes('.') ? prepared.partOf.get(id) : id
      if (part !== undefined) void player.playFrom(prepared.dance, part)
    },
    onChooseFigure: chooseFigure,
    onAddTo: (place) => {
      const isSame = addingTo && idOf(addingTo) === idOf(place)
      addingTo = isSame ? undefined : place
      showTarget()
    },
    onRemove: (place, move) => change(removeMove(made.figures, place, move), place),
    onMove: (from, to) => {
      const { figures, place } = moveStep(made.figures, from, to)
      currentFigure = place.figure
      change(figures, place)
    },
    onRenameFigure: (figure, wanted) => {
      const name = tidyName(wanted) || made.figures[figure].name
      steps.nameFigure(figure, name)
      if (name === made.figures[figure].name) return
      undoable.push(made.figures)
      keep({ ...made, figures: renameFigure(made.figures, figure, name) })
      // It's danced the same as before, so what's going on can go on
      prepared = prepare(made, book)
      showFiles()
      showTarget()
    },
    onCopyFigure: (figure) => {
      currentFigure = figure + 1
      change(copyFigure(made.figures, figure), { figure: currentFigure, step: 0 })
    },
    onMoveFigure: (figure, to) => {
      currentFigure = to
      change(moveFigure(made.figures, figure, to), { figure: to, step: 0 })
    },
    onRemoveFigure: (figure) => {
      const figures = removeFigure(made.figures, figure)
      currentFigure = Math.min(currentFigure > figure ? currentFigure - 1 : currentFigure, figures.length - 1)
      change(figures)
    },
  })

  const trails = new Trails(find<SVGSVGElement>('#trails'), danceMaster)
  const controls = new PlayControls(() => {
    if (countSteps(made) > 0) void player.playFrom(prepared.dance)
  })
  const inTheList = (part: string) => (part.includes('.') ? prepared.placeOf.get(part) ?? '' : part)
  const player = new DancePlayer({
    danceMaster,
    controls,
    trails,
    clearWarnings: () => {},
    list: {
      start: (part) => steps.start(inTheList(part)),
      end: (part) => steps.end(inTheList(part)),
      endAll: () => steps.endAll(),
    },
    onError: explain,
  })

  function explain(error: unknown): void {
    console.error(error)
    info.textContent = `Something went wrong in ${danceMaster.latestMove}: ${(error as Error).message}`
    standAtHome()
  }

  function standAtHome(): void {
    player.begin()
    steps.endAll()
    danceMaster.restart(made.formation)
    trails.clear()
    controls.state = Playing.FINISHED
  }

  function chooseFigure(figure: number): void {
    if (figure === currentFigure && !addingTo) return
    currentFigure = figure
    addingTo = undefined
    showTarget()
  }

  function showTarget(): void {
    steps.showTarget(addingTo ?? { figure: currentFigure })
    const target = addingTo
      ? `dance it at the same time as ${made.figures[addingTo.figure].steps[addingTo.step].join(' + ')}`
      : `add it to ${hasFigures ? made.figures[currentFigure].name : 'the end'}`
    find('#adding-to').textContent = `Click a move to ${target}`
  }

  function showBars(): void {
    for (const figure of checked?.outline ?? []) {
      steps.showBars(figure.id, figure)
      for (const part of figure.parts) steps.showBars(prepared.placeOf.get(part.id)!, part)
    }
  }

  /** The names of everything you made, and the buttons that depend on it */
  function showFiles(): void {
    const names = store.list(kind).map(({ name }) => name)
    if (!isKept) names.push(made.name)
    choice.replaceChildren(...names.map((name) => new Option(name)))
    choice.value = made.name
    nameInput.value = made.name
    find('#dance-title').textContent = made.name
    formationSelect.value = made.formation
    const isEmpty = countSteps(made) === 0
    shareButton.disabled = isEmpty
    submitButton.disabled = isEmpty
    undoButton.disabled = undoable.length === 0
    const uses = isKept && kind === MadeKinds.MOVE ? store.usesOf(made.name) : []
    deleteButton.disabled = !isKept || uses.length > 0
    deleteButton.title = uses.length > 0 ? `It's in ${uses.join(', ')}` : ''

    const url = new URL(window.location.href)
    url.search = ''
    if (isKept) url.searchParams.set(what, made.name)
    window.history.replaceState(null, '', url)
  }

  function showLibrary(): void {
    const mine = store.moves()
    book = new MoveBook(mine)
    const reasons = new Map<string, string>()
    if (kind === MadeKinds.MOVE) {
      // A move can't be in itself
      for (const [name, move] of mine) {
        if (findMadeWithin(move, mine).some((inner) => inner.name === made.name)) reasons.set(name, `It's made with ${made.name}`)
      }
      reasons.set(made.name, "It's the one you're making")
    }
    library.update(book, made.formation, reasons)
  }

  function describeChecked({ beats, warnings, awayFromHome }: Checked): string {
    const count = (number: number, thing: string) => `${number} ${thing}${number === 1 ? '' : 's'}`
    const leftOut = countSteps(made) - prepared.partOf.size
    return [
      count(beats / BEATS_PER_BAR, 'bar'),
      awayFromHome.length === 0 ? 'everyone ends at home' : `${count(awayFromHome.length, 'dancer')} not at home at the end`,
      ...(warnings.length > 0 ? [count(warnings.length, 'warning')] : []),
      ...(leftOut > 0 ? [`${count(leftOut, 'step')} left out`] : []),
    ].join(' · ')
  }

  /** Show what you're making as it is now, and dance it from a step */
  async function refresh(from?: Place): Promise<void> {
    const isCurrent = player.begin()
    checked = undefined
    clearWarnings()
    showLibrary()
    showFiles()
    prepared = prepare(made, book)
    steps.show(made.figures, { figure: currentFigure })
    showTarget()
    if (prepared.partOf.size === 0) {
      info.textContent = countSteps(made) === 0 ? `Click a move to start your ${what}` : 'None of this can be danced in this formation'
      standAtHome()
      return
    }
    isChecking = true
    try {
      const result = await check(danceMaster, prepared.dance)
      if (!isCurrent()) return
      checked = result
    } catch (e) {
      if (isCurrent()) explain(e)
      return
    } finally {
      isChecking = false
    }
    showBars()
    info.textContent = describeChecked(checked)
    const part = from && prepared.partOf.get(idOf(from))
    if (part === undefined) {
      standAtHome()
      return
    }
    steps.reveal(from!)
    void player.playFrom(prepared.dance, part)
  }

  function change(figures: readonly Figure[], from?: Place): void {
    undoable.push(made.figures)
    addingTo = undefined
    keep({ ...made, figures })
    void refresh(from)
  }

  function keep(changed: Made): void {
    made = changed
    store.save(kind, made)
    isKept = true
  }

  function open(opened: Made, { isNew = false } = {}): void {
    made = opened
    isKept = !isNew
    currentFigure = made.figures.length - 1
    addingTo = undefined
    undoable = []
    note.textContent = ''
    void refresh({ figure: made.figures.findIndex((figure) => figure.steps.length > 0), step: 0 })
  }

  const openLatest = () => {
    const latest = store.list(kind).at(-1)
    open(latest ?? makeNew(), { isNew: !latest })
  }

  formationSelect.append(...Object.values(Formations).map((formation) => new Option(formation)))
  formationSelect.addEventListener('change', () => {
    const changed = { ...made, formation: formationSelect.value as Formation }
    if (isKept) keep(changed)
    else made = changed
    void refresh({ figure: 0, step: 0 })
  })
  choice.addEventListener('change', () => {
    const chosen = store.find(kind, choice.value)
    if (chosen) open(chosen)
  })
  find('#made-new').addEventListener('click', () => open(makeNew(), { isNew: true }))
  deleteButton.addEventListener('click', () => {
    if (!window.confirm(`Delete “${made.name}”?`)) return
    store.remove(kind, made.name)
    openLatest()
  })
  undoButton.addEventListener('click', () => {
    const figures = undoable.pop()
    if (!figures) return
    currentFigure = Math.min(currentFigure, figures.length - 1)
    addingTo = undefined
    keep({ ...made, figures })
    void refresh()
  })
  nameInput.addEventListener('change', () => {
    const name = tidyName(nameInput.value)
    note.textContent = ''
    if (name && name !== made.name) {
      if (store.isFree(kind, name)) {
        store.rename(kind, made.name, name)
        keep({ ...made, name })
        showLibrary()
        prepared = prepare(made, book)
      } else {
        note.textContent = `There already is a ${what} called ${name}`
      }
    }
    showFiles()
  })
  const addFigureButton = find<HTMLButtonElement>('#add-figure')
  addFigureButton.hidden = !hasFigures
  addFigureButton.addEventListener('click', () => {
    currentFigure = made.figures.length
    change(addFigure(made.figures, `Figure ${made.figures.length + 1}`))
    steps.focusName(currentFigure)
  })

  const getLink = () => linkTo(store.bundle(kind, made))
  shareButton.addEventListener('click', async () => {
    await navigator.clipboard.writeText(await getLink())
    shareButton.textContent = 'Copied!'
    setTimeout(() => { shareButton.textContent = 'Share' }, COPIED_MS)
  })
  const forms = { pause: () => controls.pauseForReport(), resume: () => controls.resumeAfterReport() }
  setUpFormButton(submitButton, {
    ...forms,
    title: `Submit your ${what}`,
    hint: async () => (isShortEnough(await getLink())
      ? `Your ${what} is filled in already. Is there anything we should know about it, like how it came about?`
      : `Your ${what} is too long to fill in. Please press Share first, and paste the link into your answer.`),
    describe: async () => describeMade({
      label,
      made,
      moves: findMadeWithin(made, store.moves()),
      length: info.textContent!,
      warnings: checked?.warnings ?? [],
      link: await getLink(),
    }),
  })
  setUpFormButton(find<HTMLButtonElement>('#report'), {
    ...forms,
    title: 'Report a problem',
    describe: async () => describeWhatsGoingOn(danceMaster, {
      [label]: `${made.name}, in the ${label} Builder`,
      'Opens with': await getLink(),
      'Clicked dancer': trails.followed,
    }),
  })

  window.addEventListener('resize', () => {
    if (!fitToStage()) return
    if (prepared.partOf.size > 0) void player.playFrom(prepared.dance, player.currentMove)
    else standAtHome()
  })
  // You may have the other builder open too, or this one twice
  window.addEventListener('storage', () => {
    const now = isKept ? store.find(kind, made.name) : undefined
    const isChanged = now && JSON.stringify(now) !== JSON.stringify(made)
    if (isChanged) open(now)
    else {
      showLibrary()
      showFiles()
    }
  })

  try {
    const shared = await readLink(window.location.search)
    if (shared && shared.kind === kind) {
      open(store.add(shared))
      return
    }
  } catch (e) {
    console.error(e)
    openLatest()
    note.textContent = "That link doesn't work"
    return
  }
  const wanted = store.find(kind, new URLSearchParams(window.location.search).get(what) ?? '')
  if (wanted) open(wanted)
  else openLatest()
}
