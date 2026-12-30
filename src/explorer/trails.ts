import { poseOf, positionManager } from '../moves'
import type { DanceMaster } from '../danceMaster'
import type { Position } from '../types'

const SVG = 'http://www.w3.org/2000/svg'
const DANCER_SIZE = 100
const MIN_DISTANCE = 1

/** Draws a line along the floor behind each dancer. Click a dancer to only see theirs, and again to see everyone's. */
export class Trails {
  private lines = new Map<Position, { line: SVGPolylineElement; x: number; y: number }>()
  /** Whose place was clicked. Whoever starts there next time is followed too. */
  private chosen: Position | null = null

  constructor(private readonly svg: SVGSVGElement, private readonly danceMaster: DanceMaster) {
    const follow = () => {
      this.update()
      requestAnimationFrame(follow)
    }
    requestAnimationFrame(follow)

    // Dancers move, so by the time the button is let go the pointer may not be over them any more
    danceMaster.danceFloor.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      const clicked = Object.values(danceMaster.state.dancers).find(({ elem }) => elem.contains(event.target as Node))
      if (clicked) this.choose(clicked.role === this.followed ? null : clicked.role)
    })
    svg.addEventListener('pointerdown', () => this.choose(null))
  }

  clear(): void {
    this.svg.replaceChildren()
    this.lines.clear()
    this.showChosen()
  }

  /** The only dancer to show, unless their place isn't in this formation */
  private get followed(): Position | null {
    return this.chosen && this.danceMaster.state.dancers[this.chosen] ? this.chosen : null
  }

  private choose(position: Position | null): void {
    this.chosen = position
    this.showChosen()
  }

  private showChosen(): void {
    for (const [role, { line }] of this.lines) this.showLine(line, role)
    const { followed } = this
    for (const { elem, role } of this.danceMaster.pool) elem.classList.toggle('followed', role === followed)
  }

  /** Everyone's path is still drawn, so it's all there when you choose someone else */
  private showLine(line: SVGPolylineElement, role: Position): void {
    line.style.display = this.followed === null || this.followed === role ? '' : 'none'
  }

  private update(): void {
    const toMiddle = (DANCER_SIZE / 2) * positionManager.scaleFactor
    for (const dancer of Object.values(this.danceMaster.state.dancers)) {
      const pose = poseOf(dancer)
      const [x, y] = [pose.x + toMiddle, pose.y + toMiddle]
      let trail = this.lines.get(dancer.role)
      if (trail && Math.hypot(x - trail.x, y - trail.y) < MIN_DISTANCE) continue
      if (!trail) {
        const line = document.createElementNS(SVG, 'polyline')
        line.style.stroke = dancer.color
        this.showLine(line, dancer.role)
        this.svg.append(line)
        trail = { line, x, y }
        this.lines.set(dancer.role, trail)
      }
      trail.x = x
      trail.y = y
      trail.line.setAttribute('points', `${trail.line.getAttribute('points') ?? ''} ${x.toFixed(1)},${y.toFixed(1)}`)
    }
  }
}
