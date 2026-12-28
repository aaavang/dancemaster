import { poseOf, positionManager } from '../moves'
import type { DanceMasterInstance } from '../types'

const SVG = 'http://www.w3.org/2000/svg'
const DANCER_SIZE = 100
const MIN_DISTANCE = 1

/** Draws a line along the floor behind each dancer */
export class Trails {
  private lines = new Map<string, { line: SVGPolylineElement; x: number; y: number }>()

  constructor(private readonly svg: SVGSVGElement, private readonly danceMaster: DanceMasterInstance) {
    const follow = () => {
      this.update()
      requestAnimationFrame(follow)
    }
    requestAnimationFrame(follow)
  }

  clear(): void {
    this.svg.replaceChildren()
    this.lines.clear()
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
