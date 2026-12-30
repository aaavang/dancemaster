import { describe, it, expect } from 'vitest'
import { collectWarnings, play, setUpDance } from '../helpers/danceFloor'
import { Formations, Positions, Relationships } from '../../src/enums'
import * as M from '../../src/moves'
import type { Dancer, Formation, MoveFunction, Relationship } from '../../src/types'

/** Ways to get somewhere else, or to look somewhere else, before a move */
const BEFORE: Record<string, MoveFunction[]> = {
  'at home': [],
  'after advancing': [M.advance],
  'facing their partner': [M.quarterTurnIn],
  'facing out': [M.allTurnAround],
  'after a sidestep': [M.sidestepOneWayRight],
  'after turning and advancing': [M.quarterTurnRight, M.advance],
  'in their partner\'s place': [M.switchWithPartner],
  'in the next place, facing their partner': [M.switchWithPartner, M.quarterTurnIn, M.switchWithCorner],
}

/** Everyone finishes where they started */
const STAYS = {
  singleThreeToTheRight: M.singleThreeToTheRight,
  twoThreesToTheRight: M.twoThreesToTheRight,
  standStill: M.standStill,
  quarterTurnIn: M.quarterTurnIn,
  allTurnAround: M.allTurnAround,
  faceCenter: M.faceCenter,
  faceCurrentPartner: M.faceCurrentPartner,
  faceCurrentCorner: M.faceCurrentCorner,
  faceOwnPartner: M.faceOwnPartner,
  advanceAndRetire: M.advanceAndRetire,
  sidestepRight: M.sidestepRight,
  swingPartner: () => M.swingPartner(),
  longSwingCorner: M.longSwingCorner,
  turnPartnerOnceByTheRight: M.turnPartnerOnceByTheRight,
  turnPartnerOnceByTheLeft: M.turnPartnerOnceByTheLeft,
  turnCornerOnceByTheRight: M.turnCornerOnceByTheRight,
  turnCornerOnceByTheLeft: M.turnCornerOnceByTheLeft,
  linkRightArmsWithPartnerOnce: M.linkRightArmsWithPartnerOnce,
  sides: M.sides,
}
/** Everyone finishes where their partner or corner started */
const SWAPS: Record<string, [MoveFunction, Relationship]> = {
  switchWithPartner: [() => M.switchWithPartner(), Relationships.PARTNER],
  swingToPartnersPlace: [M.swingToPartnersPlace, Relationships.PARTNER],
  turnPartnerHalfwayByTheRight: [() => M.turnPartnerHalfwayByTheRight(), Relationships.PARTNER],
  linkLeftArmsHalfway: [M.linkLeftArmsHalfway, Relationships.PARTNER],
  pullByPartner: [() => M.pullByPartner(), Relationships.PARTNER],
  switchWithCorner: [() => M.switchWithCorner(), Relationships.CORNER],
  turnCornerHalfwayByTheRight: [() => M.turnCornerHalfwayByTheRight(), Relationships.CORNER],
  turnCornerHalfwayByTheLeft: [() => M.turnCornerHalfwayByTheLeft(), Relationships.CORNER],
}

const FORMATIONS: Formation[] = [Formations.EIGHT_HAND_SQUARE, Formations.TWO_FACING_TWO]
const cases = FORMATIONS.flatMap((formation) => Object.keys(BEFORE).map((before) => ({ formation, before })))
const stays = Object.entries(STAYS).flatMap(([name, move]) => cases.map((where) => ({ name, move, ...where })))
const swaps = Object.entries(SWAPS).flatMap(([name, [move, other]]) => cases.map((where) => ({ name, move, other, ...where })))

const getReady = async (formation: Formation, before: string) => {
  const danceMaster = setUpDance(formation)
  for (const move of BEFORE[before]) await play(danceMaster.performMove(move))
  const dancers = Object.values(danceMaster.state.dancers)
  return { danceMaster, dancers, starts: dancers.map(M.poseOf), spots: dancers.map(M.spotOf) }
}

describe('basic moves work from wherever dancers are, whichever way they face', () => {
  it.each(stays)('$name $before in $formation', async ({ move, formation, before }) => {
    const { danceMaster, dancers, starts, spots } = await getReady(formation, before)
    expect(await collectWarnings(danceMaster, [move])).toEqual([])
    dancers.forEach((dancer, i) => {
      expect(M.distanceBetween(M.poseOf(dancer), starts[i]), dancer.role).toBeLessThan(2)
      expect(M.spotOf(dancer)).toBe(spots[i])
    })
  })

  it.each(swaps)('$name $before in $formation', async ({ move, other, formation, before }) => {
    const { danceMaster, dancers, starts, spots } = await getReady(formation, before)
    const others = dancers.map((dancer) => spots.indexOf(M.relatedSpot(dancer, other)))
    expect(await collectWarnings(danceMaster, [move])).toEqual([])
    dancers.forEach((dancer, i) => {
      expect(M.distanceBetween(M.poseOf(dancer), starts[others[i]]), dancer.role).toBeLessThan(2)
      expect(M.spotOf(dancer)).toBe(spots[others[i]])
    })
    // Doing it again brings everyone back
    expect(await collectWarnings(danceMaster, [move])).toEqual([])
    dancers.forEach((dancer, i) => {
      expect(M.distanceBetween(M.poseOf(dancer), starts[i]), dancer.role).toBeLessThan(2)
    })
  })

  it('comes home by retiring after swinging further in', async () => {
    const { danceMaster, dancers } = await getReady(Formations.EIGHT_HAND_SQUARE, 'after advancing')
    await play(danceMaster.performMove(() => M.swingPartner()))
    await play(danceMaster.performMove(M.faceCenter))
    expect(await collectWarnings(danceMaster, [M.retire])).toEqual([])
    for (const dancer of dancers) expect(M.distanceBetween(M.poseOf(dancer), M.placeOf(dancer))).toBeLessThan(2)
  })

  it.each(FORMATIONS)('circles at the size the circle has after advancing, and retires onto the spots in %s', async (formation) => {
    const { danceMaster, dancers } = await getReady(formation, 'after advancing')
    const { setCenter } = M.positionManager
    const radius = M.distanceBetween(M.poseOf(dancers[0]), setCenter)
    expect(await collectWarnings(danceMaster, [M.quarterCircleLeft])).toEqual([])
    for (const dancer of dancers) expect(M.distanceBetween(M.poseOf(dancer), setCenter)).toBeCloseTo(radius, 0)
    expect(await collectWarnings(danceMaster, [M.twoThreesToTheLeft, M.retire])).toEqual([])
    for (const dancer of dancers) {
      expect(dancer.currentNamedPosition).not.toBe(dancer.role)
      expect(M.distanceBetween(M.poseOf(dancer), M.placeOf(dancer))).toBeLessThan(2)
    }
    expect(await collectWarnings(danceMaster, [M.quarterCircleRight])).toEqual([])
    for (const dancer of dancers) expect(dancer.currentNamedPosition).toBe(dancer.role)
  })

  describe('couples going around the set', () => {
    const { EIGHT_HAND_SQUARE, TWO_FACING_TWO } = Formations
    const HOUSES: Record<string, MoveFunction> = {
      aroundTheHouse: M.aroundTheHouse,
      seeSaw: M.seeSaw,
      quarterHouseRight: M.quarterHouseRight,
      quarterHouseLeft: M.quarterHouseLeft,
    }
    const LEADS: Record<string, MoveFunction> = {
      leadAround: M.leadAround,
      leadAroundAndReturn: M.leadAroundAndReturn,
      leadAroundAndSwingHome: M.leadAroundAndSwingHome,
      leadHalfwayAround: M.leadHalfwayAround,
    }

    /** Dance it without warnings, and return where everyone started and how close anyone got to someone else */
    const goAround = async (formation: Formation, before: string, move: MoveFunction) => {
      const { danceMaster, dancers, starts, spots } = await getReady(formation, before)
      const distanceIn = (points: { x: number; y: number }[]) =>
        points.map((point) => M.distanceBetween(point, M.positionManager.setCenter))
      let closest = Infinity
      const warnings = await collectWarnings(danceMaster, [move], undefined, () => {
        const poses = dancers.map(M.poseOf)
        poses.forEach((a, i) => poses.slice(i + 1).forEach((b) => { closest = Math.min(closest, M.distanceBetween(a, b)) }))
      })
      expect(warnings).toEqual([])
      return { dancers, starts, spots, closest, distanceIn }
    }

    const houses = Object.entries(HOUSES).flatMap(([name, move]) =>
      Object.keys(BEFORE).map((before) => ({ name, move, before })))
    it.each(houses)('$name $before, keeping the size of the set', async ({ move, before }) => {
      const { dancers, starts, closest, distanceIn } = await goAround(EIGHT_HAND_SQUARE, before, move)
      expect(closest).toBeGreaterThan(75)
      const [from, to] = [distanceIn(starts), distanceIn(dancers.map(M.poseOf))]
      to.forEach((distance, i) => expect(distance).toBeCloseTo(from[i], 0))
    })

    const leads = [EIGHT_HAND_SQUARE, TWO_FACING_TWO].flatMap((formation) =>
      Object.entries(LEADS).flatMap(([name, move]) => Object.keys(BEFORE).map((before) => ({ name, move, before, formation }))))
    it.each(leads)('$name $before in $formation', async ({ name, move, before, formation }) => {
      const { dancers, starts, spots, closest } = await goAround(formation, before, move)
      expect(closest).toBeGreaterThan(75)
      if (name === 'leadHalfwayAround') return
      // Couples come back to the two places they started from
      dancers.forEach((dancer) => {
        const place = spots.indexOf(M.spotOf(dancer))
        expect(M.distanceBetween(M.poseOf(dancer), starts[place]), dancer.role).toBeLessThan(2)
      })
    })

    it('moves out to the spots first when there is no room to go around the house', async () => {
      const { dancers, closest } = await goAround(TWO_FACING_TWO, 'after advancing', M.aroundTheHouse)
      expect(closest).toBeGreaterThan(75)
      for (const dancer of dancers) expect(M.distanceBetween(M.poseOf(dancer), M.placeOf(dancer))).toBeLessThan(2)
    })

    it('puts the lead back on the left of a couple who had switched, wherever they are', async () => {
      const danceMaster = setUpDance(EIGHT_HAND_SQUARE)
      for (const move of [M.quarterHouseRight, () => M.switchWithPartner(), M.leadAround]) await play(danceMaster.performMove(move))
      for (const dancer of Object.values(danceMaster.state.dancers)) {
        expect(dancer.currentNamedPosition).not.toBe(dancer.role)
        expect(danceMaster.isLead(dancer.currentNamedPosition)).toBe(danceMaster.isLead(dancer.role))
      }
    })
  })

  it('tells your current partner from your own after changing partners', async () => {
    const lookedAt = async (move: MoveFunction) => {
      const danceMaster = setUpDance(Formations.EIGHT_HAND_SQUARE)
      for (const earlier of [() => M.switchWithCorner(), M.advance, move]) await play(danceMaster.performMove(earlier))
      const lead = danceMaster.state.dancers[Positions.FIRST_TOP_LEAD]
      const isAhead = (other: Dancer) => {
        const { degrees } = M.shortestTurn(lead.arrowAngle, M.headingBetween(M.poseOf(lead), M.poseOf(other)))
        return Math.min(degrees, 360 - degrees) < 1
      }
      return Object.values(danceMaster.state.dancers).filter((other) => other !== lead && isAhead(other)).map(({ role }) => role)
    }
    expect(await lookedAt(M.faceCurrentPartner)).toEqual([Positions.SECOND_TOP_FOLLOW])
    expect(await lookedAt(M.faceOwnPartner)).toEqual([Positions.FIRST_TOP_FOLLOW])
  })

  it('faces the actual person when partners are further apart than usual', async () => {
    const { danceMaster, dancers } = await getReady(Formations.EIGHT_HAND_SQUARE, 'at home')
    await play(danceMaster.performMove(M.leadsSidestepOneWayLeft))
    await play(danceMaster.performMove(M.leadsAdvanceToInnerCircle))
    await play(danceMaster.performMove(M.faceCurrentPartner))
    for (const dancer of dancers) {
      const partner = M.dancerOn(M.relatedSpot(dancer, Relationships.PARTNER))
      const wanted = M.headingBetween(M.poseOf(dancer), M.poseOf(partner))
      expect(M.shortestTurn(dancer.arrowAngle, wanted).degrees % 360).toBeLessThan(1)
    }
  })
})
