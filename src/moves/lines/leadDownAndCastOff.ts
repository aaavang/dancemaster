import { Formations, MoveTraits, StepDirections, Turns } from '../../enums'
import { step, travel, turn, wait } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { floorPoint, placeOf, coupleAt } from '../core/floor'
import type { Action } from '../core/actions'
import type { Dancer } from '../../types'

// In full-size pixels: how far from the line down the middle the first couple walk, and the second step back for them
const BESIDE_PARTNER = 45
const MAKE_ROOM_DISTANCE = 22

/**
 * The first couple lead down the centre between the second, turn towards each other and lead back up. They cast off
 * around the outside to below the second couple, who move up into their places.
 */
export const leadDownAndCastOff = (): Promise<void> => {
  const [first, second] = [coupleAt(1), coupleAt(2)]
  // Leads are below the line down the middle, as seen on screen, and follows above it
  const goDown = (dancer: Dancer, side: 1 | -1, end: Dancer): [Dancer, Action[]] => {
    const at = (x: number, y: number) => floorPoint(x, side * y)
    return [dancer, [
      travel([at(-15, BESIDE_PARTNER), at(190, BESIDE_PARTNER)], { beats: 5 }),
      // Towards each other
      turn(side === 1 ? Turns.LEFT : Turns.RIGHT, 180, { beats: 2 }),
      travel([at(-95, BESIDE_PARTNER + 5)], { beats: 4.5 }),
      travel([at(-160, 120), at(-95, 205), at(20, 208), placeOf(end)], { beats: 4.5, endFacing: placeOf(end).rotation }),
    ]]
  }
  const makeRoom = (dancer: Dancer, end: Dancer): [Dancer, Action[]] => [dancer, [
    step(StepDirections.BACK, MAKE_ROOM_DISTANCE, { beats: 1 }),
    wait(12.5),
    travel([placeOf(end)], { beats: 2.5, keepFacing: true }),
  ]]
  return performParts([
    goDown(first.lead, 1, second.lead),
    goDown(first.follow, -1, second.follow),
    makeRoom(second.lead, first.lead),
    makeRoom(second.follow, first.follow),
  ], { title: 'Lead Down the Centre and Cast Off' })
}

// Casting off goes on turning the way they turned to come back
declareTraits([leadDownAndCastOff], MoveTraits.SPINS)
declareFormation([leadDownAndCastOff], Formations.TWO_COUPLE_LINES)
