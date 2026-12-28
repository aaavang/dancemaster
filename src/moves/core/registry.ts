import type { DanceMasterInstance } from '../../types'

let current: DanceMasterInstance | null = null

/** Make this the dance master all moves work with. Replaces the one before it. */
export function registerDanceMaster(danceMaster: DanceMasterInstance): void {
  current = danceMaster
}

/** Only call this while a move is being danced, not when a file is loaded */
export function getDanceMaster(): DanceMasterInstance {
  if (!current) throw new Error('no dance master yet: call registerDanceMaster before dancing any moves')
  return current
}
