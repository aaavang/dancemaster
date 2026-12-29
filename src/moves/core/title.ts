import { Couples, Formations } from '../../enums'
import { getDanceMaster } from './registry'

export type Group = typeof Couples.TOPS | typeof Couples.SIDES

/** Say which couples are dancing, unless they are the only ones there: "Tops Ladies' Chain", or just "Ladies' Chain" */
export const titleFor = (couples: Group, title: string): string => {
  if (getDanceMaster().state.formation === Formations.TWO_FACING_TWO) return title
  return `${couples === Couples.TOPS ? 'Tops' : 'Sides'} ${title}`
}
