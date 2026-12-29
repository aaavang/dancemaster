import { Couples, Formations } from '../../enums'
import { getDanceMaster } from './registry'

const GROUP_NAMES = {
  [Couples.TOPS]: 'Tops',
  [Couples.SIDES]: 'Sides',
  [Couples.NEXT_TOPS]: 'Second Tops',
  [Couples.NEXT_SIDES]: 'Second Sides',
}

/** Two couples who face each other across the set */
export type Group = keyof typeof GROUP_NAMES

/** Say which couples are dancing, unless they are the only ones there: "Tops Ladies' Chain", or just "Ladies' Chain" */
export const titleFor = (couples: Group, title: string): string => {
  if (getDanceMaster().state.formation === Formations.TWO_FACING_TWO) return title
  return `${GROUP_NAMES[couples]} ${title}`
}
