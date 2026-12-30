import { EndFacing, Formations, Role, StepDirections } from '../../enums'
import { declareFormation, defineMove } from '../core/defineMove'
import { inParts } from '../core/parts'
import { simultaneously } from '../core/sequence'
import { oppositeTurn } from '../core/turn'
import { switchWithPartner } from '../partner/switchWithPartner'
import { followsTwoThreesToTheRight, leadsTwoThreesToTheRight, twoThreesToTheRight } from '../steps/twoThrees'
import { crossByTheShoulder } from './crossByTheShoulder'
import type { LeftOrRight } from '../../types'

const PASSING_DISTANCE = 50

/** Partners sidestep past each other. Then the follows change places with each other, and then the leads. */
const halfHeyes = (followsPassBy: LeftOrRight): Promise<void> => inParts('', async (part) => {
  const cross = (whosActive: typeof Role.LEAD | typeof Role.FOLLOW, shoulder: LeftOrRight) =>
    crossByTheShoulder(shoulder, {
      title: '',
      whosActive,
      passingDistance: PASSING_DISTANCE,
      endFacing: EndFacing.CENTER,
    })
  await part(switchWithPartner)
  await part(twoThreesToTheRight)
  await part('followsHeye', () =>
    simultaneously('', defineMove('followsCross', () => cross(Role.FOLLOW, followsPassBy)), leadsTwoThreesToTheRight)())
  await part('leadsHeye', () =>
    simultaneously('', defineMove('leadsCross', () => cross(Role.LEAD, oppositeTurn(followsPassBy))), followsTwoThreesToTheRight)())
})

/** Two couples change places by the shoulder, and change back passing the other one */
export const heyes = (): Promise<void> =>
  inParts('Sidestep and Heyes', async (part) => {
    await part('heyesAcross', () => halfHeyes(StepDirections.LEFT))
    await part('heyesBack', () => halfHeyes(StepDirections.RIGHT))
  })

declareFormation([heyes], Formations.TWO_FACING_TWO)
