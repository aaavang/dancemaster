import { Formations, MoveTraits } from '../../enums'
import { performParts } from '../core/cast'
import { declareFormation, declareTraits } from '../core/defineMove'
import { swingInPlace } from '../partner/swingInPlace'
import { bothTrios } from './trio'

/** The left dancers swing with whoever is across from them, half way between the trios */
export const leftsSwingWithOpposite = (): Promise<void> => {
  const [top, bottom] = bothTrios()
  return performParts([...swingInPlace(top.left, bottom.right), ...swingInPlace(bottom.left, top.right)], {
    title: 'Swing with Opposite',
  })
}

/** The left dancers swing with the middle one of their own trio */
export const leftsSwingWithCenter = (): Promise<void> =>
  performParts(bothTrios().flatMap(({ left, center }) => swingInPlace(left, center)), {
    title: 'Swing with the One on the Right',
  })

declareTraits([leftsSwingWithOpposite, leftsSwingWithCenter], MoveTraits.SPINS)
declareFormation([leftsSwingWithOpposite, leftsSwingWithCenter], Formations.THREE_FACING_THREE)
