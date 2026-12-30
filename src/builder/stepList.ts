import { describeBars } from '../explorer/partTree'
import { placeAbove, placeBelow } from './edits'
import { idOf } from './prepare'
import { LONGEST_NAME } from './made'
import type { OutlinePart } from '../explorer/outline'
import type { Place } from './edits'
import type { Figure, Step } from './made'

interface StepListOptions {
  /** Dances have figures with names. A move is only a list of steps. */
  hasFigures: boolean
  /** Why a move can't be danced now, if that's so */
  findProblem: (move: string) => string | undefined
  onJump: (id: string) => void
  onChooseFigure: (figure: number) => void
  onAddTo: (place: Place) => void
  onRemove: (place: Place, move: number) => void
  onMove: (from: Place, to: Place) => void
  onRenameFigure: (figure: number, name: string) => void
  onCopyFigure: (figure: number) => void
  onMoveFigure: (figure: number, to: number) => void
  onRemoveFigure: (figure: number) => void
}

/** What new moves are added to */
export interface Target {
  figure: number
  /** Only when it's to be danced at the same time as this one */
  step?: number
}

function setLabel(button: HTMLButtonElement, label: string): void {
  button.title = label
  button.setAttribute('aria-label', label)
}

function makeButton(text: string, label: string, onClick: () => void, isDisabled = false): HTMLButtonElement {
  const button = document.createElement('button')
  button.className = 'edit'
  button.textContent = text
  setLabel(button, label)
  button.disabled = isDisabled
  button.addEventListener('click', onClick)
  return button
}

/** What you're making, on the right. You can change everything here, and click a step to dance from there. */
export class StepList {
  private readonly items = new Map<string, HTMLLIElement>()
  /** Puts the name of a figure on its buttons */
  private labelFigure: ((name: string) => void)[] = []
  private dragged: Place | undefined

  constructor(private readonly container: HTMLElement, private readonly options: StepListOptions) {}

  show(figures: readonly Figure[], target: Target): void {
    const { scrollTop } = this.container
    // The same button of the same step, or whichever is there now
    const focused = this.container.contains(document.activeElement) ? document.activeElement : null
    const label = focused?.getAttribute('aria-label')
    this.items.clear()
    this.labelFigure = []
    const list = document.createElement('ul')
    if (this.options.hasFigures) list.append(...figures.map((_, i) => this.makeFigure(figures, i)))
    else list.append(...this.makeSteps(figures, 0))
    this.container.replaceChildren(list)
    this.showTarget(target)
    this.container.scrollTop = scrollTop
    if (label) this.container.querySelector<HTMLElement>(`[aria-label="${CSS.escape(label)}"]`)?.focus()
  }

  // These don't make the list again, as you may be typing in it, or about to click something

  /** Where new moves go */
  showTarget({ figure, step }: Target): void {
    const target = step === undefined ? String(figure) : idOf({ figure, step })
    for (const [id, item] of this.items) item.classList.toggle('target', id === target)
  }

  nameFigure(figure: number, name: string): void {
    this.labelFigure[figure](name)
  }

  /** The bars of a figure or step, once those are known */
  showBars(id: string, part: OutlinePart): void {
    const bars = this.items.get(id)?.querySelector('.bars')
    if (bars) bars.textContent = describeBars(part)
  }

  reveal(place: Place): void {
    this.items.get(idOf(place))?.scrollIntoView({ block: 'nearest' })
  }

  /** So you can type a better one */
  focusName(figure: number): void {
    this.items.get(String(figure))?.querySelector('input')?.select()
  }

  start(id: string): void {
    this.items.get(id)?.classList.add('danced')
  }

  end(id: string): void {
    this.items.get(id)?.classList.remove('danced')
  }

  endAll(): void {
    for (const id of this.items.keys()) this.end(id)
  }

  private makeItem(id: string): { item: HTMLLIElement; line: HTMLDivElement } {
    const item = document.createElement('li')
    item.dataset.part = id
    const line = document.createElement('div')
    line.className = 'part'
    item.append(line)
    this.items.set(id, item)
    return { item, line }
  }

  private makeJump(id: string, label: string): HTMLButtonElement {
    const jump = document.createElement('button')
    jump.className = 'jump'
    const name = document.createElement('span')
    name.textContent = label
    const bars = document.createElement('span')
    bars.className = 'bars'
    jump.append(name, bars)
    jump.addEventListener('click', () => this.options.onJump(id))
    return jump
  }

  private makeFigure(figures: readonly Figure[], index: number): HTMLLIElement {
    const { options } = this
    const { name, steps } = figures[index]
    const { item, line } = this.makeItem(String(index))

    const input = document.createElement('input')
    input.value = name
    input.maxLength = LONGEST_NAME
    input.setAttribute('aria-label', `Name of figure ${index + 1}`)
    input.addEventListener('change', () => options.onRenameFigure(index, input.value))
    input.addEventListener('focus', () => options.onChooseFigure(index))
    const jump = this.makeJump(String(index), '')
    jump.disabled = steps.length === 0
    const copy = makeButton('⧉', '', () => options.onCopyFigure(index))
    const up = makeButton('↑', '', () => options.onMoveFigure(index, index - 1), index === 0)
    const down = makeButton('↓', '', () => options.onMoveFigure(index, index + 1), index === figures.length - 1)
    const remove = makeButton('×', '', () => options.onRemoveFigure(index), figures.length === 1)
    this.labelFigure[index] = (newName) => {
      input.value = newName
      setLabel(jump, `Dance from ${newName}`)
      setLabel(copy, `Copy ${newName}`)
      setLabel(up, `Move ${newName} up`)
      setLabel(down, `Move ${newName} down`)
      setLabel(remove, `Remove ${newName}`)
    }
    this.labelFigure[index](name)
    line.append(input, jump, copy, up, down, remove)
    this.acceptDrops(line, { figure: index, step: steps.length })

    const list = document.createElement('ul')
    list.append(...this.makeSteps(figures, index))
    if (steps.length === 0) {
      const empty = document.createElement('li')
      empty.className = 'empty'
      empty.textContent = 'No moves yet'
      empty.addEventListener('click', () => options.onChooseFigure(index))
      list.append(empty)
    }
    item.append(list)
    return item
  }

  private makeSteps(figures: readonly Figure[], figure: number): HTMLLIElement[] {
    return figures[figure].steps.map((moves, step) => this.makeStep(figures, { figure, step }, moves))
  }

  private makeStep(figures: readonly Figure[], place: Place, moves: Step): HTMLLIElement {
    const { options } = this
    const name = moves.join(' + ')
    const { item, line } = this.makeItem(idOf(place))

    const isTogether = moves.length > 1
    const jump = this.makeJump(idOf(place), isTogether ? 'At the same time' : name)
    if (!isTogether) this.explain(jump, moves[0])
    const [above, below] = [placeAbove(figures, place), placeBelow(figures, place)]
    line.append(
      jump,
      makeButton('+', `Add a move at the same time as ${name}`, () => options.onAddTo(place)),
      makeButton('↑', `Move ${name} up`, () => options.onMove(place, above!), !above),
      makeButton('↓', `Move ${name} down`, () => options.onMove(place, below!), !below),
    )
    if (!isTogether) line.append(makeButton('×', `Remove ${name}`, () => options.onRemove(place, 0)))
    else item.append(this.makeTogether(place, moves))

    item.draggable = true
    item.addEventListener('dragstart', (event) => {
      this.dragged = place
      // Firefox only drags something with data
      event.dataTransfer?.setData('text/plain', name)
    })
    item.addEventListener('dragend', () => { this.dragged = undefined })
    this.acceptDrops(item, place)
    return item
  }

  private makeTogether(place: Place, moves: Step): HTMLUListElement {
    const list = document.createElement('ul')
    list.className = 'together'
    list.append(...moves.map((move, i) => {
      const item = document.createElement('li')
      const text = document.createElement('span')
      text.textContent = move
      this.explain(text, move)
      item.append(text, makeButton('×', `Remove ${move} from ${moves.join(' + ')}`, () => this.options.onRemove(place, i)))
      return item
    }))
    return list
  }

  /** Say why a move is gray, if it is */
  private explain(element: HTMLElement, move: string): void {
    const problem = this.options.findProblem(move)
    if (!problem) return
    element.classList.add('unsupported')
    const note = document.createElement('small')
    note.textContent = problem;
    (element.querySelector('span') ?? element).append(note)
  }

  private acceptDrops(element: HTMLElement, to: Place): void {
    element.addEventListener('dragover', (event) => {
      if (!this.dragged) return
      event.preventDefault()
      element.classList.add('drop-here')
    })
    element.addEventListener('dragleave', () => element.classList.remove('drop-here'))
    element.addEventListener('drop', (event) => {
      if (!this.dragged) return
      event.preventDefault()
      event.stopPropagation()
      element.classList.remove('drop-here')
      if (this.dragged.figure !== to.figure || this.dragged.step !== to.step) this.options.onMove(this.dragged, to)
    })
  }
}
