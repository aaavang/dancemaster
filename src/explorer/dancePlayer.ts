import { watchParts } from '../moves'
import { isSkipping } from '../playback'
import { danceFrom } from './outline'
import { Playing } from './playControls'
import type { DanceMaster } from '../danceMaster'
import type { DanceToExplore } from './outline'
import type { PlayControls } from './playControls'
import type { Trails } from './trails'

interface PlayerOptions {
  danceMaster: DanceMaster
  controls: PlayControls
  trails: Trails
  clearWarnings: () => void
  /** Shows which parts are being danced */
  list: { start: (id: string) => void; end: (id: string) => void; endAll: () => void }
  onError: (error: unknown) => void
}

// Figures are '0' and the moves in them are '0.0'
const isMoveOfTheDance = (id: string) => id.split('.').length === 2

/** Dances a dance from any part on, and shows where it is in a list */
export class DancePlayer {
  /** The move of the dance that's being danced, or the last one */
  currentMove: string | undefined
  // Goes up every time something starts, so anything left over from before knows to give up
  private currentRun = 0
  /** Parts that are being danced. While skipping, only the ones that haven't ended when it gets there matter. */
  private readonly danced = new Set<string>()

  constructor(private readonly options: PlayerOptions) {
    const { list, trails } = options
    watchParts({
      onStart: ({ id }) => {
        this.danced.add(id)
        if (isMoveOfTheDance(id)) this.currentMove = id
        if (isSkipping()) return
        // The paths of a whole dance would cover the floor
        if (isMoveOfTheDance(id)) trails.clear()
        list.start(id)
      },
      onEnd: ({ id }) => {
        this.danced.delete(id)
        if (!isSkipping()) list.end(id)
      },
    })
  }

  /** Call this before starting anything. Tells you later on whether that's still what's going on. */
  begin(): () => boolean {
    const run = ++this.currentRun
    return () => run === this.currentRun
  }

  /** Dance from a part of the dance on, or all of it */
  async playFrom(dance: DanceToExplore, id?: string): Promise<void> {
    const { danceMaster, controls, trails, clearWarnings, list, onError } = this.options
    const isCurrent = this.begin()
    list.endAll()
    this.danced.clear()
    this.currentMove = undefined
    controls.state = Playing.YES
    try {
      const { dancing } = await danceFrom(danceMaster, dance, id)
      // Those before it were danced out of sight
      if (id !== undefined) {
        clearWarnings()
        this.danced.forEach((part) => list.start(part))
      }
      trails.clear()
      await dancing
      if (isCurrent()) controls.state = Playing.FINISHED
    } catch (e) {
      if (isCurrent()) onError(e)
    }
  }
}
