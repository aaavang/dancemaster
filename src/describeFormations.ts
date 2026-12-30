import { getMoveFormations } from './moves'
import type { MoveFunction } from './types'

const MOST_FORMATIONS = 3

/** Where you can dance a move that isn't for this formation */
export function describeFormations(move: MoveFunction): string {
  const formations = getMoveFormations(move) ?? []
  if (formations.length === 0) return 'Made of moves for different formations'
  const more = formations.length - MOST_FORMATIONS
  return `Only in ${formations.slice(0, MOST_FORMATIONS).join(', ')}${more > 0 ? ` and ${more} more` : ''}`
}
