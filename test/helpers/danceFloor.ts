import { vi } from 'vitest'
import type { Formation, MoveFunction } from '../../src/types'

const FRAME_MS = 25
let frames: FrameRequestCallback[] = []
let now = 1000

// anime.js looks these up when it loads, so set them up before importing any app code.
// Driving frames by hand lets a whole dance run in about a second.
vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback))
vi.stubGlobal('cancelAnimationFrame', () => {})
vi.stubGlobal('Audio', class {
  currentTime = 0
  preload = ''
  play = () => Promise.resolve()
})
document.body.innerHTML = '<div id="header"></div><div id="dance-floor"></div>'

const { DanceMaster } = await import('../../src/danceMaster')
const { Dancer } = await import('../../src/dancer')
const { danceMonitor } = await import('../../src/danceMonitor')
const { headerManager } = await import('../../src/header')
const { positionManager, registerDanceMaster } = await import('../../src/moves')

// jsdom doesn't turn transforms into a matrix the way browsers do
Dancer.prototype.getTranslation = function () {
  const read = (axis: string) => {
    const match = this.elem.style.transform.match(new RegExp(`translate${axis}\\(([^)]+)px\\)`))
    return match ? parseFloat(match[1]) : 0
  }
  return { x: read('X'), y: read('Y') }
}

export function setUpDance(formation: Formation) {
  const danceFloor = document.getElementById('dance-floor') as HTMLDivElement
  danceFloor.innerHTML = ''
  positionManager.recalculate(1024, 768)
  const danceMaster = new DanceMaster({ formation, danceFloor, headerManager })
  registerDanceMaster(danceMaster)
  return danceMaster
}

/** Run animation frames until the promise settles */
export async function play<T>(dancing: Promise<T>, onFrame?: () => void, frameMs = FRAME_MS): Promise<T> {
  let settled = false
  let idleFrames = 0
  const watch = dancing.finally(() => { settled = true })
  watch.catch(() => {})
  while (!settled) {
    now += frameMs
    const due = frames
    frames = []
    due.forEach((callback) => callback(now))
    await new Promise((resolve) => setImmediate(resolve))
    onFrame?.()
    idleFrames = due.length ? 0 : idleFrames + 1
    if (idleFrames > 50) throw new Error('the dance stalled')
  }
  return watch
}

/** Dance some moves and return every warning they caused */
export async function collectWarnings(
  danceMaster: InstanceType<typeof DanceMaster>,
  moves: MoveFunction[],
  frameMs = FRAME_MS,
  onFrame?: () => void,
): Promise<{ kind: string; message: string }[]> {
  const warnings: { kind: string; message: string }[] = []
  const stop = danceMonitor.onWarning(({ kind, message }) => warnings.push({ kind, message }))
  try {
    for (const move of moves) await play(danceMaster.performMove(move), onFrame, frameMs)
  } finally {
    stop()
  }
  return warnings
}

/** Net rotation of each dancer during a move, as seen on screen. Positive is clockwise. */
export async function measureRotation(
  danceMaster: InstanceType<typeof DanceMaster>,
  move: MoveFunction,
): Promise<Record<string, number>> {
  const dancers = Object.values(danceMaster.state.dancers)
  const previous = dancers.map((d) => d.arrowAngle)
  const net = dancers.map(() => 0)
  const sample = () => dancers.forEach((dancer, i) => {
    const change = dancer.arrowAngle - previous[i]
    // Tidying an angle back into 0-360 jumps by whole turns without visibly moving
    net[i] += change - 360 * Math.round(change / 360)
    previous[i] = dancer.arrowAngle
  })
  await play(danceMaster.performMove(move), sample)
  return Object.fromEntries(dancers.map((d, i) => [d.role, Math.round(net[i])]))
}
