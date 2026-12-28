import type { Moves } from '../moves'

export class Dance {
  name: string

  constructor(name: string) {
    this.name = name
  }

  async do(): Promise<void> {
    throw new Error('Must be implemented by subclass')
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

  async do(): Promise<void> {
    const named = Object.entries({ ...this.bodies, ...this.figures })
    const steps = this.steps(this)
    for (const step of steps) {
      const [name] = named.find(([, moves]) => moves === step) ?? []
      await step.do(name ? `${this.name} / ${name}` : this.name)
    }
  }
}

export class CeiliDance extends Dance {
  parts: { name: string; moves: Moves }[] = []

  /** Add the next part of the dance */
  withPart(name: string, moves: Moves): this {
    this.parts.push({ name, moves })
    return this
  }

  async do(): Promise<void> {
    for (const { name, moves } of this.parts) await moves.do(`${this.name} / ${name}`)
  }
}
