import { Couples, Formations } from '../../enums'
import { declareFormation } from '../core/defineMove'
import { drift, placeOf } from '../core/floor'
import { WITH_SIDES, WITH_TOPS } from '../core/formationSets'
import { perform } from '../core/perform'
import { positionManager } from '../core/positions'
import { titleFor } from '../core/title'
import { forwardOffset, headingBetween } from '../core/turn'
import { middleOfCouple } from '../house/leadingAround'
import type { Group } from '../core/title'

// In full-size pixels
const ADVANCE_DISTANCE = 100
/** How far from the middle of a big ring couples stop */
const MEETING_DISTANCE = 110

/** Two couples advance to meet and retire while the others stand still */
const couplesAdvanceAndRetire = (couples: Group): Promise<void> =>
  perform(
    (dancer) => {
      const { setCenter, scaleFactor } = positionManager
      const [home, middle] = [placeOf(dancer), middleOfCouple(dancer)]
      const out = Math.hypot(middle.x - setCenter.x, middle.y - setCenter.y) / scaleFactor
      // Partners go straight ahead beside each other, instead of both towards the middle of the set
      const heading = headingBetween(middle, setCenter)
      const ahead = forwardOffset(heading, Math.max(ADVANCE_DISTANCE, out - MEETING_DISTANCE) * scaleFactor)
      return [drift([{ x: home.x + ahead.x, y: home.y + ahead.y }], heading, 4), drift([home], home.rotation, 4)]
    },
    { title: titleFor(couples, 'Advance and Retire'), whosActive: couples },
  )

export const topsAdvanceAndRetire = (): Promise<void> => couplesAdvanceAndRetire(Couples.TOPS)
export const sidesAdvanceAndRetire = (): Promise<void> => couplesAdvanceAndRetire(Couples.SIDES)
export const nextTopsAdvanceAndRetire = (): Promise<void> => couplesAdvanceAndRetire(Couples.NEXT_TOPS)
export const nextSidesAdvanceAndRetire = (): Promise<void> => couplesAdvanceAndRetire(Couples.NEXT_SIDES)

declareFormation([nextTopsAdvanceAndRetire, nextSidesAdvanceAndRetire], Formations.EIGHT_COUPLE_RING)

declareFormation([topsAdvanceAndRetire], ...WITH_TOPS)
declareFormation([sidesAdvanceAndRetire], ...WITH_SIDES)
