import { Formations } from '../../enums'
import { face, wait } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { placeOf, coupleAt } from '../core/floor'
import { inParts } from '../core/parts'
import { perform } from '../core/perform'
import { getDanceMaster } from '../core/registry'
import { headingBetween } from '../core/turn'
import { risingStepHops } from '../theatrical/risingStep'
import type { Dancer } from '../../types'

const risingStepHopsFor = (beats: number, title: string): Promise<void> => {
  const dancers = Object.values(getDanceMaster().state.dancers)
  return perform([wait(beats)], { title, alongside: dancers.map((dancer) => risingStepHops(dancer, beats)) })
}

/** In two couples, everyone faces the dancer diagonally across from them for two rising steps */
export const risingStepOnTheDiagonal = (): Promise<void> => inParts('Rising Step on the Diagonal', async (part) => {
  const [first, second] = [coupleAt(1), coupleAt(2)]
  const across = new Map<Dancer, Dancer>([
    [first.lead, second.follow],
    [second.follow, first.lead],
    [first.follow, second.lead],
    [second.lead, first.follow],
  ])
  const title = 'Rising Step on the Diagonal'
  // Hop once they are facing each other, as both change the same element
  await part('faceDiagonally', () =>
    perform((dancer) => [face(headingBetween(placeOf(dancer), placeOf(across.get(dancer)!)), { beats: 1 })], { title }))
  await part('risingStep', () => risingStepHopsFor(3, title))
  await part('risingStep', () => risingStepHopsFor(4, title))
})

declareFormation([risingStepOnTheDiagonal], Formations.TWO_COUPLE_LINES)
