import { Formations } from '../enums'
import type { Formation } from '../types'

/** What you can make */
export const MadeKinds = { MOVE: 'MOVE', DANCE: 'DANCE' } as const
export type MadeKind = keyof typeof MadeKinds

/** The names of the moves danced at the same time. Usually that's only one. */
export type Step = readonly string[]

export interface Figure {
  /** Empty for the only one in a move */
  readonly name: string
  readonly steps: readonly Step[]
}

/** A dance somebody made, or a move, which has all of its steps in one figure */
export interface Made {
  readonly name: string
  /** What it was made in. It may work in others too. */
  readonly formation: Formation
  readonly figures: readonly Figure[]
}

export const LONGEST_NAME = 60

export const tidyName = (name: string): string => name.replace(/\s+/g, ' ').trim().slice(0, LONGEST_NAME)

export const countSteps = ({ figures }: Made): number => figures.reduce((total, { steps }) => total + steps.length, 0)

/** The moves it's made of */
export const namesIn = ({ figures }: Made): Set<string> => new Set(figures.flatMap(({ steps }) => steps.flat()))

export const renameMoveIn = (made: Made, from: string, to: string): Made => ({
  ...made,
  figures: made.figures.map((figure) => ({
    ...figure,
    steps: figure.steps.map((step) => step.map((name) => (name === from ? to : name))),
  })),
})

/** The moves somebody made that are in this one, and in those, with each one after the ones it's made of */
export function findMadeWithin(made: Made, moves: ReadonlyMap<string, Made>): Made[] {
  const found = new Set<Made>()
  const seen = new Set<string>()
  const visit = (outer: Made) => {
    for (const name of namesIn(outer)) {
      const inner = moves.get(name)
      if (!inner || seen.has(name)) continue
      seen.add(name)
      visit(inner)
      found.add(inner)
    }
  }
  visit(made)
  return [...found]
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

const isStep = (value: unknown): value is Step =>
  Array.isArray(value) && value.length > 0 && value.every((name) => typeof name === 'string')

/** Check something from a link or an older version of the website. Undefined if it isn't what it should be. */
export function readMade(value: unknown): Made | undefined {
  if (!isRecord(value) || typeof value.name !== 'string' || !Array.isArray(value.figures)) return undefined
  const name = tidyName(value.name)
  const formation = Object.values(Formations).find((known) => known === value.formation)
  if (!name || !formation || value.figures.length === 0) return undefined
  const figures: Figure[] = []
  for (const figure of value.figures as unknown[]) {
    if (!isRecord(figure) || typeof figure.name !== 'string') return undefined
    if (!Array.isArray(figure.steps) || !figure.steps.every(isStep)) return undefined
    figures.push({ name: tidyName(figure.name), steps: figure.steps })
  }
  return { name, formation, figures }
}
