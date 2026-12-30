import { Formations, MoveTraits, StepDirections, Turns } from '../../enums'
import { step, travel, wait } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { circleInRing, floorPoint, placeOf, joinRing, coupleAt } from '../core/floor'
import { inParts } from '../core/parts'
import { twoThreesSteps } from '../steps/shared'
import type { Ring } from '../core/floor'

// In full-size pixels: how far from the line down the middle the second couple go up it, and the first step back
const BESIDE_PARTNER = 43
const MAKE_ROOM_DISTANCE = 25
const RING_RADIUS = 56

/**
 * The second couple sidestep up the centre between the first and back. They take the first follow into a ring, go
 * around to the right and pass her out under their arch to her place. They do the same to the left with the first lead.
 */
export const upTheCentreAndRings = (): Promise<void> =>
  inParts('Up the Centre and Rings', async (part) => {
    const [first, second] = [coupleAt(1), coupleAt(2)]
    const at = floorPoint
    const firstRing: Ring = { middle: at(0, -10), radius: RING_RADIUS }
    const secondRing: Ring = { middle: at(0, 10), radius: RING_RADIUS }
    const threes = twoThreesSteps(StepDirections.RIGHT)
    const sidestepTo = (x: number, y: number) => travel([at(x, y)], { beats: 4, keepFacing: true })

    // Up the centre and back, and into the ring on the second three
    await part('secondCoupleUpTheCentre', () => performParts([
      [second.lead, [
        sidestepTo(-85, BESIDE_PARTNER), ...threes, sidestepTo(60, BESIDE_PARTNER),
        ...threes.slice(0, 2), joinRing(firstRing, 15, { beats: 2 }),
      ]],
      [second.follow, [
        sidestepTo(-85, -BESIDE_PARTNER), ...threes, sidestepTo(60, -BESIDE_PARTNER),
        ...threes.slice(0, 2), joinRing(firstRing, 255, { beats: 2 }),
      ]],
      [first.lead, [
        step(StepDirections.BACK, MAKE_ROOM_DISTANCE, { beats: 1 }),
        wait(9),
        step(StepDirections.FORWARD, MAKE_ROOM_DISTANCE, { beats: 1 }),
      ]],
      [first.follow, [
        step(StepDirections.BACK, MAKE_ROOM_DISTANCE, { beats: 1 }),
        wait(13),
        joinRing(firstRing, 135, { beats: 2 }),
      ]],
    ]))

    // To the right, which is anticlockwise, until the second couple's arch is on her side
    const toTheRight = circleInRing(firstRing, Turns.LEFT, 180, 4)
    await part('ringWithFirstFollow', () => performParts([
      [second.lead, [
        toTheRight,
        travel([at(55, -90)], { beats: 1.5, keepFacing: true }),
        wait(0.5),
        joinRing(secondRing, 285, { beats: 2 }),
      ]],
      [second.follow, [
        toTheRight,
        travel([at(-66, 30)], { beats: 1, keepFacing: true }),
        wait(1),
        joinRing(secondRing, 165, { beats: 2 }),
      ]],
      [first.follow, [
        toTheRight,
        wait(0.5),
        travel([placeOf(first.follow)], { beats: 2.5, endFacing: placeOf(first.follow).rotation }),
      ]],
      [first.lead, [wait(6), joinRing(secondRing, 45, { beats: 2 })]],
    ]))

    const toTheLeft = circleInRing(secondRing, Turns.RIGHT, 180, 4)
    await part('ringWithFirstLead', () => performParts([
      [second.lead, [
        toTheLeft,
        travel([at(-66, -30)], { beats: 1, keepFacing: true }),
        wait(1),
        travel([at(15, -45)], { beats: 2, keepFacing: true }),
      ]],
      [second.follow, [toTheLeft, travel([at(55, 90)], { beats: 1.5, keepFacing: true })]],
      [first.lead, [
        toTheLeft,
        wait(0.5),
        travel([placeOf(first.lead)], { beats: 2.5, endFacing: placeOf(first.lead).rotation }),
      ]],
    ]))
  })

declareTraits([upTheCentreAndRings], MoveTraits.SPINS, MoveTraits.LEAVES_SPOT)
declareFormation([upTheCentreAndRings], Formations.TWO_COUPLE_LINES)
