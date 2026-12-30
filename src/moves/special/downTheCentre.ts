import { EndFacing, Formations, MoveTraits, Relationships, Turns } from '../../enums'
import { face, together, travel } from '../core/actions'
import { declareFormation, declareTraits } from '../core/defineMove'
import { inParts } from '../core/parts'
import { perform } from '../core/perform'
import { TWO_COUPLES_DISTANCE } from '../core/places'
import { getDanceMaster } from '../core/registry'
import { pointSeenFrom, spotOf } from '../core/spots'
import { turnByHand } from '../partner/turnByHand'

// In full-size pixels: how far from the line down the centre the two couples dance
const INSIDE = 45
const OUTSIDE = 128

/** The couple at the top sidestep down the centre hand in hand, while the others go up the outside */
const changeEnds = (): Promise<void> =>
  perform(
    (dancer) => {
      const spot = spotOf(dancer)
      const side = getDanceMaster().isLead(spot) ? -1 : 1
      const beside = spot.startsWith('first-') ? INSIDE : OUTSIDE
      const points = [
        { ahead: -80, right: side * beside },
        { ahead: 80, right: side * beside },
        { ahead: TWO_COUPLES_DISTANCE, right: side * 75 },
      ]
      return [
        together(
          [travel(points.map((point) => pointSeenFrom(spot, point)), { beats: 4, keepFacing: true })],
          [face(EndFacing.PARTNER, { beats: 1 })],
        ),
      ]
    },
    { title: '' },
  )

/**
 * Two couples change ends, the ones at the top down the centre, and turn their partner half way into place. Then they
 * do the same again, with the other couple in the centre.
 */
export const downTheCentre = (): Promise<void> =>
  inParts('Down the Centre', async (part) => {
    for (let i = 0; i < 2; i++) {
      await part(changeEnds)
      await part('turnPartnerByTheRight', () => turnByHand(Relationships.PARTNER, Turns.RIGHT, {
        title: '',
        halves: 1,
        beats: 4,
        endFacing: EndFacing.CENTER,
      }))
    }
  })

declareTraits([downTheCentre], MoveTraits.SPINS)
declareFormation([downTheCentre], Formations.TWO_FACING_TWO)
