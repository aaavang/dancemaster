import { EndFacing, Formations, Role, StepDirections } from '../../enums'
import { headerManager } from '../../header'
import { declareFormation } from '../core/defineMove'
import { simultaneously } from '../core/sequence'
import { oppositeTurn } from '../core/turn'
import { switchWithPartner } from '../partner/switchWithPartner'
import { followsTwoThreesToTheRight, leadsTwoThreesToTheRight, twoThreesToTheRight } from '../steps/twoThrees'
import { crossByTheShoulder } from './crossByTheShoulder'
import type { LeftOrRight } from '../../types'

const PASSING_DISTANCE = 45

/** Partners sidestep past each other. Then the follows change places with each other, and then the leads. */
const halfHeyes = async (followsPassBy: LeftOrRight): Promise<void> => {
  const cross = (whosActive: typeof Role.LEAD | typeof Role.FOLLOW, shoulder: LeftOrRight) =>
    crossByTheShoulder(shoulder, {
      title: '',
      whosActive,
      passingDistance: PASSING_DISTANCE,
      endFacing: EndFacing.CENTER,
    })
  await switchWithPartner()
  await twoThreesToTheRight()
  await simultaneously('', () => cross(Role.FOLLOW, followsPassBy), leadsTwoThreesToTheRight)()
  await simultaneously('', () => cross(Role.LEAD, oppositeTurn(followsPassBy)), followsTwoThreesToTheRight)()
}

/** Two couples change places by the shoulder, and change back passing the other one */
export const heyes = (): Promise<void> =>
  headerManager.keepTitle('Sidestep and Heyes', async () => {
    await halfHeyes(StepDirections.LEFT)
    await halfHeyes(StepDirections.RIGHT)
  })

declareFormation([heyes], Formations.TWO_FACING_TWO)
