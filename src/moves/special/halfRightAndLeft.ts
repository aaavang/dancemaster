import { EndFacing, Formations, MoveTraits, Relationships, Turns } from '../../enums'
import { headerManager } from '../../header'
import { travel } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, relatedSpot, spotOf } from '../core/spots'
import { turnByHand } from '../partner/turnByHand'

// In full-size pixels from the line down the middle. The four pass in a row: lead, follow, follow, lead.
const LEAD_PASSES = 128
const FOLLOW_PASSES = 43

/** Couples pass through each other, the follows between the opposite couple and the leads around the outside */
const passThrough = (): Promise<void> =>
  perform(
    (dancer) => {
      const danceMaster = getDanceMaster()
      const spot = spotOf(dancer)
      const right = danceMaster.isLead(spot) ? -LEAD_PASSES : FOLLOW_PASSES
      const across = positionManager.get(danceMaster.state.formation, relatedSpot(dancer, Relationships.OPPOSITE))
      return [travel([pointSeenFrom(spot, { ahead: 0, right }), across], { beats: 4, endFacing: EndFacing.PARTNER })]
    },
    { title: '' },
  )

/** Two couples turn their partners, pass through to the other side, and turn half way into the opposite places */
export const halfRightAndLeft = (): Promise<void> =>
  headerManager.keepTitle('Half Right and Left', async () => {
    const turnPartner = (halves: number, beats: number) =>
      turnByHand(Relationships.PARTNER, Turns.RIGHT, { title: '', halves, beats, endFacing: EndFacing.CENTER })
    await turnPartner(2, 8)
    await passThrough()
    await turnPartner(1, 4)
  })

declareTraits([halfRightAndLeft], MoveTraits.SPINS)
declareFormation([halfRightAndLeft], Formations.TWO_FACING_TWO)
