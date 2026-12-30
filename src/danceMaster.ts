import { danceMonitor } from './danceMonitor'
import { canBeDancedIn, forgetParts, getMoveFormations, getMoveTraits, goHome, mingle, positionManager, startOnTheBeat } from './moves'
import { stopAnimations } from './playback'
import { DancerLayouts, Directions, Formations, MoveTraits, Positions, Relationships } from './enums'
import { Dancer, POOL_COLORS } from './dancer'
import type { HeaderManager } from './header'
import type { DanceMasterInstance, DanceMasterState, Direction, Formation, MoveFunction, Position, Relationship } from './types'

const FEWEST_DANCERS = 8

const CHAIR_SEATS = [
  Positions.TABLE_TOP_CHAIR,
  Positions.TABLE_RIGHT_CHAIR,
  Positions.TABLE_BOTTOM_CHAIR,
  Positions.TABLE_LEFT_CHAIR,
] as const

const TWO_FACING_TWO_ROLES: Position[] = [
  Positions.FIRST_TOP_LEAD,
  Positions.FIRST_TOP_FOLLOW,
  Positions.SECOND_TOP_LEAD,
  Positions.SECOND_TOP_FOLLOW,
]

/** The places dancers start from */
const rolesIn = (formation: Formation): readonly Position[] =>
  formation === Formations.TWO_FACING_TWO ? TWO_FACING_TWO_ROLES : DancerLayouts[formation]

function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export class DanceMaster implements DanceMasterInstance {
  state: DanceMasterState
  mingling: boolean
  minglingTimelinesPromise: Promise<unknown[]> | null
  moveSet: MoveFunction[]
  danceFloor: HTMLDivElement
  pool: Dancer[]
  /** The move being danced, or the last one, with where it is in its dance */
  latestMove = ''
  /** Called when dancers go to another formation */
  onFormationChange: () => void = () => {}
  private headerManager: HeaderManager

  constructor(options: { formation: Formation; danceFloor: HTMLDivElement; headerManager: HeaderManager }) {
    this.state = {
      formation: options.formation,
      dancers: {},
    }

    this.mingling = false
    this.minglingTimelinesPromise = null
    this.moveSet = []

    this.danceFloor = options.danceFloor
    this.headerManager = options.headerManager

    const centerElem = document.createElement('div')
    centerElem.id = 'center-point'
    this.danceFloor.appendChild(centerElem)
    centerElem.style.left = `${positionManager.center.x - 5}px`
    centerElem.style.top = `${positionManager.center.y - 5}px`

    this.pool = []
    this.makeEnoughDancers(FEWEST_DANCERS)

    // Assign initial formation (snap placement, no animation)
    this.makeEnoughDancers(rolesIn(options.formation).length)
    this.assignDancersToFormation(options.formation, shuffle(this.pool))
  }

  /** More come in for the bigger formations, and stay around afterwards */
  private makeEnoughDancers(number: number): void {
    for (let i = this.pool.length; i < number; i++) {
      this.pool.push(new Dancer(`dancer-${i}`, POOL_COLORS[i % POOL_COLORS.length], this.danceFloor, positionManager))
    }
  }

  /** Who dances, and who sits at the table. If there aren't enough chairs, the rest leave the floor. */
  private divideUp(dancers: Dancer[], numActive: number): { active: Dancer[]; seated: Dancer[] } {
    const numHere = numActive + CHAIR_SEATS.length
    for (const dancer of dancers.slice(numHere)) dancer.leaveTheFloor()
    return { active: dancers.slice(0, numActive), seated: dancers.slice(numActive, numHere) }
  }

  /** Put everyone on their spots without animating them. The first dancers get the formation's roles in order. */
  private assignDancersToFormation(formation: Formation, dancers: Dancer[]): void {
    const roles = rolesIn(formation)

    this.state.formation = formation
    this.state.dancers = {}

    const { active, seated } = this.divideUp(dancers, roles.length)

    for (let i = 0; i < roles.length; i++) {
      const dancer = active[i]
      dancer.assignRole(formation, roles[i])
      this.state.dancers[roles[i]] = dancer
      const pos = positionManager.get(formation, roles[i])
      dancer.elem.style.left = `${pos.x}px`
      dancer.elem.style.top = `${pos.y}px`
      dancer.elem.style.transform = ''
      dancer.arrowElem.style.transform = `rotate(${pos.rotation}deg)`
    }

    seated.forEach((dancer, i) => {
      const chairRole = CHAIR_SEATS[i]
      dancer.assignRole(formation, chairRole)
      const pos = positionManager.getChair(chairRole)
      dancer.elem.style.left = `${pos.x}px`
      dancer.elem.style.top = `${pos.y}px`
      dancer.elem.style.transform = ''
      dancer.arrowElem.style.transform = `rotate(${pos.rotation}deg)`
    })
  }

  /** Call off whatever is being danced and put everyone home at once, with the same dancer in each place every time */
  restart(formation: Formation = this.state.formation): void {
    stopAnimations()
    danceMonitor.abandonAll()
    this.headerManager.reset()
    forgetParts()
    startOnTheBeat()
    this.mingling = false
    this.minglingTimelinesPromise = null
    this.makeEnoughDancers(rolesIn(formation).length)
    this.assignDancersToFormation(formation, this.pool)
    this.adjustPositions()
  }

  async transitionToFormation(formation: Formation): Promise<void> {
    const roles = rolesIn(formation)
    this.makeEnoughDancers(roles.length)

    // Stop mingling if needed
    if (this.mingling) {
      this.mingling = false
      await this.minglingTimelinesPromise
    }

    // Normalize rotations before snapshotting so saved values are clean
    for (const dancer of this.pool) {
      dancer.normalizeRotation()
    }

    // Snapshot each dancer's current visual position (bake transforms into left/top)
    for (const dancer of this.pool) {
      dancer.snapToVisualPosition()
    }
    const visualStates = new Map(
      this.pool.map((d) => [d, {
        left: parseFloat(d.elem.style.left) || 0,
        top: parseFloat(d.elem.style.top) || 0,
        rotation: d.currentPose.rotation,
      }]),
    )

    // Unassign everyone
    for (const dancer of this.pool) {
      dancer.unassign()
    }

    // Randomly pick dancers and assign new roles
    const shuffled = shuffle(this.pool)
    const { active, seated } = this.divideUp(shuffled, roles.length)

    this.state.formation = formation
    this.state.dancers = {}

    // Assign formation roles to active dancers
    for (let i = 0; i < roles.length; i++) {
      active[i].assignRole(formation, roles[i])
      this.state.dancers[roles[i]] = active[i]
    }

    // Assign chair roles to inactive dancers
    seated.forEach((dancer, i) => {
      const chairRole = CHAIR_SEATS[i]
      dancer.assignRole(formation, chairRole)
      this.state.dancers[chairRole as string] = dancer
    })

    this.onFormationChange()

    // Position each dancer at their new home with a translate offset
    // so they visually stay at their old position. goHome will animate the offset to 0.
    for (const dancer of [...active, ...seated]) {
      const old = visualStates.get(dancer)!
      const newHome = dancer.position

      dancer.elem.style.left = `${newHome.x}px`
      dancer.elem.style.top = `${newHome.y}px`

      const offsetX = old.left - newHome.x
      const offsetY = old.top - newHome.y
      dancer.elem.style.transform = `translateX(${offsetX}px) translateY(${offsetY}px)`
      dancer.currentPose = { x: offsetX, y: offsetY, rotation: old.rotation }
      dancer.arrowElem.style.transform = `rotate(${old.rotation}deg)`
      dancer.currentNamedPosition = Positions.OUT_OF_POSITION
    }

    // goHome animates everyone to their role position
    await goHome()

    // Remove inactive dancers from state.dancers so moves don't affect them
    for (const seat of CHAIR_SEATS) {
      delete this.state.dancers[seat as string]
    }
  }

  async runMove(move: MoveFunction): Promise<void> {
    if (this.mingling && move !== mingle) {
      this.mingling = false
      this.headerManager.update('Stop Mingling')
      await this.minglingTimelinesPromise
      await goHome()
    }
    try {
      await this.performMove(move)
    } catch (e) {
      console.error(e)
      this.headerManager.update((e as Error).message)
      setTimeout(() => {
        this.headerManager.clear()
      }, 2000)
    }
  }

  /** Dance one move. Both the move buttons and full dances go through here, so they behave the same. */
  async performMove(move: MoveFunction, label?: string): Promise<void> {
    const getSpot = (position: Position) => positionManager.get(this.state.formation, position)
    const moveName = move.name || 'unnamed move'
    if (!canBeDancedIn(move, this.state.formation)) {
      throw new Error(`${moveName} is danced in ${getMoveFormations(move)!.join(' or ')}`)
    }
    this.latestMove = label ? `${label} ${moveName}` : moveName
    const traits = getMoveTraits(move)
    if (traits.has(MoveTraits.CHECKED_IN_PARTS)) {
      await move()
      return
    }
    const session = danceMonitor.beginMove(this.latestMove, Object.values(this.state.dancers), traits, getSpot)
    try {
      await move()
      danceMonitor.endMove(session, getSpot)
    } finally {
      danceMonitor.abandonMove(session)
      this.normalizeDancerRotations()
    }
  }

  async run(): Promise<void> {
    for (const move of this.moveSet) {
      await this.performMove(move)
    }
    this.headerManager.update('Done')
  }

  normalizeDancerRotations(): void {
    for (const dancer of Object.values(this.state.dancers)) {
      dancer.normalizeRotation()
    }
  }

  clear(): void {
    this.state.dancers = {}
  }

  adjustPositions(): void {
    // Adjust active dancers
    for (const dancer of Object.values(this.state.dancers)) {
      dancer.adjustPosition(this.state.formation)
    }

    // Adjust inactive dancers at chairs
    const activeDancers = new Set(Object.values(this.state.dancers))
    for (const dancer of this.pool) {
      if (activeDancers.has(dancer)) continue
      if (dancer.isSeated) {
        const pos = positionManager.getChair(dancer.role)
        dancer.elem.style.left = `${pos.x}px`
        dancer.elem.style.top = `${pos.y}px`
      }
    }

    const centerElem = document.getElementById('center-point')!
    centerElem.style.left = `${positionManager.center.x - 5}px`
    centerElem.style.top = `${positionManager.center.y - 5}px`
  }

  async reset(): Promise<void> {
    for (const dancer of Object.values(this.state.dancers)) {
      dancer.reset(this.state.formation)
    }
  }

  /** Every place of the couples in this formation, with each lead before their partner */
  private get couplesLayout(): readonly Position[] {
    const { formation } = this.state
    if (formation === Formations.THREE_FACING_THREE) throw new Error('there are no couples in this formation')
    return DancerLayouts[formation]
  }

  /** The place that many further on in the layout, starting again after the last one */
  private placeAfter(role: Position, places: number): Position {
    const layout = this.couplesLayout
    return layout[(layout.indexOf(role) + places + layout.length) % layout.length]
  }

  getNextPositionNameOfSameRole(direction: Direction, role: Position): Position {
    return this.placeAfter(role, direction === Directions.RIGHT ? 2 : -2)
  }

  getNextPosition(direction: Direction, role: Position): Position {
    return this.placeAfter(role, direction === Directions.RIGHT ? 1 : -1)
  }

  isLead(role: Position): boolean {
    return this.couplesLayout.indexOf(role) % 2 === 0
  }

  getPositionNameFromRelationship(currentPosition: Position, targetRelationship: Relationship): Position {
    const layout = this.couplesLayout
    const index = layout.indexOf(currentPosition)
    const isLead = index % 2 === 0
    switch (targetRelationship) {
      case Relationships.PARTNER:
        return this.placeAfter(currentPosition, isLead ? 1 : -1)
      case Relationships.CORNER:
        // With only two couples nobody is at the sides, so it's the lead or follow straight across, in the other role
        if (this.state.formation === Formations.TWO_FACING_TWO) {
          return this.getPositionNameFromRelationship(currentPosition, Relationships.OPPOSITE)
        }
        return this.placeAfter(currentPosition, isLead ? -1 : 1)
      case Relationships.CONTRARY:
        if (this.state.formation === Formations.EIGHT_HAND_SQUARE) {
          // Each half of the layout is a pair of contrary couples
          return layout[index < 4 ? 3 - index : 11 - index]
        }
      // With only two couples, the contrary one is the one opposite
      case Relationships.OPPOSITE:
        return this.placeAfter(currentPosition, isLead ? layout.length / 2 + 1 : -(layout.length / 2 + 1))
      default:
        throw new Error('invalid relationship')
    }
  }
}
