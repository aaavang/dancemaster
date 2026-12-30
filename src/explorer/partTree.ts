import { BEATS_PER_BAR } from '../enums'
import type { OutlinePart } from './outline'

/** The first and last bar something is danced in, counted from 1. Nothing if it doesn't take any music. */
export function describeBars({ startBeat, beats }: OutlinePart): string {
  if (beats === 0) return ''
  const first = Math.floor(startBeat / BEATS_PER_BAR) + 1
  const last = Math.ceil((startBeat + beats) / BEATS_PER_BAR)
  return last > first ? `${first}–${last}` : String(first)
}

interface Row {
  item: HTMLLIElement
  /** Shows and hides its parts, if it has any */
  open?: (isOpen: boolean) => void
}

/** Everything in a dance, with figures you can open to see their moves, and moves to see what those are made of */
export class PartTree {
  private rows = new Map<string, Row>()
  private latest: HTMLElement | null = null

  constructor(private readonly container: HTMLElement, private readonly onChoose: (id: string) => void) {}

  show(outline: OutlinePart[]): void {
    this.rows.clear()
    this.latest = null
    this.container.replaceChildren(this.makeList(outline))
    this.container.scrollTop = 0
    this.openFigures()
  }

  has(id: string): boolean {
    return this.rows.has(id)
  }

  openAll(): void {
    for (const { open } of this.rows.values()) open?.(true)
  }

  /** Only down to the moves in the dance, without what they're made of */
  openFigures(): void {
    for (const [id, { open }] of this.rows) open?.(!id.includes('.'))
  }

  /** Open whatever it's in */
  reveal(id: string): void {
    const ids = id.split('.')
    for (let depth = 1; depth < ids.length; depth++) this.rows.get(ids.slice(0, depth).join('.'))?.open?.(true)
  }

  start(id: string): void {
    const item = this.rows.get(id)?.item
    if (!item) return
    item.classList.add('danced')
    this.follow(item)
  }

  end(id: string): void {
    this.rows.get(id)?.item.classList.remove('danced')
  }

  endAll(): void {
    this.latest = null
    for (const { item } of this.rows.values()) item.classList.remove('danced')
  }

  /** Keep what's being danced in sight, unless you've scrolled away from it to look at something else */
  private follow(item: HTMLElement): void {
    if (item.offsetParent === null) return
    const line = item.querySelector<HTMLElement>('.part')!
    const floor = this.container.getBoundingClientRect()
    const before = this.latest?.getBoundingClientRect()
    this.latest = line
    // One that has been folded away since has no height
    if (before && before.height > 0 && (before.bottom < floor.top || before.top > floor.bottom)) return
    line.scrollIntoView({ block: 'nearest' })
  }

  private makeList(parts: OutlinePart[]): HTMLUListElement {
    const list = document.createElement('ul')
    list.append(...parts.map((part) => this.makeRow(part)))
    return list
  }

  private makeRow(part: OutlinePart): HTMLLIElement {
    const item = document.createElement('li')
    item.dataset.part = part.id
    const line = document.createElement('div')
    line.className = 'part'

    const jump = document.createElement('button')
    jump.className = 'jump'
    const name = document.createElement('span')
    name.textContent = part.name
    const bars = document.createElement('span')
    bars.className = 'bars'
    bars.textContent = describeBars(part)
    jump.append(name, bars)
    jump.addEventListener('click', () => this.onChoose(part.id))
    line.append(jump)
    item.append(line)

    const row: Row = { item }
    this.rows.set(part.id, row)
    if (part.parts.length === 0) return item

    if (part.isAllAtOnce) {
      const note = document.createElement('small')
      note.textContent = 'at the same time'
      name.append(' ', note)
    }
    const toggle = document.createElement('button')
    toggle.className = 'toggle'
    toggle.setAttribute('aria-label', `Parts of ${part.name}`)
    line.prepend(toggle)
    const list = this.makeList(part.parts)
    item.append(list)
    row.open = (isOpen) => {
      list.hidden = !isOpen
      toggle.setAttribute('aria-expanded', String(isOpen))
    }
    toggle.addEventListener('click', () => row.open!(list.hidden))
    return item
  }
}
