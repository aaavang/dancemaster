import { partsOfThis } from '../moves'
import type { Moves } from '../moves'

/** Some moves of a dance, under the name of the figure or part they are */
export interface DanceSection {
  name: string
  moves: Moves
}

export class Dance {
  name: string

  constructor(name: string) {
    this.name = name
  }

  /** Everything in the dance, in order */
  sections(): DanceSection[] {
    throw new Error('Must be implemented by subclass')
  }

  async do(): Promise<void> {
    const part = partsOfThis()
    for (const { name, moves } of this.sections()) {
      await part(name, () => moves.do(name ? `${this.name} / ${name}` : this.name))
    }
  }
}

export class FigureDance extends Dance {
  figures: Record<string, Moves> = {}
  bodies: Record<string, Moves> = {}
  steps: (figureDance: FigureDance) => Moves[] = () => {
    console.log('No steps defined')
    return []
  }

  withBody(name: string, body: Moves): this {
    this.bodies[name] = body
    return this
  }

  withFigure(name: string, moveSet: Moves): this {
    this.figures[name] = moveSet
    return this
  }

  withSteps(steps: (figureDance: FigureDance) => Moves[]): this {
    this.steps = steps
    return this
  }

  sections(): DanceSection[] {
    const named = Object.entries({ ...this.bodies, ...this.figures })
    return this.steps(this).map((step) => ({ name: named.find(([, moves]) => moves === step)?.[0] ?? '', moves: step }))
  }
}

export class CeiliDance extends Dance {
  parts: DanceSection[] = []

  /** Add the next part of the dance */
  withPart(name: string, moves: Moves): this {
    this.parts.push({ name, moves })
    return this
  }

  sections(): DanceSection[] {
    return this.parts
  }
}
