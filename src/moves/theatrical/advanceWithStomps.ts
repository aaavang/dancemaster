import anime from 'animejs'
import { BEATS, Formations, Role, StepDirections } from '../../enums'
import { step } from '../core/actions'
import { declareFormation } from '../core/defineMove'
import { isActive } from '../core/isActive'
import { perform } from '../core/perform'
import { getDanceMaster } from '../core/registry'
import { addPulse } from './pulse'
import { stompSound } from './sounds'
import type { RoleName } from '../../types'

const STOMP_ADVANCE_DISTANCE = 120

const advanceWithStomps = (whosActive: RoleName): Promise<void> => {
  // Stomps on counts 1 and 3
  const stomp = {
    begin: () => {
      stompSound.currentTime = 0
      stompSound.play().catch(() => {})
    },
  }
  const stomps = anime.timeline({ duration: BEATS, autoplay: false }).add(stomp).add({}).add(stomp)

  const pulses = Object.values(getDanceMaster().state.dancers)
    .filter((dancer) => isActive(dancer, whosActive))
    .map((dancer) => {
      // Pulse the arrow, so the scaling doesn't conflict with the dancer's movement
      const pulse = anime.timeline({ duration: 0.25 * BEATS, autoplay: false })
      addPulse(pulse, dancer.arrowId) // count 1
      for (let i = 0; i < 4; i++) pulse.add({ targets: dancer.arrowId }) // count 2
      addPulse(pulse, dancer.arrowId) // count 3
      return pulse
    })

  return perform(
    [
      step(StepDirections.FORWARD, STOMP_ADVANCE_DISTANCE, { beats: 4 }),
      step(StepDirections.BACK, STOMP_ADVANCE_DISTANCE, { beats: 2 }),
    ],
    {
      title: whosActive === Role.LEAD ? 'Leads Advance' : 'Follows Advance',
      whosActive,
      alongside: [stomps, ...pulses],
    },
  )
}

export const leadsAdvanceWithStomps = (): Promise<void> => advanceWithStomps(Role.LEAD)
export const followsAdvanceWithStomps = (): Promise<void> => advanceWithStomps(Role.FOLLOW)

declareFormation(
  [leadsAdvanceWithStomps, followsAdvanceWithStomps],
  Formations.EIGHT_HAND_SQUARE,
  Formations.TWO_FACING_TWO,
  Formations.FOUR_FACING_FOUR,
  Formations.TWO_COUPLE_LINES,
  Formations.THREE_COUPLE_LINES,
  Formations.FIVE_COUPLE_LINES,
  Formations.SIX_COUPLE_LINES,
  Formations.ALTERNATING_LINES,
  Formations.SIX_COUPLE_RING,
  Formations.EIGHT_COUPLE_RING,
)
