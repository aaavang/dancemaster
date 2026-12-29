import { Formations, MoveTraits, Turns } from '../../enums'
import { swingAlong, travel } from '../core/actions'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { coupleAt, floorPoint, placeOf } from '../core/floor'
import { HOLDING_HANDS_DISTANCE, lineSpacing } from '../core/places'
import { positionManager } from '../core/positions'
import { headingBetween } from '../core/turn'
import type { Action } from '../core/actions'
import type { Dancer, LeftOrRight } from '../../types'

interface CentreTurn {
  title: string
  hand: LeftOrRight
  turns: number
  /** For going in, turning and going back */
  beats: [number, number, number]
}

/** Two dancers from opposite corners of the lines meet in the centre, turn each other and dance back to their places */
const turnInTheCentre = (dancers: [Dancer, Dancer], { title, hand, turns, beats }: CentreTurn): Promise<void> => {
  const [inBeats, turnBeats, outBeats] = beats
  const { setCenter } = positionManager
  return performParts(dancers.map((dancer): [Dancer, Action[]] => {
    const home = placeOf(dancer)
    const [left, up] = [Math.sign(home.x - setCenter.x), Math.sign(home.y - setCenter.y)]
    // Keep clear of the neighbours in the line
    const pastNeighbours = floorPoint(left * 1.3 * lineSpacing(5), up * 45)
    const meeting = floorPoint(left * HOLDING_HANDS_DISTANCE, 0)
    return [dancer, [
      travel([pastNeighbours, meeting], { beats: inBeats, endFacing: headingBetween(meeting, setCenter) }),
      swingAlong(() => setCenter, hand, {
        beats: turnBeats,
        fullTurns: turns,
        endAt: meeting,
        endFacing: headingBetween(meeting, pastNeighbours),
      }),
      travel([pastNeighbours, home], { beats: outBeats, endFacing: home.rotation }),
    ]]
  }), { title })
}

const firstLeadAndLastFollow = (): [Dancer, Dancer] => [coupleAt(1).lead, coupleAt(5).follow]
const lastLeadAndFirstFollow = (): [Dancer, Dancer] => [coupleAt(5).lead, coupleAt(1).follow]

const once = (hand: LeftOrRight): CentreTurn => ({
  title: `Turn by the ${hand} in the Centre`,
  hand,
  turns: 1,
  beats: [2.5, 3.5, 2],
})
const swing: CentreTurn = { title: 'Swing in the Centre', hand: Turns.RIGHT, turns: 3, beats: [3, 9, 4] }

export const firstLeadTurnsLastFollowByTheRight = () => turnInTheCentre(firstLeadAndLastFollow(), once(Turns.RIGHT))
export const lastLeadTurnsFirstFollowByTheRight = () => turnInTheCentre(lastLeadAndFirstFollow(), once(Turns.RIGHT))
export const firstLeadTurnsLastFollowByTheLeft = () => turnInTheCentre(firstLeadAndLastFollow(), once(Turns.LEFT))
export const lastLeadTurnsFirstFollowByTheLeft = () => turnInTheCentre(lastLeadAndFirstFollow(), once(Turns.LEFT))
export const firstLeadSwingsLastFollow = () => turnInTheCentre(firstLeadAndLastFollow(), swing)
export const lastLeadSwingsFirstFollow = () => turnInTheCentre(lastLeadAndFirstFollow(), swing)

const centreTurns = [
  firstLeadTurnsLastFollowByTheRight, lastLeadTurnsFirstFollowByTheRight, firstLeadTurnsLastFollowByTheLeft,
  lastLeadTurnsFirstFollowByTheLeft, firstLeadSwingsLastFollow, lastLeadSwingsFirstFollow,
]
declareTraits(centreTurns, MoveTraits.SPINS)
declareFormation(centreTurns, Formations.FIVE_COUPLE_LINES)
