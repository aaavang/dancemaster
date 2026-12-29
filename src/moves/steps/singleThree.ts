import { StepDirections } from '../../enums'
import { perform } from '../core/perform'
import { singleThreeSteps } from './shared'
import type { LeftOrRight } from '../../types'

/** Everyone dances one three in place, in 2 beats. That's half of two threes. */
const singleThree = (side: LeftOrRight): Promise<void> => perform(singleThreeSteps(side), { title: 'Single Three' })

export const singleThreeToTheRight = (): Promise<void> => singleThree(StepDirections.RIGHT)
export const singleThreeToTheLeft = (): Promise<void> => singleThree(StepDirections.LEFT)
