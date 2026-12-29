import { EndFacing, Formations, MoveTraits, Pivots, Turns } from '../../enums'
import { orbit } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import type { LeftOrRight } from '../../types'

const DEGREES = 240
const NUM_BEATS = 16

/** Everyone in one ring, holding hands, goes most of the way around in 8 bars */
const ringAround = (turn: LeftOrRight, title: string): Promise<void> =>
  perform([orbit(Pivots.SET_CENTER, turn, DEGREES, { beats: NUM_BEATS, endFacing: EndFacing.CENTER })], { title })

export const longRingClockwise = () => ringAround(Turns.RIGHT, 'Ring Clockwise')
export const longRingAnticlockwise = () => ringAround(Turns.LEFT, 'Ring Anticlockwise')

declareTraits([longRingClockwise, longRingAnticlockwise], MoveTraits.LEAVES_SPOT)
declareFormation([longRingClockwise, longRingAnticlockwise], Formations.SIX_COUPLE_RING)
