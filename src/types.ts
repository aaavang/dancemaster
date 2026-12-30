import type {
  Formations,
  Positions,
  Directions,
  Relationships,
  Role,
  Couples,
  EndFacing,
  Turns,
  StepDirections,
  Pivots,
  Easings,
  MoveTraits,
  WarningKinds,
} from './enums'
import type { Dancer } from './dancer'

export type Formation = (typeof Formations)[keyof typeof Formations]
export type Position = (typeof Positions)[keyof typeof Positions]
export type Direction = (typeof Directions)[keyof typeof Directions]
export type Relationship = (typeof Relationships)[keyof typeof Relationships]
export type RoleName = (typeof Role)[keyof typeof Role]
export type CouplesName = (typeof Couples)[keyof typeof Couples]
type DancerSelector = RoleName | CouplesName | Position
/** Who takes part in a move. A list means dancers who match all of it, such as the follows of the top couples. */
export type WhosActive = DancerSelector | readonly DancerSelector[]
export type EndFacingType = (typeof EndFacing)[keyof typeof EndFacing]
export type Turn = (typeof Turns)[keyof typeof Turns]
export type LeftOrRight = typeof Turns.LEFT | typeof Turns.RIGHT
export type StepDirection = (typeof StepDirections)[keyof typeof StepDirections]
export type Pivot = (typeof Pivots)[keyof typeof Pivots]
export type Easing = (typeof Easings)[keyof typeof Easings]
export type MoveTrait = (typeof MoveTraits)[keyof typeof MoveTraits]
export type WarningKind = (typeof WarningKinds)[keyof typeof WarningKinds]
export type GroupName = string

export interface Point {
  x: number
  y: number
}

export interface Pose extends Point {
  rotation: number
}

export { type Dancer } from './dancer'

export interface DanceMasterState {
  formation: Formation
  dancers: Record<string, Dancer>
}

export interface DanceMasterInstance {
  state: DanceMasterState
  mingling: boolean
  minglingTimelinesPromise: Promise<unknown[]> | null
  moveSet: MoveFunction[]
  danceFloor: HTMLDivElement
  latestMove: string
  runMove(move: MoveFunction): Promise<void>
  performMove(move: MoveFunction, label?: string): Promise<void>
  run(): Promise<void>
  normalizeDancerRotations(): void
  clear(): void
  adjustPositions(): void
  reset(): Promise<void>
  getNextPositionNameOfSameRole(direction: Direction, role: Position): Position
  getNextPosition(direction: Direction, role: Position): Position
  isLead(role: Position): boolean
  getPositionNameFromRelationship(currentPosition: Position, targetRelationship: Relationship): Position
}

export interface DanceWarning {
  kind: WarningKind
  /** Missing when the warning is about the whole move */
  dancer?: Dancer
  move: string
  message: string
}

/** Moves find their dance master with `getDanceMaster`, so they can be called without it */
export type MoveFunction = () => Promise<unknown>
