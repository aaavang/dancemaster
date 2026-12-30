import { BEATS_PER_BAR, MoveTraits, Positions, Turns, WarningKinds } from './enums'
import type { TurnPlan } from './moves/core/turn'
import type { Dancer, DanceWarning, LeftOrRight, MoveTrait, Point, Position, WarningKind } from './types'

const DEGREE_TOLERANCE = 0.5
const PIXEL_TOLERANCE = 2

interface DancerRecord {
  dancer: Dancer
  expectedAngle: number
  startSpot: Position
  startDrift: Point | null
  // Rotation in one direction without turning back
  runDirection: LeftOrRight
  runDegrees: number
  spinReported: boolean
  snapReported: boolean
}

export interface MoveSession {
  label: string
  traits: ReadonlySet<MoveTrait>
  records: Map<Dancer, DancerRecord>
  sharedSpots: Set<Position>
  overlapped: boolean
}

type SpotLookup = (position: Position) => Point

/** Distance between where a dancer is drawn and the spot the code believes they are on */
function driftFromSpot(dancer: Dancer, getSpot: SpotLookup): Point | null {
  if (dancer.currentNamedPosition === Positions.OUT_OF_POSITION) return null
  const home = getSpot(dancer.role)
  const spot = getSpot(dancer.currentNamedPosition)
  const translation = dancer.getTranslation()
  return { x: home.x + translation.x - spot.x, y: home.y + translation.y - spot.y }
}

function findSharedSpots(dancers: Dancer[]): Map<Position, Dancer[]> {
  const bySpot = new Map<Position, Dancer[]>()
  for (const dancer of dancers) {
    if (dancer.currentNamedPosition === Positions.OUT_OF_POSITION) continue
    bySpot.set(dancer.currentNamedPosition, [...(bySpot.get(dancer.currentNamedPosition) ?? []), dancer])
  }
  return new Map([...bySpot].filter(([, sharing]) => sharing.length > 1))
}

/** Watches moves as they are danced and reports choreography that looks like a bug */
export class DanceMonitor {
  private sessions = new Set<MoveSession>()
  private turning = new Set<Dancer>()
  private walking = new Set<Dancer>()
  private listeners = new Set<(warning: DanceWarning) => void>()

  onWarning(listener: (warning: DanceWarning) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  beginMove(
    label: string,
    dancers: Dancer[],
    traits: ReadonlySet<MoveTrait>,
    getSpot: SpotLookup,
  ): MoveSession {
    const session: MoveSession = {
      label,
      traits,
      records: new Map(
        dancers.map((dancer) => [
          dancer,
          {
            dancer,
            expectedAngle: dancer.arrowAngle,
            startSpot: dancer.currentNamedPosition,
            startDrift: driftFromSpot(dancer, getSpot),
            runDirection: Turns.RIGHT,
            runDegrees: 0,
            spinReported: false,
            snapReported: false,
          },
        ]),
      ),
      sharedSpots: new Set(findSharedSpots(dancers).keys()),
      overlapped: this.sessions.size > 0,
    }
    for (const other of this.sessions) other.overlapped = true
    this.sessions.add(session)
    return session
  }

  turnStarted(dancer: Dancer, plan: TurnPlan): void {
    const isOverlapping = this.turning.has(dancer)
    this.turning.add(dancer)

    for (const session of this.sessions) {
      const record = session.records.get(dancer)
      if (!record || session.traits.has(MoveTraits.UNCHECKED)) continue

      if (isOverlapping) {
        this.warn(session, WarningKinds.OVERLAPPING_TURNS, dancer, 'started a turn before finishing the last one')
      }
      if (plan.reversed) {
        const wanted = plan.direction === Turns.RIGHT ? Turns.LEFT : Turns.RIGHT
        this.warn(
          session,
          WarningKinds.WRONG_WAY,
          dancer,
          `should turn ${wanted}, but turned ${plan.direction} ${Math.round(plan.degrees)}° to avoid nearly a full spin`,
        )
      }
      this.checkSnap(session, record, plan)
      this.trackSpin(session, record, plan)
      record.expectedAngle += plan.direction === Turns.RIGHT ? plan.degrees : -plan.degrees
    }
  }

  pathStarted(dancer: Dancer): void {
    const isOverlapping = this.walking.has(dancer)
    this.walking.add(dancer)
    if (!isOverlapping) return
    for (const session of this.sessions) {
      if (!session.records.has(dancer) || session.traits.has(MoveTraits.UNCHECKED)) continue
      this.warn(session, WarningKinds.OVERLAPPING_PATHS, dancer, 'has two places to go to at the same time')
    }
  }

  pathFinished(dancer: Dancer): void {
    this.walking.delete(dancer)
  }

  turnFinished(dancer: Dancer): void {
    this.turning.delete(dancer)
  }

  /** Moves danced at the same time that don't take the same number of beats */
  reportUnevenBeats(moves: { name: string; beats: number }[]): void {
    const lengths = moves.map(({ name, beats }) => `${name || 'unnamed move'} takes ${beats}`).join(' and ')
    for (const session of this.sessions) {
      this.emit({
        kind: WarningKinds.UNEVEN_BEATS,
        move: session.label,
        message: `${session.label}: should all take the same number of beats, but ${lengths}`,
      })
    }
  }

  /** A figure that takes more or less music than it should */
  reportWrongLength(figure: string, beats: number, bars: number): void {
    const label = figure || 'unnamed figure'
    this.emit({
      kind: WarningKinds.WRONG_LENGTH,
      move: label,
      message: `${label}: should take ${bars} bars (${bars * BEATS_PER_BAR} beats), but took ${beats} beats`,
    })
  }

  endMove(session: MoveSession, getSpot: SpotLookup): void {
    this.abandonMove(session)
    // When two moves ran at once there is no telling which one was responsible
    if (session.overlapped || session.traits.has(MoveTraits.UNCHECKED)) return

    for (const record of session.records.values()) {
      const { dancer } = record
      const angleError = dancer.arrowAngle - record.expectedAngle
      if (Math.abs(angleError) > DEGREE_TOLERANCE) {
        this.warn(
          session,
          WarningKinds.UNEXPECTED_HEADING,
          dancer,
          `ended ${Math.round(Math.abs(angleError))}° away from where its turns should have left it`,
        )
      }
      this.checkDrift(session, record, getSpot)
    }

    for (const [spot, sharing] of findSharedSpots([...session.records.keys()])) {
      if (session.sharedSpots.has(spot)) continue
      for (const dancer of sharing) {
        this.warn(session, WarningKinds.SHARED_SPOT, dancer, `ended on ${spot} together with another dancer`)
      }
    }
  }

  /** Stop watching a move that threw part way through */
  abandonMove(session: MoveSession): void {
    this.sessions.delete(session)
    for (const dancer of session.records.keys()) {
      this.turning.delete(dancer)
      this.walking.delete(dancer)
    }
  }

  /** Stop watching everything, when the dancing is called off */
  abandonAll(): void {
    this.sessions.clear()
    this.turning.clear()
    this.walking.clear()
  }

  private checkSnap(session: MoveSession, record: DancerRecord, { snap }: TurnPlan): void {
    if (!snap || record.snapReported || session.traits.has(MoveTraits.FAST_TURNS)) return
    record.snapReported = true
    const time = snap.beats === 1 ? 'a beat' : `${snap.beats} beats`
    this.warn(session, WarningKinds.SNAP, record.dancer, `snapped around ${Math.round(snap.degrees)}° within ${time}`)
  }

  private trackSpin(session: MoveSession, record: DancerRecord, plan: TurnPlan): void {
    if (plan.fullTurn) {
      record.runDegrees = 0
      return
    }
    if (plan.degrees < DEGREE_TOLERANCE) return
    if (plan.direction !== record.runDirection) {
      record.runDirection = plan.direction
      record.runDegrees = 0
    }
    record.runDegrees += plan.degrees

    const isExpected = session.traits.has(MoveTraits.SPINS) && plan.degrees < 360 - DEGREE_TOLERANCE
    if (record.runDegrees < 360 - DEGREE_TOLERANCE || isExpected || record.spinReported) return
    record.spinReported = true
    this.warn(
      session,
      WarningKinds.FULL_SPIN,
      record.dancer,
      `turned ${plan.direction} ${Math.round(record.runDegrees)}° without stopping`,
    )
  }

  private checkDrift(session: MoveSession, record: DancerRecord, getSpot: SpotLookup): void {
    if (session.traits.has(MoveTraits.LEAVES_SPOT)) return
    const drift = driftFromSpot(record.dancer, getSpot)
    if (!drift) return
    const distance = Math.hypot(drift.x, drift.y)
    if (distance <= PIXEL_TOLERANCE) return
    // Off the spots already, or in the place of someone who was
    const { currentNamedPosition } = record.dancer
    const before = [...session.records.values()].find(({ startSpot }) => startSpot === currentNamedPosition)
    for (const someone of [record, before]) {
      const start = someone?.startDrift
      if (start && Math.hypot(drift.x - start.x, drift.y - start.y) <= PIXEL_TOLERANCE) return
    }
    // As far from the new spot as they were from the last one, but in another direction, after circling
    const { startDrift, startSpot } = record
    const hasMovedOn = startSpot !== currentNamedPosition
    if (hasMovedOn && startDrift && Math.abs(distance - Math.hypot(startDrift.x, startDrift.y)) <= PIXEL_TOLERANCE) return
    this.warn(
      session,
      WarningKinds.OFF_SPOT,
      record.dancer,
      `ended ${Math.round(distance)}px away from ${record.dancer.currentNamedPosition}`,
    )
  }

  private warn(session: MoveSession, kind: WarningKind, dancer: Dancer, detail: string): void {
    this.emit({ kind, dancer, move: session.label, message: `${session.label}: ${dancer.role} ${detail}` })
  }

  private emit(warning: DanceWarning): void {
    for (const listener of this.listeners) listener(warning)
  }
}

export const danceMonitor = new DanceMonitor()
