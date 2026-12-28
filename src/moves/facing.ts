import anime from 'animejs'
import {
  Formations,
  Relationships,
  Role,
  Turns,
  headerManager,
  isActive,
  makeTickerTimeline,
} from './utils'
import { headingToward, makeTurnTimeline, turnDancer } from './turn'
import type { Dancer, DanceMasterInstance, Position, RoleName, Turn } from '../types'

export const facePartner = async (
  danceMaster: DanceMasterInstance,
  doTick = false,
  turn: Turn = Turns.SHORTEST,
): Promise<unknown[]> => {
  headerManager.update('Face Partner')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []
  switch (state.formation) {
    case Formations.TWO_FACING_TWO:
    case Formations.EIGHT_HAND_SQUARE:
      for (const dancer of Object.values(state.dancers)) {
        const partnerPositionName = danceMaster.getPositionNameFromRelationship(
          dancer.currentNamedPosition,
          Relationships.PARTNER,
        )
        timelines.push(
          makeTurnTimeline(
            dancer,
            { to: headingToward(state, dancer, partnerPositionName), turn, beats: 2 },
            () => { dancer.facingPartner = true },
          ),
        )
      }
      break
    default:
      throw new Error('invalid formation')
  }
  if (doTick) {
    const tickerTimeline = makeTickerTimeline(2)
    timelines.push(tickerTimeline)
  }

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const faceCenter = async (
  danceMaster: DanceMasterInstance,
  doTick = false,
  turn: Turn = Turns.SHORTEST,
  whosActive: RoleName = Role.ALL,
): Promise<unknown[]> => {
  headerManager.update(whosActive === Role.ALL ? 'Face Center' : whosActive === Role.LEAD ? 'Leads Face Center' : 'Follows Face Center')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []
  switch (state.formation) {
    case Formations.TWO_FACING_TWO:
    case Formations.EIGHT_HAND_SQUARE:
      for (const dancer of Object.values(state.dancers)) {
        if (!isActive(dancer, whosActive)) continue

        const opposite = danceMaster.getPositionNameFromRelationship(
          dancer.currentNamedPosition,
          Relationships.OPPOSITE,
        )
        timelines.push(
          makeTurnTimeline(
            dancer,
            { to: headingToward(state, dancer, opposite), turn, beats: 2 },
            () => { dancer.facingPartner = false },
          ),
        )
      }
      break
    default:
      throw new Error('invalid formation')
  }
  if (doTick) {
    const tickerTimeline = makeTickerTimeline(2)
    timelines.push(tickerTimeline)
  }

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const leadsFaceCenter = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  faceCenter(danceMaster, false, Turns.SHORTEST, Role.LEAD)
export const followsFaceCenter = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  faceCenter(danceMaster, false, Turns.SHORTEST, Role.FOLLOW)

export const facePosition = (
  danceMaster: DanceMasterInstance,
  dancer: Dancer,
  targetPositionName: Position,
  numBeats = 2,
): Promise<unknown> | undefined => {
  if (dancer.currentNamedPosition === targetPositionName) {
    return
  }

  return turnDancer(dancer, {
    to: headingToward(danceMaster.state, dancer, targetPositionName),
    turn: Turns.SHORTEST,
    beats: numBeats,
  })
}

export const turnAround = async (
  danceMaster: DanceMasterInstance,
  whosActive: RoleName,
): Promise<unknown[]> => {
  headerManager.update('Turn Around')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  for (const dancer of Object.values(state.dancers)) {
    if (!isActive(dancer, whosActive)) continue

    timelines.push(
      makeTurnTimeline(dancer, { turn: Turns.RIGHT, degrees: 180, beats: 4 }, () => {
        dancer.turnedAround = !dancer.turnedAround
      }),
    )
  }
  const tickerTimeline = makeTickerTimeline(4)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const leadsTurnAround = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  turnAround(danceMaster, Role.LEAD)
export const followsTurnAround = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  turnAround(danceMaster, Role.FOLLOW)
export const allTurnAround = (danceMaster: DanceMasterInstance): Promise<unknown[]> =>
  turnAround(danceMaster, Role.ALL)
