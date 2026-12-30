import { CeiliDance } from './dance'
import {
  Moves,
  simultaneously,
  slowAdvanceAndRetire,
  quarterCircleRight,
  twoThreesToTheRight,
  quarterCircleLeft,
  twoThreesToTheLeft,
  twoThreesToTheRightEndFacingPartner,
  sidestepRight,
  sidestepLeft,
  linkRightArmsHalfway,
  linkRightArmsHalfwayEndFacingCenter,
  linkLeftArmsHalfway,
  followsFaceCenter,
  followsAdvanceToInnerCircle,
  followsInnerQuarterCircleRight,
  followsTwoThreesToTheRightWhileTurningAround,
  followsTwoThreesToTheRight,
  leadsAdvanceToInnerCircle,
  leadsInnerQuarterCircleLeft,
  leadsTwoThreesToTheLeftWhileTurningAround,
  leadsTwoThreesToTheLeft,
  swingToPartnersPlace,
  bowToNewPartner,
} from '../moves'

export const bonfireDance = new CeiliDance('Bonfire Dance')
  .withPart('Advance and Retire', new Moves([slowAdvanceAndRetire], { bars: 8 }))
  .withPart(
    'Rings',
    new Moves([quarterCircleRight, twoThreesToTheRight, quarterCircleLeft, twoThreesToTheLeft], { bars: 8 }),
  )
  .withPart('Advance and Retire', new Moves([slowAdvanceAndRetire], { bars: 8 }))
  .withPart(
    'Rings',
    new Moves(
      [quarterCircleLeft, twoThreesToTheLeft, quarterCircleRight, twoThreesToTheRightEndFacingPartner],
      { bars: 8 },
    ),
  )
  .withPart('Sidestep In and Out', new Moves([sidestepRight], { bars: 4 }))
  .withPart('Link Arms', new Moves([linkRightArmsHalfway, linkLeftArmsHalfway], { bars: 4 }))
  .withPart('Sidestep In and Out', new Moves([sidestepLeft], { bars: 4 }))
  .withPart('Link Arms', new Moves([linkLeftArmsHalfway, linkRightArmsHalfwayEndFacingCenter], { bars: 4 }))
  .withPart(
    'The Rose (Follows)',
    new Moves([
      followsAdvanceToInnerCircle,
      followsInnerQuarterCircleRight,
      followsTwoThreesToTheRightWhileTurningAround,
      followsInnerQuarterCircleRight,
      followsTwoThreesToTheRight,
      linkRightArmsHalfway,
      linkRightArmsHalfway,
    ], { bars: 16 }),
  )
  .withPart(
    'The Rose (Leads)',
    new Moves([
      simultaneously('Leads Advance to the Center', followsFaceCenter, leadsAdvanceToInnerCircle),
      leadsInnerQuarterCircleLeft,
      leadsTwoThreesToTheLeftWhileTurningAround,
      leadsInnerQuarterCircleLeft,
      leadsTwoThreesToTheLeft,
      linkRightArmsHalfway,
      linkRightArmsHalfway,
    ], { bars: 16 }),
  )
  .withPart('Swing and Exchange Partners', new Moves([swingToPartnersPlace, bowToNewPartner], { bars: 8 }))
