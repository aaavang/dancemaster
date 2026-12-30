import { categoryLabels, moveCategories } from '../moveCatalog'
import { canBeDancedIn } from '../moves'
import { describeFormations } from '../describeFormations'
import { everyonesMoves } from './moveBook'
import type { Formation } from '../types'
import type { MoveBook } from './moveBook'

interface Row {
  row: HTMLElement
  button: HTMLButtonElement
}

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!

/** Every move you can use, on the left. The ones you made come first. */
export class MoveLibrary {
  private readonly list = find<HTMLElement>('#move-list')
  private readonly search = find<HTMLInputElement>('#explorer-search')
  private readonly own = document.createElement('section')
  private readonly rows = new Map<string, Row>()
  private ownNames: string[] = []

  constructor(private readonly onChoose: (name: string) => void) {
    this.list.append(this.own)
    for (const [category, entries] of Object.entries(moveCategories)) {
      const section = document.createElement('section')
      section.append(this.makeHeading(categoryLabels[category]))
      for (const { name } of entries) if (everyonesMoves.has(name)) section.append(this.makeRow(name))
      this.list.append(section)
    }
    this.search.addEventListener('input', () => this.filter())
    this.search.addEventListener('keydown', ({ key }) => {
      if (key !== 'Enter' || !this.search.value.trim()) return
      const first = [...this.list.querySelectorAll<HTMLButtonElement>('section:not([hidden]) button')]
        .find((button) => !button.disabled && !button.hidden && !button.parentElement!.hidden)
      first?.click()
      this.search.select()
    })
  }

  /** `reasons` say why some moves can't be used, besides needing another formation */
  update(book: MoveBook, formation: Formation, reasons: ReadonlyMap<string, string>): void {
    for (const name of this.ownNames) this.rows.delete(name)
    this.ownNames = [...book.made.keys()]
    this.own.replaceChildren(this.makeHeading('Your moves'), ...this.ownNames.map((name) => this.makeOwnRow(name)))

    for (const [name, { button }] of this.rows) {
      const move = book.find(name)
      const isSupported = move !== undefined && canBeDancedIn(move, formation)
      const whyNot = move ? describeFormations(move) : "Made of moves that aren't there any more"
      button.title = reasons.get(name) ?? (isSupported ? '' : whyNot)
      button.disabled = button.title !== ''
    }
    this.filter()
  }

  private filter(): void {
    const query = this.search.value.toLowerCase().trim()
    for (const [name, { row }] of this.rows) row.hidden = !name.toLowerCase().includes(query)
    for (const section of this.list.querySelectorAll('section')) {
      section.hidden = !section.querySelector(':scope > :not(h2):not([hidden])')
    }
  }

  private makeHeading(text: string): HTMLElement {
    const heading = document.createElement('h2')
    heading.textContent = text
    return heading
  }

  private makeRow(name: string): HTMLButtonElement {
    const button = document.createElement('button')
    button.textContent = name
    button.addEventListener('click', () => this.onChoose(name))
    this.rows.set(name, { row: button, button })
    return button
  }

  private makeOwnRow(name: string): HTMLElement {
    const row = document.createElement('div')
    row.className = 'own-move'
    const button = this.makeRow(name)
    const edit = document.createElement('a')
    edit.href = `/move-builder.html?move=${encodeURIComponent(name)}`
    edit.textContent = 'Edit'
    edit.setAttribute('aria-label', `Edit ${name}`)
    row.append(button, edit)
    this.rows.set(name, { row, button })
    return row
  }
}
