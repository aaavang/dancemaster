import { Formations, MoveTraits, Role, Turns } from '../../enums'
import { handAcross, handsAcrossAndBack } from '../circle/handsAcross'
import { declareFormation, declareTraits } from '../core/defineMove'
import { middleOfNeighbours } from './neighbours'

const everyFour = { whosActive: Role.ALL, middleFor: middleOfNeighbours }

/** Every two couples in the lines dance once around with one hand in the middle */
export const rightWheel = (): Promise<void> => handAcross(Turns.RIGHT, { title: 'Right Wheel', ...everyFour })
export const leftWheel = (): Promise<void> => handAcross(Turns.LEFT, { title: 'Left Wheel', ...everyFour })

/** Around with one hand in the middle, and back with the other */
export const rightAndLeftWheels = (): Promise<void> =>
  handsAcrossAndBack({ title: 'Right and Left Wheels', ...everyFour })
export const leftAndRightWheels = (): Promise<void> =>
  handsAcrossAndBack({ title: 'Left and Right Wheels', firstHand: Turns.LEFT, ...everyFour })

const wheels = [rightWheel, leftWheel, rightAndLeftWheels, leftAndRightWheels]
declareTraits(wheels, MoveTraits.SPINS)
declareFormation(wheels, Formations.TWO_COUPLE_LINES, Formations.ALTERNATING_LINES, Formations.SIX_COUPLE_LINES)
