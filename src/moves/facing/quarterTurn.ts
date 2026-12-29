import { Turns } from '../../enums'
import { turn } from '../core/actions'
import { perform } from '../core/perform'
import { updateTurnedAround } from '../core/turnedAround'
import type { LeftOrRight } from '../../types'

/** Everyone turns a quarter of the way around on the spot, in 2 beats */
const quarterTurn = (direction: LeftOrRight, title: string): Promise<void> =>
  perform([turn(direction, 90, { beats: 2 })], { title, onFinish: updateTurnedAround })

export const quarterTurnRight = (): Promise<void> => quarterTurn(Turns.RIGHT, 'Quarter Turn Right')
export const quarterTurnLeft = (): Promise<void> => quarterTurn(Turns.LEFT, 'Quarter Turn Left')
