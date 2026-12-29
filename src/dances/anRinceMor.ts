import { CeiliDance } from './dance'
import {
  Moves,
  fastTurnPartnerOnceByTheRight,
  leadAround,
  linkLeftArmsWithPartnerOnce,
  linkRightArmsWithCornerOnce,
  longSwingCorner,
  longSwingPartner,
  quarterCircleLeft,
  quarterCircleRight,
  twoThreesToTheLeft,
  twoThreesToTheRight,
} from '../moves'

export const anRinceMor = new CeiliDance('An Rince Mór')
  .withPart(
    'Ring to Left and Right',
    new Moves([quarterCircleLeft, twoThreesToTheLeft, quarterCircleRight, twoThreesToTheRight], { bars: 8 }),
  )
  .withPart('Swing with Follows on Left', new Moves([longSwingCorner], { bars: 8 }))
  .withPart('Swing with Partners', new Moves([longSwingPartner], { bars: 8 }))
  .withPart(
    'Link Arms',
    new Moves([
      linkRightArmsWithCornerOnce,
      linkLeftArmsWithPartnerOnce,
      linkRightArmsWithCornerOnce,
      fastTurnPartnerOnceByTheRight,
    ], { bars: 8 }),
  )
  .withPart('Lead Round', new Moves([leadAround], { bars: 8 }))
