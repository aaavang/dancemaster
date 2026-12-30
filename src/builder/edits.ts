import type { Figure, Step } from './made'

/** Every change you can make to a list of figures. Each gives you a new one, so the one before can be undone to. */

/** A step, by its figure and its place in there */
export interface Place {
  figure: number
  step: number
}

type Figures = readonly Figure[]

const changeSteps = (figures: Figures, index: number, change: (steps: Step[]) => Step[]): Figure[] =>
  figures.map((figure, i) => (i === index ? { ...figure, steps: change([...figure.steps]) } : figure))

const insertAt = <T>(list: readonly T[], index: number, item: T): T[] => [...list.slice(0, index), item, ...list.slice(index)]

export const addStep = (figures: Figures, figure: number, move: string): Figure[] =>
  changeSteps(figures, figure, (steps) => [...steps, [move]])

/** Dance another move at the same time */
export const addToStep = (figures: Figures, { figure, step }: Place, move: string): Figure[] =>
  changeSteps(figures, figure, (steps) => steps.map((moves, i) => (i === step ? [...moves, move] : moves)))

/** Take one move out, and its step too if it was the only one */
export const removeMove = (figures: Figures, { figure, step }: Place, move: number): Figure[] =>
  changeSteps(figures, figure, (steps) => steps.flatMap((moves, i) => {
    if (i !== step) return [moves]
    const left = moves.filter((_, j) => j !== move)
    return left.length > 0 ? [left] : []
  }))

/** Put a step before the one that's at a place now, or after the last one */
export function moveStep(figures: Figures, from: Place, to: Place): { figures: Figure[]; place: Place } {
  const moved = figures[from.figure].steps[from.step]
  const isFurtherOn = from.figure === to.figure && from.step < to.step
  const place = { ...to, step: isFurtherOn ? to.step - 1 : to.step }
  const without = changeSteps(figures, from.figure, (steps) => steps.filter((_, i) => i !== from.step))
  return { figures: changeSteps(without, place.figure, (steps) => insertAt(steps, place.step, moved)), place }
}

/** Where a step goes when it moves up by one, into the figure before if it's the first. Undefined if it can't. */
export function placeAbove(figures: Figures, { figure, step }: Place): Place | undefined {
  if (step > 0) return { figure, step: step - 1 }
  return figure > 0 ? { figure: figure - 1, step: figures[figure - 1].steps.length } : undefined
}

export function placeBelow(figures: Figures, { figure, step }: Place): Place | undefined {
  if (step < figures[figure].steps.length - 1) return { figure, step: step + 2 }
  return figure < figures.length - 1 ? { figure: figure + 1, step: 0 } : undefined
}

export const addFigure = (figures: Figures, name: string): Figure[] => [...figures, { name, steps: [] }]

export const copyFigure = (figures: Figures, index: number): Figure[] => insertAt(figures, index + 1, figures[index])

export const removeFigure = (figures: Figures, index: number): Figure[] => figures.filter((_, i) => i !== index)

export const renameFigure = (figures: Figures, index: number, name: string): Figure[] =>
  figures.map((figure, i) => (i === index ? { ...figure, name } : figure))

export const moveFigure = (figures: Figures, from: number, to: number): Figure[] =>
  insertAt(removeFigure(figures, from), to, figures[from])
