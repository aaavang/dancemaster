import { MadeKinds, findMadeWithin, namesIn, readMade, renameMoveIn, tidyName, LONGEST_NAME } from './made'
import type { Made, MadeKind } from './made'

const KEYS = { [MadeKinds.MOVE]: 'dancemaster-made-moves', [MadeKinds.DANCE]: 'dancemaster-made-dances' }

/** Something somebody made, with all the moves they made for it */
export interface Bundle {
  kind: MadeKind
  made: Made
  /** Each one after the ones it's made of */
  moves: Made[]
}

/**
 * The moves and dances you made, which stay in this browser. Always looks at what's there now, as you may have both
 * builders open. Moves are known by their names, so no two can have the same one.
 */
export class MadeStore {
  /** `taken` are the names of the moves everybody has */
  constructor(private readonly taken: ReadonlySet<string>) {}

  list(kind: MadeKind): Made[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEYS[kind]) ?? '[]')
      return Array.isArray(saved) ? saved.flatMap((value) => readMade(value) ?? []) : []
    } catch {
      return []
    }
  }

  find(kind: MadeKind, name: string): Made | undefined {
    return this.list(kind).find((made) => made.name === name)
  }

  moves(): Map<string, Made> {
    return new Map(this.list(MadeKinds.MOVE).map((made) => [made.name, made]))
  }

  save(kind: MadeKind, made: Made): void {
    const others = this.list(kind)
    const index = others.findIndex(({ name }) => name === made.name)
    if (index === -1) others.push(made)
    else others[index] = made
    this.write(kind, others)
  }

  remove(kind: MadeKind, name: string): void {
    this.write(kind, this.list(kind).filter((made) => made.name !== name))
  }

  /** Everything that's made with a move keeps it, under its new name */
  rename(kind: MadeKind, from: string, to: string): void {
    this.write(kind, this.list(kind).map((made) => (made.name === from ? { ...made, name: to } : made)))
    if (kind !== MadeKinds.MOVE) return
    for (const each of Object.values(MadeKinds)) {
      this.write(each, this.list(each).map((made) => renameMoveIn(made, from, to)))
    }
  }

  /** What you made with a move */
  usesOf(name: string): string[] {
    return Object.values(MadeKinds).flatMap((kind) => this.list(kind).filter((made) => namesIn(made).has(name)).map((made) => made.name))
  }

  isFree(kind: MadeKind, name: string): boolean {
    return !(kind === MadeKinds.MOVE && this.taken.has(name)) && !this.find(kind, name)
  }

  /** The same name if nothing has it yet, and otherwise with a number after it */
  freeName(kind: MadeKind, wanted: string): string {
    let name = wanted
    for (let number = 2; !this.isFree(kind, name); number++) {
      name = `${tidyName(wanted.slice(0, LONGEST_NAME - 4))} ${number}`
    }
    return name
  }

  bundle(kind: MadeKind, made: Made): Bundle {
    return { kind, made, moves: findMadeWithin(made, this.moves()) }
  }

  /** Keep something somebody else made. Anything of yours with the same name stays as it is, and theirs gets another. */
  add({ kind, made, moves }: Bundle): Made {
    const renamed = new Map<string, string>()
    const keep = (each: MadeKind, original: Made): Made => {
      // At the same time, as one may be called what another one was
      const figures = original.figures.map((figure) => ({
        ...figure,
        steps: figure.steps.map((step) => step.map((name) => renamed.get(name) ?? name)),
      }))
      const same = this.list(each).find((mine) =>
        mine.name === original.name && JSON.stringify([mine.formation, mine.figures]) === JSON.stringify([original.formation, figures]))
      if (same) return same
      const name = this.freeName(each, original.name)
      if (each === MadeKinds.MOVE) renamed.set(original.name, name)
      const kept = { name, formation: original.formation, figures }
      this.save(each, kept)
      return kept
    }
    for (const move of moves) keep(MadeKinds.MOVE, move)
    return keep(kind, made)
  }

  private write(kind: MadeKind, all: Made[]): void {
    localStorage.setItem(KEYS[kind], JSON.stringify(all))
  }
}
