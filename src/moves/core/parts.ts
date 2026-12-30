import { headerManager } from '../../header'
import type { MoveFunction } from '../../types'

/** Something that is danced as a part of a dance, a figure or another move */
export interface DancePart {
  /** Where it is, counting from 0: '2.0.1' is the second part of the first part of the third part of the dance */
  id: string
  name: string
  /** What it's a part of, unless that's the whole dance */
  within: DancePart | null
  /** Others are danced at the same time, instead of before and after it */
  isWithOthers: boolean
}

/** Dance a part: a move under its own name, or anything else under the name you give it */
export interface StartPart {
  (move: MoveFunction): Promise<void>
  (name: string, dance: MoveFunction): Promise<void>
}

interface PartListener {
  onStart?: (part: DancePart) => void
  onEnd?: (part: DancePart) => void
}

const listeners = new Set<PartListener>()

/** Hear about every part when it starts and ends. Returns a function that stops it. */
export function watchParts(listener: PartListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Only set while a part is being started. Several can be danced at once, so later on there is no telling which it is.
let starting: DancePart | null = null
let partsOfTheDance = 0

/** Count the parts from the beginning again, for another dance */
export function forgetParts(): void {
  starting = null
  partsOfTheDance = 0
}

/** For dancing the parts of whatever is starting now. Get it before waiting for anything. */
export function partsOfThis({ atTheSameTime = false } = {}): StartPart {
  const within = starting
  let count = 0

  return async (moveOrName: MoveFunction | string, dance?: MoveFunction): Promise<void> => {
    const [name, move] = typeof moveOrName === 'string' ? [moveOrName, dance!] : [moveOrName.name, moveOrName]
    const id = within ? `${within.id}.${count++}` : String(partsOfTheDance++)
    const part: DancePart = { id, name, within, isWithOthers: atTheSameTime }
    for (const listener of listeners) listener.onStart?.(part)

    const before = starting
    let dancing: Promise<unknown>
    starting = part
    try {
      dancing = move()
    } finally {
      starting = before
    }
    await dancing
    for (const listener of listeners) listener.onEnd?.(part)
  }
}

/** Dance a move that is made of others, one after another. It has one title, but the Dance Explorer shows each part. */
export const inParts = (title: string, dance: (part: StartPart) => Promise<void>): Promise<void> =>
  headerManager.keepTitle(title, () => dance(partsOfThis()))
