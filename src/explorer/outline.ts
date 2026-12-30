import { BEATS } from '../enums'
import { getBeatsCounted, watchParts } from '../moves'
import { skipAhead } from '../playback'
import type { DanceMaster } from '../danceMaster'
import type { Dance } from '../dances/dance'
import type { DancePart } from '../moves'
import type { Formation } from '../types'

export interface DanceToExplore {
  name: string
  formation: Formation
  executor: Dance
}

/** A figure, a move in it, or a part of that */
export interface OutlinePart {
  id: string
  name: string
  /** In the music, so quick adjustments that aren't counted don't take any */
  startBeat: number
  beats: number
  /** Whether its parts are all danced at the same time */
  isAllAtOnce: boolean
  parts: OutlinePart[]
}

// Adding up parts of beats leaves tiny differences
const tidy = (beats: number): number => Math.round(beats * 1000) / 1000

/** Dance all of it out of sight, to find out what it's made of and when everything starts. Leaves dancers at the end. */
export async function outlineDance(danceMaster: DanceMaster, { formation, executor }: DanceToExplore): Promise<OutlinePart[]> {
  danceMaster.restart(formation)
  const outline: OutlinePart[] = []
  const known = new Map<string, OutlinePart>()
  const clocks = new Map<string, () => number>()
  const beatsBefore = getBeatsCounted()
  const music = () => getBeatsCounted() - beatsBefore
  let time = 0

  /** What beat it is, for a part. The beats of moves at the same time are only counted once, so those go by the time. */
  const clockFor = ({ within, isWithOthers }: DancePart): (() => number) => {
    if (!isWithOthers) return (within && clocks.get(within.id)) ?? music
    const [startBeat, startTime] = [known.get(within!.id)!.startBeat, time]
    return () => startBeat + time - startTime
  }

  const stopWatching = watchParts({
    onStart: (started) => {
      const { id, name, within, isWithOthers } = started
      const clock = clockFor(started)
      clocks.set(id, clock)
      const part: OutlinePart = { id, name, startBeat: tidy(clock()), beats: 0, isAllAtOnce: false, parts: [] }
      known.set(id, part)
      const parent = within && known.get(within.id)
      if (parent) parent.isAllAtOnce = isWithOthers;
      (parent?.parts ?? outline).push(part)
    },
    onEnd: ({ id }) => {
      const part = known.get(id)!
      part.beats = tidy(clocks.get(id)!() - part.startBeat)
    },
  })
  try {
    await skipAhead(() => executor.do(), { onSkip: (ms) => { time += ms / BEATS } })
  } finally {
    stopWatching()
  }
  return outline
}

/**
 * Dance from the start of a part. Dancers have to be where everything before it leaves them, so that is all danced too,
 * out of sight. Gives you the rest of the dance to wait for, once it's there.
 */
export async function danceFrom(
  danceMaster: DanceMaster,
  { formation, executor }: DanceToExplore,
  id?: string,
): Promise<{ dancing: Promise<void> }> {
  danceMaster.restart(formation)
  if (id === undefined) return { dancing: executor.do() }

  let isThere = false
  const stopWatching = watchParts({ onStart: (part) => { isThere ||= part.id === id } })
  try {
    let dancing = Promise.resolve()
    await skipAhead(() => (dancing = executor.do()), { isThere: () => isThere })
    return { dancing }
  } finally {
    stopWatching()
  }
}
