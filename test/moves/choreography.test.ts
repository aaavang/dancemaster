import { describe, it, expect } from 'vitest'
import { measureRotation, play, setUpDance } from '../helpers/danceFloor'
import { EndFacing, Formations, Positions, Relationships, Turns, Role } from '../../src/enums'
import * as M from '../../src/moves'
import type { Dancer, Formation, MoveFunction, Position } from '../../src/types'

const { EIGHT_HAND_SQUARE, SIX_COUPLE_RING } = Formations
const LEAD = Positions.FIRST_TOP_LEAD
const FOLLOW = Positions.FIRST_TOP_FOLLOW

describe('choreography', () => {
  it('does not move dancers who already face their partner', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    await play(dm.performMove(M.faceCurrentPartner))
    expect(new Set(Object.values(await measureRotation(dm, M.faceCurrentPartner)))).toEqual(new Set([0]))
  })

  it('keeps turning left through repeated left quarter houses', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    for (let i = 0; i < 3; i++) {
      for (const net of Object.values(await measureRotation(dm, M.quarterHouseLeft))) expect(net).toBeLessThan(0)
    }
  })

  it('advances in the direction each dancer is facing', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const furthest = async () => {
      let y = 0
      await play(dm.performMove(M.advanceAndRetire), () => {
        const current = dm.state.dancers[LEAD].getTranslation().y
        if (Math.abs(current) > Math.abs(y)) y = current
      })
      return y
    }
    expect(await furthest()).toBeGreaterThan(40)
    await play(dm.performMove(M.allTurnAround))
    expect(await furthest()).toBeLessThan(-40)
    expect(dm.state.dancers[LEAD].getTranslation().y).toBeCloseTo(0)
  })

  it('means the same dancers by "leads" after partners switch places', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    await play(dm.performMove(M.switchWithPartner))
    const net = await measureRotation(dm, M.leadsTurnAround)
    expect(net[LEAD]).toBe(180)
    expect(net[FOLLOW]).toBe(0)
  })

  it('ends a reverse chain facing your partner', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    await play(dm.performMove(M.reverseHalfChain))
    const [lead, follow] = [dm.state.dancers[LEAD], dm.state.dancers[FOLLOW]]
    expect(lead.arrowAngle).toBeCloseTo(M.headingToward(dm.state, lead, follow.currentNamedPosition))
  })

  it.each([
    ['tops', M.threadTheNeedleThroughTops, -360],
    ['sides', M.threadTheNeedleThroughSides, 360],
  ])('turns everyone the same way round when threading the needle through the %s', async (_, move, expected) => {
    const net = Object.values(await measureRotation(setUpDance(EIGHT_HAND_SQUARE), move))
    expect(net.filter((degrees) => degrees !== 0)).toEqual(Array(6).fill(expected))
  })

  it.each<[string, MoveFunction]>([
    ['leading around', M.leadAround],
    ['leading around and returning', M.leadAroundAndReturn],
  ])('knows dancers are home after %s', async (_, move) => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    await play(dm.performMove(M.switchWithPartner))
    await play(dm.performMove(move))
    for (const dancer of Object.values(dm.state.dancers)) expect(dancer.currentNamedPosition).toBe(dancer.role)
  })

  // Where the first top lead finishes, starting from home facing the center
  it.each<[string, MoveFunction, Position, number, number]>([
    ['turnPartnerHalfwayByTheRight', M.turnPartnerHalfwayByTheRight, FOLLOW, 270, 270],
    ['turnPartnerHalfwayByTheLeft', M.turnPartnerHalfwayByTheLeft, FOLLOW, 270, -90],
    ['turnPartnerHalfwayByTheRightEndFacingCenter', M.turnPartnerHalfwayByTheRightEndFacingCenter, FOLLOW, 0, 360],
    ['turnCornerHalfwayByTheRight', M.turnCornerHalfwayByTheRight, Positions.FIRST_SIDE_FOLLOW, 135, 135],
    ['swingPartner', M.swingPartner, LEAD, 90, 810],
    ['swingToPartnersPlace', M.swingToPartnersPlace, FOLLOW, 270, 630],
    ['linkRightArmsHalfway', M.linkRightArmsHalfway, FOLLOW, 270, 270],
    ['linkRightArmsHalfwayEndFacingCenter', M.linkRightArmsHalfwayEndFacingCenter, FOLLOW, 0, 360],
    ['turnPartnerOnceByTheRight', M.turnPartnerOnceByTheRight, LEAD, 0, 360],
    ['turnCornerOnceByTheRight', M.turnCornerOnceByTheRight, LEAD, 90, 90],
    ['topCouplesCrossOver', M.topCouplesCrossOver, Positions.SECOND_TOP_LEAD, 180, -180],
    ['quarterCircleLeft', M.quarterCircleLeft, Positions.FIRST_SIDE_LEAD, 90, 90],
    ['quarterCircleRight', M.quarterCircleRight, Positions.SECOND_SIDE_LEAD, 270, -90],
    ['circleLeftHalfway', M.circleLeftHalfway, Positions.SECOND_TOP_LEAD, 180, 180],
    ['leadsFastInnerCircleLeft', M.leadsFastInnerCircleLeft, LEAD, 0, 360],
    ['quarterHouseRight', M.quarterHouseRight, Positions.SECOND_SIDE_LEAD, 0, 360],
    ['aroundTheHouse', M.aroundTheHouse, LEAD, 90, 1170],
    ['seeSaw', M.seeSaw, LEAD, 0, -1080],
    ['leadAround', M.leadAround, LEAD, 0, -360],
    ['leadAroundAndReturn', M.leadAroundAndReturn, LEAD, 0, 360],
    ['halfChain', M.halfChain, Positions.SECOND_TOP_LEAD, 270, -90],
    ['leadsChangeWithNextCouple', M.leadsChangeWithNextCouple, Positions.FIRST_SIDE_LEAD, 90, 90],
  ])('%s', async (_, move, spot, heading, turned) => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const net = await measureRotation(dm, move)
    const lead = dm.state.dancers[LEAD]
    const [home, end] = [LEAD, spot].map((name) => M.positionManager.get(EIGHT_HAND_SQUARE, name))
    expect(lead.currentNamedPosition).toBe(spot)
    expect(lead.getTranslation().x).toBeCloseTo(end.x - home.x)
    expect(lead.getTranslation().y).toBeCloseTo(end.y - home.y)
    expect(M.normalizeHeading(lead.arrowAngle)).toBeCloseTo(heading)
    expect(net[LEAD]).toBe(turned)
  })

  type Pair = [Dancer, Dancer]

  const arePartners = (dm: ReturnType<typeof setUpDance>, [a, b]: Pair) =>
    dm.getPositionNameFromRelationship(a.role, Relationships.PARTNER) === b.role

  /** The closest any two dancers get to each other during a move, in pixels, or only the pairs that count */
  const closestApproach = async (
    dm: ReturnType<typeof setUpDance>,
    move: MoveFunction,
    counts: (pair: Pair) => boolean = () => true,
  ) => {
    const dancers = Object.values(dm.state.dancers)
    let closest = Infinity
    await play(dm.performMove(move), () => {
      const points = dancers.map((dancer) => {
        const home = M.positionManager.get(dm.state.formation, dancer.role)
        const { x, y } = dancer.getTranslation()
        return { x: home.x + x, y: home.y + y }
      })
      points.forEach((a, i) => points.slice(i + 1).forEach((b, j) => {
        if (counts([dancers[i], dancers[i + 1 + j]])) closest = Math.min(closest, Math.hypot(a.x - b.x, a.y - b.y))
      }))
    })
    return closest
  }

  it.each<[string, MoveFunction, number]>([
    ['swinging', M.swingPartner, 145],
    ['going around the house', M.aroundTheHouse, 100],
    ['the tops cross over', M.topCouplesCrossOver, 75],
    ['the sides cross over', M.sideCouplesCrossOver, 75],
    ['tops and sides take turns to advance', M.topsAndSidesAdvanceAndRetire, 85],
    ['sidestepping past your partner', M.switchWithPartner, 75],
    ['circling inside the others', M.leadsInnerQuarterCircleLeft, 85],
    ['circling all the way around inside the others', M.followsFastInnerCircleLeft, 85],
    ['the leads change with the next couple', M.leadsChangeWithNextCouple, 70],
    ['the follows change with the next couple', M.followsChangeWithNextCouple, 70],
    ['the tops dance around each other', M.topsDanceAround, 85],
    ['the sides dance around each other', M.sidesDanceAround, 85],
    ['dancing the ladies\' chain', M.topsLadiesChain, 95],
    ['dancing the double quarter chain', M.doubleQuarterChain, 140],
    ['dancing extended sides', M.extendedSides, 75],
    ['leading around and swinging home', M.leadAroundAndSwingHome, 85],
    ['skipping across', M.skipAcross, 85],
    ['standing back to back', M.backToBack, 75],
    ['dancing around the couple on the left', M.topsDanceAroundCoupleOnLeft, 85],
    ['dancing around the couple on the right', M.topsDanceAroundCoupleOnRight, 85],
    ['couples change places', M.couplesChangePlacesTopsRight, 75],
    ['putting hands across', M.followsHandsAcross, 100],
    ['the follows lead their partners around', M.followsWheelWithPartner, 90],
    ['the leads lead their partners around', M.leadsWheelWithPartner, 90],
    ['the leads interlace', M.leadsInterlace, 80],
    ['the follows interlace', M.followsInterlace, 80],
    ['the top leads dance a figure of eight', M.topLeadsFigureOfEight, 75],
    ['the tops circle back to back', M.topsCircleBackToBack, 80],
    ['all four leads skip across together', M.skipAcrossTogether, 75],
    ['setting all round', M.setAllRound, 140],
    ['swinging into line', M.swingIntoLine, 75],
    ['the tops give right hands to the opposite follow', M.topsRightHandToOpposite, 75],
    ['a couple sidesteps in and circles', M.firstTopsSidestepInAndCircle, 85],
    ['a couple circles and crosses', M.firstTopsCircleAndCross, 74],
  ])('keeps dancers apart while %s', async (_, move, distance) => {
    expect(await closestApproach(setUpDance(EIGHT_HAND_SQUARE), move)).toBeGreaterThan(distance)
  })

  it.each<[string, MoveFunction, Position, Position]>([
    ['right', M.quarterHouseRight, LEAD, FOLLOW],
    ['left', M.quarterHouseLeft, FOLLOW, LEAD],
  ])('swings one partner at a time past the other in a quarter house %s', async (_, move, first, second) => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const at = (role: Position) => dm.state.dancers[role].getTranslation()
    const path: { first: { x: number; y: number }; second: { x: number; y: number } }[] = []
    await play(dm.performMove(move), () => path.push({ first: at(first), second: at(second) }))
    const isMoving = (role: 'first' | 'second', i: number) =>
      Math.hypot(path[i][role].x - path[i - 1][role].x, path[i][role].y - path[i - 1][role].y) > 0.01
    const steps = path.slice(1).map((_, i) => ({ first: isMoving('first', i + 1), second: isMoving('second', i + 1) }))
    // At most the one frame where they swap over
    expect(steps.filter((step) => step.first && step.second).length).toBeLessThanOrEqual(1)
    expect(steps.findIndex((step) => step.first)).toBeLessThan(steps.findIndex((step) => step.second))
    expect(steps.filter((step) => step.first).length).toBeGreaterThan(30)
    expect(steps.filter((step) => step.second).length).toBeGreaterThan(30)
  })

  /** Where two dancers are on the floor in every frame of a move, and which way the first one faces */
  const trackPair = async (dm: ReturnType<typeof setUpDance>, move: MoveFunction, roles: [Position, Position]) => {
    const [a, b] = roles.map((role) => dm.state.dancers[role])
    const at = (dancer: typeof a) => {
      const home = M.positionManager.get(dm.state.formation, dancer.role)
      const { x, y } = dancer.getTranslation()
      return { x: home.x + x, y: home.y + y }
    }
    const frames: { a: { x: number; y: number }; b: { x: number; y: number }; angle: number }[] = []
    await play(dm.performMove(move), () => frames.push({ a: at(a), b: at(b), angle: a.arrowAngle }))
    return frames
  }
  /** How far one point is to the right of another, for someone looking along a heading */
  const toTheRight = (from: { x: number; y: number }, to: { x: number; y: number }, heading: number) => {
    const right = M.forwardOffset(heading + 90, 1)
    return (to.x - from.x) * right.x + (to.y - from.y) * right.y
  }

  it.each<[string, MoveFunction, Position, number]>([
    ['right shoulders with your partner', M.pullByPartner, FOLLOW, 1],
    ['right shoulders with your corner', M.pullByCorner, Positions.FIRST_SIDE_FOLLOW, 1],
    ['left shoulders by the left', () => M.pullByPartner(Turns.LEFT), FOLLOW, -1],
  ])('pulls by passing %s', async (_, move, other, side) => {
    const frames = await trackPair(setUpDance(EIGHT_HAND_SQUARE), move, [LEAD, other])
    const heading = M.headingBetween(frames[0].a, frames.at(-1)!.a)
    const { a, b } = frames[Math.floor(frames.length / 2)]
    expect(toTheRight(a, b, heading) * side).toBeGreaterThan(10)
  })

  it.each<[string, MoveFunction, Position, Position, number]>([
    ['right shoulders when the top leads cross by the right', M.topLeadsCrossByTheRight, LEAD, Positions.SECOND_TOP_LEAD, 1],
    ['left shoulders when the top leads cross by the left', M.topLeadsCrossByTheLeft, LEAD, Positions.SECOND_TOP_LEAD, -1],
    ['right shoulders when the leads change places', M.leadsChangeWithNextCouple, LEAD, Positions.FIRST_SIDE_LEAD, 1],
    ['left shoulders when the follows change places', M.followsChangeWithNextCouple, FOLLOW, Positions.FIRST_SIDE_FOLLOW, -1],
  ])('passes %s', async (_, move, one, other, side) => {
    const frames = await trackPair(setUpDance(EIGHT_HAND_SQUARE), move, [one, other])
    const heading = M.headingBetween(frames[0].a, frames.at(-1)!.a)
    const { a, b } = frames[Math.floor(frames.length / 2)]
    expect(toTheRight(a, b, heading) * side).toBeGreaterThan(10)
  })

  it.each<[string, MoveFunction]>([
    ['the double quarter chain', M.doubleQuarterChain],
    ['the tops\' ladies\' chain', M.topsLadiesChain],
    ['the sides\' ladies\' chain', M.sidesLadiesChain],
    ['the tops dancing around each other', M.topsDanceAround],
    ['the sides dancing around each other', M.sidesDanceAround],
    ['leading around and swinging home', M.leadAroundAndSwingHome],
    ['skipping across', M.skipAcross],
    ['the return chain', M.returnChain],
    ['extended sides in reel time', M.extendedSidesInReelTime],
    ['back to back', M.backToBack],
    ['hands across', M.leadsHandsAcross],
    ['the leads interlacing', M.leadsInterlace],
    ['a figure of eight', M.sideLeadsFigureOfEight],
    ['circling back to back', M.sidesCircleBackToBack],
    ['skipping across together', M.skipAcrossTogether],
    ['setting all round', M.setAllRound],
    ['swinging into line', M.swingIntoLine],
    ['right hands to the opposite follow', M.sidesRightHandToOpposite],
    ['sidestepping in and circling', M.secondSidesSidestepInAndCircle],
    ['circling and crossing', M.secondSidesCircleAndCross],
    ['going all the way around in couples', async () => {
      for (let i = 0; i < 4; i++) await M.couplesChangePlacesTopsRight()
    }],
    ['extended sides and the chain back', async () => { await M.extendedSides(); await M.chainBackToPartner() }],
  ])('brings everyone home after %s', async (_, move) => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    await play(dm.performMove(move))
    for (const dancer of Object.values(dm.state.dancers)) {
      expect(dancer.currentNamedPosition).toBe(dancer.role)
      expect(dancer.getTranslation().x).toBeCloseTo(0)
      expect(dancer.getTranslation().y).toBeCloseTo(0)
    }
  })

  // Which part of the move is for looking at each other, after turning in and before turning out
  it.each<[string, MoveFunction, Position, number, number]>([
    ['turning your partner halfway', M.turnPartnerHalfwayByTheRight, FOLLOW, 0.77, 1],
    ['turning your partner once', M.turnPartnerOnceByTheRight, FOLLOW, 0.2, 0.4],
    // Until they are nearly facing their partner, who they turn next
    ['turning your corner once', M.turnCornerOnceByTheRight, Positions.FIRST_SIDE_FOLLOW, 0.2, 0.26],
    ['linking arms', M.linkLeftArmsHalfway, FOLLOW, 0.77, 1],
    ['swinging', M.swingPartner, FOLLOW, 0.26, 1],
    ['swinging to face the center', M.swingPartnerEndFacingCenter, FOLLOW, 0.26, 0.6],
    ['swinging to each other\'s places', M.swingToPartnersPlace, FOLLOW, 0.26, 1],
    ['going around the house', M.aroundTheHouse, FOLLOW, 0.13, 1],
    ['going around the house the other way', M.seeSaw, FOLLOW, 0.13, 0.87],
  ])('keeps dancers face to face while %s', async (_, move, other, from, until) => {
    for (const roles of [[LEAD, other], [other, LEAD]] as [Position, Position][]) {
      const frames = await trackPair(setUpDance(EIGHT_HAND_SQUARE), move, roles)
      const facing = frames.slice(Math.ceil(frames.length * from), Math.floor(frames.length * (until - 0.01)))
      expect(facing.length).toBeGreaterThan(5)
      for (const { a, b, angle } of facing) {
        expect(M.shortestTurn(angle, M.headingBetween(a, b)).degrees).toBeLessThan(10)
      }
    }
  })

  it.each<[string, MoveFunction]>([
    ['swinging', M.swingPartner],
    ['swinging to each other\'s places', M.swingToPartnersPlace],
    ['the tops dancing around each other', M.topsDanceAround],
    ['going around the house', M.aroundTheHouse],
  ])('turns leads towards their partner at the start of %s', async (_, move) => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const lead = dm.state.dancers[LEAD]
    const angles: number[] = []
    await play(dm.performMove(move), () => angles.push(lead.arrowAngle))
    // They start facing the center, with their partner on their right. This is the first beat.
    for (let i = 1; i < 20; i++) expect(angles[i]).toBeGreaterThan(angles[i - 1])
  })

  /** How someone turns in part of a move, one angle for every frame, 20 to a beat */
  const trackAngles = async (move: MoveFunction, role: Position, [fromBeat, toBeat]: [number, number]) => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const angles: number[] = []
    await play(dm.performMove(move), () => angles.push(dm.state.dancers[role].arrowAngle))
    return angles.slice(fromBeat * 20 + 1, toBeat * 20)
  }

  // Facing the center is 0 for the first tops
  it.each<[string, MoveFunction, Position, [number, number], number]>([
    ['follows look at the next lead in skip across', M.skipAcross, FOLLOW, [23, 26], 315],
    ['follows look at their partner after half a turn with the lead on their right', M.doubleQuarterChain, FOLLOW, [7, 10], 270],
    ['leads look at the next follow after turning their partner', M.doubleQuarterChain, LEAD, [16, 18], 45],
    ['dancers look at their partner after half a turn with their corner', M.turnCornerOnceByTheRight, LEAD, [4, 8], 90],
  ])('has %s, and keep looking', async (_, move, role, beats, heading) => {
    for (const angle of await trackAngles(move, role, beats)) {
      expect(M.shortestTurn(angle, heading).degrees).toBeLessThan(5)
    }
  })

  it('swings every follow all the way around in the flirtation, before the lead moves on', async () => {
    const dm = setUpDance(SIX_COUPLE_RING)
    const { dancers } = dm.state
    const placeOf = (dancer: Dancer) => {
      const { x, y } = M.positionManager.get(SIX_COUPLE_RING, dancer.role)
      const moved = dancer.getTranslation()
      return { x: x + moved.x, y: y + moved.y }
    }
    // How far each lead goes around a follow while they are close enough to hold hands
    const [lead, follow] = [dancers[Positions.COUPLE_1_LEAD], dancers[Positions.COUPLE_2_FOLLOW]]
    let [around, before] = [0, 0]
    await play(dm.performMove(M.flirtation), () => {
      const [a, b] = [placeOf(lead), placeOf(follow)]
      const heading = M.headingBetween(b, a)
      if (Math.hypot(a.x - b.x, a.y - b.y) < 95) {
        const { turn, degrees } = M.shortestTurn(before, heading)
        around += turn === Turns.RIGHT ? degrees : -degrees
      }
      before = heading
    })
    expect(around).toBeGreaterThan(350)
    expect(around).toBeLessThan(450)
  })

  it('never turns anyone back the other way halfway through a turn with their corner', async () => {
    const angles = await trackAngles(M.turnCornerOnceByTheRight, FOLLOW, [2, 8])
    for (let i = 1; i < angles.length; i++) expect(angles[i]).toBeGreaterThan(angles[i - 1] - 0.01)
  })

  it('turns follows over their right shoulder all the way when their partner turns them into place', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const follows = Object.values(dm.state.dancers).filter((dancer) => M.isActive(dancer, Role.FOLLOW))
    const frames: number[][] = []
    await play(dm.performMove(M.backToBack), () => frames.push(follows.map((follow) => follow.arrowAngle)))
    const turning = frames.slice(Math.ceil((frames.length * 3) / 4) + 2)
    for (let i = 1; i < turning.length; i++) {
      follows.forEach((_, f) => expect(turning[i][f]).toBeGreaterThan(turning[i - 1][f] - 0.01))
    }
    expect(turning[turning.length - 1][0] - turning[0][0]).toBeGreaterThan(180)
  })

  it.each<[string, MoveFunction, typeof Role.LEAD | typeof Role.FOLLOW, number, 1 | -1]>([
    ['leads over their left shoulder into the turn with the corner in set all round', M.setAllRound, Role.LEAD, 8, -1],
    ['follows over their right shoulder out of a swing', M.swingPartnerEndFacingCenter, Role.FOLLOW, 6, 1],
    ['follows over their right shoulder out of a turn', M.turnPartnerOnceByTheRight, Role.FOLLOW, 6, 1],
    ['follows over their right shoulder at the end of set all round', M.setAllRound, Role.FOLLOW, 14, 1],
    ['follows over their right shoulder out of dancing around', M.topsDanceAround, Role.FOLLOW, 14, 1],
  ])('turns %s', async (_, move, role, startBeat, direction) => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const dancer = dm.state.dancers[role === Role.LEAD ? LEAD : FOLLOW]
    const angles: number[] = []
    await play(dm.performMove(move), () => angles.push(dancer.arrowAngle))
    // Most of two beats, at 20 frames each
    const turning = angles.slice(startBeat * 20 + 8, startBeat * 20 + 36)
    for (let i = 1; i < turning.length; i++) expect((turning[i] - turning[i - 1]) * direction).toBeGreaterThan(0)
  })

  it('skips straight across to the opposite follow, on to the contrary, and across again to the corner', async () => {
    const at = (spot: Position) => M.positionManager.get(EIGHT_HAND_SQUARE, spot)
    const partnersDuring = [
      { follow: Positions.SECOND_TOP_FOLLOW, turned: 450, direction: -1, beats: [4, 10] },
      { follow: Positions.SECOND_SIDE_FOLLOW, turned: 225, direction: 1, beats: [10, 16] },
      { follow: Positions.FIRST_SIDE_FOLLOW, turned: 270, direction: -1, beats: [20, 24] },
      { follow: FOLLOW, turned: 315, direction: 1, beats: [27, 32] },
    ]
    for (const { follow, turned, direction, beats: [from, until] } of partnersDuring) {
      const frames = await trackPair(setUpDance(EIGHT_HAND_SQUARE), M.skipAcrossTogether, [LEAD, follow])
      const beat = (n: number) => Math.min(frames.length - 1, Math.round((frames.length * n) / 32))
      const turning = frames.slice(beat(from), beat(until) + 1)
      let around = 0
      turning.slice(1).forEach(({ a, b }, i) => {
        const change = M.headingBetween(b, a) - M.headingBetween(turning[i].b, turning[i].a)
        around += change - 360 * Math.round(change / 360)
      })
      expect(Math.abs(around * direction - turned)).toBeLessThan(15)
      // Straight across, so never off to the side
      for (const { a } of frames.slice(0, beat(4))) expect(a.x).toBeCloseTo(at(LEAD).x, 0)
      for (const [n, spot, lookingAt] of [
        [10, Positions.SECOND_TOP_LEAD, Positions.SECOND_SIDE_FOLLOW],
        [16, Positions.SECOND_SIDE_LEAD, Positions.FIRST_SIDE_FOLLOW],
      ] as const) {
        const { a, angle } = frames[beat(n)]
        expect(Math.hypot(a.x - at(spot).x, a.y - at(spot).y)).toBeLessThan(10)
        expect(M.shortestTurn(angle, M.headingBetween(at(spot), at(lookingAt))).degrees).toBeLessThan(15)
      }
    }
  })

  it.each<[string, MoveFunction, number, number, number]>([
    ['skipping across to the opposite follow', M.skipAcrossTogether, 32, 4, 10],
    ['skipping across to the corner', M.skipAcrossTogether, 32, 20, 24],
    ['a turn in the ladies\' chain', M.topsLadiesChain, 16, 5.5, 8],
  ])('keeps everyone turning over the left shoulder until the end of a turn by the left when %s', async (_, move, beats, from, until) => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const dancers = [LEAD, FOLLOW].map((role) => dm.state.dancers[role])
    const frames: number[][] = []
    await play(dm.performMove(move), () => frames.push(dancers.map((dancer) => dancer.arrowAngle)))
    const at = (beat: number) => Math.round((frames.length * beat) / beats)
    const turning = frames.slice(at(from) + 4, at(until) - 4)
    for (let i = 1; i < turning.length; i++) {
      dancers.forEach((_, d) => expect(turning[i][d]).toBeLessThan(turning[i - 1][d] + 0.01))
    }
  })

  it.each<[string, Position, Position]>([
    ['leads', LEAD, Positions.SECOND_SIDE_FOLLOW],
    ['follows', FOLLOW, Positions.FIRST_SIDE_LEAD],
  ])('has %s look at who they turn next for the last part of the first turn when skipping across', async (_, one, next) => {
    const frames = await trackPair(setUpDance(EIGHT_HAND_SQUARE), M.skipAcrossTogether, [one, next])
    // Three quarters of the way around of five, from beat 4 to 10, and then until they turn each other
    const beat = (n: number) => Math.round((frames.length * n) / 32)
    for (const { a, b, angle } of frames.slice(beat(7.6) + 1, beat(10))) {
      expect(M.shortestTurn(angle, M.headingBetween(a, b)).degrees).toBeLessThan(30)
    }
  })

  it('has leads go straight across and back in circle and cross, and roll on into dancing around', async () => {
    const at = (spot: Position) => M.positionManager.get(EIGHT_HAND_SQUARE, spot)
    const frames = await trackPair(setUpDance(EIGHT_HAND_SQUARE), M.firstTopsCircleAndCross, [LEAD, FOLLOW])
    const beat = (n: number) => Math.round((frames.length * n) / 48)
    const across = at(Positions.SECOND_TOP_LEAD)
    for (const { a } of frames.slice(beat(16) + 3, beat(20) - 3)) expect(Math.abs(a.x - at(LEAD).x)).toBeLessThan(10)
    // From the opposite lead's place, already looking at their partner
    for (const { a, angle } of frames.slice(beat(24) + 3, beat(28) - 3)) {
      expect(Math.abs(a.x - across.x)).toBeLessThan(10)
      expect(M.shortestTurn(angle, M.headingBetween(across, at(FOLLOW))).degrees).toBeLessThan(5)
    }
    const turning = frames.slice(beat(28) + 3, beat(40))
    // Without stopping for more than the frame where the dance around takes over
    for (let i = 3; i < turning.length; i++) expect(turning[i].angle).toBeGreaterThan(turning[i - 3].angle)
  })

  it('has the opposite couple stand still until the leading couple have gone around them in circle and cross', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const [lead, follow, ...opposites] = [
      LEAD, FOLLOW, Positions.SECOND_TOP_LEAD, Positions.SECOND_TOP_FOLLOW,
    ].map((role) => dm.state.dancers[role])
    const frames: { ahead: number[]; moved: number[] }[] = []
    const { y } = M.positionManager.get(EIGHT_HAND_SQUARE, Positions.FIRST_TOP_LEAD)
    const opposite = M.positionManager.get(EIGHT_HAND_SQUARE, Positions.SECOND_TOP_LEAD).y
    await play(dm.performMove(M.firstTopsCircleAndCross), () => frames.push({
      ahead: [lead, follow].map((dancer) => Math.abs(dancer.getTranslation().y)),
      moved: opposites.map((dancer) => Math.hypot(dancer.getTranslation().x, dancer.getTranslation().y)),
    }))
    const beat = (n: number) => Math.round((frames.length * n) / 48)
    for (const { moved } of frames.slice(0, beat(6.9))) moved.forEach((distance) => expect(distance).toBeLessThan(1))
    // Both go past the opposite couple's line, and everyone is home after the star
    for (const i of [0, 1]) {
      expect(Math.max(...frames.slice(0, beat(8)).map(({ ahead }) => ahead[i]))).toBeGreaterThan(Math.abs(opposite - y) + 50)
      expect(frames[beat(16)].ahead[i]).toBeLessThan(15)
    }
    frames[beat(15)].moved.forEach((distance) => expect(distance).toBeLessThan(1))
  })

  it('has follows look at their partner before he turns them home after skipping across', async () => {
    const frames = await trackPair(setUpDance(EIGHT_HAND_SQUARE), M.skipAcrossTogether, [FOLLOW, LEAD])
    const turning = frames.slice(Math.round((frames.length * 27) / 32), Math.round((frames.length * 28) / 32))
    for (const { a, b, angle } of turning) {
      expect(M.shortestTurn(angle, M.headingBetween(a, b)).degrees).toBeLessThan(10)
    }
  })

  it('has everyone travel equally far to get back to back', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const dancers = Object.values(dm.state.dancers)
    const frames: { x: number; y: number }[][] = []
    await play(dm.performMove(M.backToBack), () => frames.push(dancers.map((dancer) => dancer.getTranslation())))
    const goingIn = frames.slice(0, Math.floor(frames.length / 4))
    const distances = dancers.map((_, d) =>
      goingIn.slice(1).reduce((sum, frame, i) => sum + Math.hypot(frame[d].x - goingIn[i][d].x, frame[d].y - goingIn[i][d].y), 0),
    )
    expect(Math.max(...distances) / Math.min(...distances)).toBeLessThan(1.1)
  })

  it('turns leads left around the contrary follow, and then right around their partner in back to back', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const leads = Object.values(dm.state.dancers).filter((dancer) => M.isActive(dancer, Role.LEAD))
    const frames: number[][] = []
    await play(dm.performMove(M.backToBack), () => frames.push(leads.map((lead) => lead.arrowAngle)))
    // The follow's turn starts half way through the move, and their partner's after three quarters. At the end of each
    // they turn out to face someone else, so this looks at the first half.
    const framesPerBeat = frames.length / 16
    for (const [startBeat, direction] of [[8, -1], [12, 1]]) {
      const turning = frames.slice(Math.ceil(startBeat * framesPerBeat) + 2, Math.floor((startBeat + 2) * framesPerBeat) - 2)
      expect(turning.length).toBeGreaterThan(20)
      for (let i = 1; i < turning.length; i++) {
        leads.forEach((_, lead) => expect((turning[i][lead] - turning[i - 1][lead]) * direction).toBeGreaterThan(0))
      }
    }
  })

  it.each<[string, MoveFunction, number?]>([
    ['turning your partner once', M.turnPartnerOnceByTheRight],
    ['turning your corner once', M.turnCornerOnceByTheRight],
    // Quick ones where dancers turn towards someone and then keep going the same way
    ['swinging to face the center', M.swingPartnerEndFacingCenter, 140],
    ['turning your partner once in half the time', M.fastTurnPartnerOnceByTheRight, 140],
    ['the double quarter chain', M.doubleQuarterChain, 140],
    ['the chain back to your partner', M.chainBackToPartner, 140],
    ['the ladies\' chain', M.topsLadiesChain, 140],
    ['the tops dancing around each other', M.topsDanceAround],
    ['leading around and swinging home', M.leadAroundAndSwingHome],
  ])('never whips anyone around during %s', async (_, move, limit = 120) => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const dancers = Object.values(dm.state.dancers)
    const frames: number[][] = []
    await play(dm.performMove(move), () => frames.push(dancers.map((dancer) => dancer.arrowAngle)))
    // Degrees turned over 4 frames, which is a fifth of a beat
    let fastest = 0
    for (let i = 4; i < frames.length; i++) {
      dancers.forEach((_, d) => {
        fastest = Math.max(fastest, M.shortestTurn(frames[i - 4][d], frames[i][d]).degrees)
      })
    }
    expect(fastest * 5).toBeLessThan(limit)
  })

  it('sidesteps behind your partner going right, and in front of them going left', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    for (const isLeadBehind of [true, false]) {
      const frames = await trackPair(dm, M.switchWithPartner, [LEAD, FOLLOW])
      const { a, b } = frames[Math.floor(frames.length / 2)]
      // The first tops stand at the top of the screen, so behind is further up
      expect(isLeadBehind ? b.y - a.y : a.y - b.y).toBeGreaterThan(50)
    }
  })

  it('crosses couples over with the leads passing left shoulders', async () => {
    const frames = await trackPair(setUpDance(EIGHT_HAND_SQUARE), M.topCouplesCrossOver, [LEAD, Positions.SECOND_TOP_LEAD])
    const passing = frames.find(({ a, b }) => a.y >= b.y)!
    expect(toTheRight(passing.a, passing.b, 0)).toBeLessThan(-50)
  })

  it('knows who is opposite, and who is in the contrary couple', () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    const pairs = (relationship: typeof Relationships.OPPOSITE | typeof Relationships.CONTRARY) =>
      [LEAD, Positions.SECOND_TOP_LEAD, Positions.FIRST_SIDE_LEAD].map((lead) => {
        const other = dm.getPositionNameFromRelationship(lead, relationship)
        expect(dm.getPositionNameFromRelationship(other, relationship)).toBe(lead)
        return other
      })
    expect(pairs(Relationships.OPPOSITE)).toEqual([
      Positions.SECOND_TOP_FOLLOW, Positions.FIRST_TOP_FOLLOW, Positions.SECOND_SIDE_FOLLOW,
    ])
    expect(pairs(Relationships.CONTRARY)).toEqual([
      Positions.SECOND_SIDE_FOLLOW, Positions.FIRST_SIDE_FOLLOW, Positions.SECOND_TOP_FOLLOW,
    ])
  })

  it('turns dancers by the hand across the set', async () => {
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    const turnOpposite = () =>
      M.turnHalfway(Relationships.OPPOSITE, Turns.RIGHT, { title: 'Turn Opposite', endFacing: EndFacing.OPPOSITE })
    await play(dm.performMove(turnOpposite))
    const lead = dm.state.dancers[LEAD]
    expect(lead.currentNamedPosition).toBe(Positions.SECOND_TOP_FOLLOW)
    expect(M.normalizeHeading(lead.arrowAngle)).toBeCloseTo(180)
  })

  it.each<[string, MoveFunction, [Position, Position], boolean, number]>([
    ['left shoulder from the right-hand place', M.followsCrossOver, [FOLLOW, Positions.SECOND_TOP_FOLLOW], false, -1],
    ['right shoulder from the left-hand place', M.leadsCrossOver, [LEAD, Positions.SECOND_TOP_LEAD], false, 1],
    ['right shoulder when a follow is in the left-hand place', M.followsCrossOver, [FOLLOW, Positions.SECOND_TOP_FOLLOW], true, 1],
    ['left shoulder when a lead is in the right-hand place', M.leadsCrossOver, [LEAD, Positions.SECOND_TOP_LEAD], true, -1],
  ])('crosses over leading with the %s', async (_, move, pair, isSwapped, side) => {
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    if (isSwapped) await play(dm.performMove(M.switchWithPartner))
    const frames = await trackPair(dm, move, pair)
    const { a, b, angle } = frames[Math.floor(frames.length / 2)]
    // The leading shoulder points where the dancer is going
    expect(toTheRight(frames[0].a, frames.at(-1)!.a, angle) * side).toBeGreaterThan(200)
    // and the other dancer is in front of them, not behind
    const ahead = M.forwardOffset(angle, 1)
    expect((b.x - a.x) * ahead.x + (b.y - a.y) * ahead.y).toBeGreaterThan(10)
  })

  it.each([Formations.EIGHT_HAND_SQUARE, Formations.TWO_FACING_TWO])(
    'progresses with 7/8 of an around the house and a slide in %s',
    async (formation) => {
      const record = async (move: MoveFunction) => {
        const dm = setUpDance(formation)
        const lead = dm.state.dancers[LEAD]
        const path: { x: number; y: number }[] = []
        await play(dm.performMove(move), () => path.push(lead.getTranslation()))
        return { dm, path }
      }
      const { path: house } = await record(M.aroundTheHouse)
      const { dm, path } = await record(M.aroundTheHouseToProgress)
      const shared = Math.floor((house.length * 7) / 8) - 5
      for (let i = 0; i < shared; i += 10) {
        expect(path[i].x).toBeCloseTo(house[i].x)
        expect(path[i].y).toBeCloseTo(house[i].y)
      }
      for (const dancer of Object.values(dm.state.dancers)) {
        const partnerSpot = dm.getPositionNameFromRelationship(dancer.role, Relationships.PARTNER)
        expect(dancer.currentNamedPosition).toBe(partnerSpot)
        expect(M.normalizeHeading(dancer.arrowAngle)).toBeCloseTo(
          M.normalizeHeading(M.positionManager.get(formation, partnerSpot).rotation + 180),
        )
      }
    },
  )

  it('slides the leads into place without turning them when progressing', async () => {
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    await play(dm.performMove(M.followsCrossOver))
    await play(dm.performMove(M.leadsCrossOver))
    const leads = [LEAD, Positions.SECOND_TOP_LEAD].map((role) => dm.state.dancers[role])
    const frames: { angle: number; x: number }[][] = []
    await play(dm.performMove(M.aroundTheHouseToProgress), () =>
      frames.push(leads.map((lead) => ({ angle: lead.arrowAngle, x: lead.getTranslation().x }))))
    // The last 2 of 16 beats, leaving out the final tidying of angles back into 0-360
    const slide = frames.slice(Math.ceil((frames.length * 7) / 8) + 2, -3)
    leads.forEach((_, i) => {
      expect(Math.abs(slide.at(-1)![i].x - slide[0][i].x)).toBeGreaterThan(100)
      for (const frame of slide) expect(frame[i].angle).toBeCloseTo(slide[0][i].angle)
    })
  })

  it.each<[string, MoveFunction, Formation, boolean]>([
    ['leading around', M.leadAround, Formations.EIGHT_HAND_SQUARE, false],
    ['leading around', M.leadAround, Formations.EIGHT_HAND_SQUARE, true],
    ['leading around', M.leadAround, Formations.TWO_FACING_TWO, false],
    ['leading around and returning', M.leadAroundAndReturn, Formations.EIGHT_HAND_SQUARE, false],
    ['leading around and returning', M.leadAroundAndReturn, Formations.EIGHT_HAND_SQUARE, true],
    ['leading around and returning', M.leadAroundAndReturn, Formations.TWO_FACING_TWO, false],
  ])('brings partners together while %s, then spaces them out again (%#)', async (_, move, formation, isSwitched) => {
    const dm = setUpDance(formation)
    if (isSwitched) await play(dm.performMove(M.switchWithPartner))
    const distances = (await trackPair(dm, move, [LEAD, FOLLOW])).map(({ a, b }) => Math.hypot(a.x - b.x, a.y - b.y))
    expect(distances[0]).toBeGreaterThan(145)
    expect(distances.at(-1)).toBeCloseTo(150)
    // Never closer than while walking, and no change from when they are lined up until they go home
    expect(Math.min(...distances)).toBeGreaterThan(98)
    const beats = move === M.leadAround ? 16 : 32
    const walking = distances.slice(Math.ceil((distances.length * 2.2) / beats), Math.floor((distances.length * (beats - 2.2)) / beats))
    for (const distance of walking) expect(Math.abs(distance - 100)).toBeLessThan(2)
  })

  it('leads around for 14 beats, turns for 2, returns for 14 and turns into place for 2', async () => {
    const frames = await trackPair(setUpDance(EIGHT_HAND_SQUARE), M.leadAroundAndReturn, [LEAD, FOLLOW])
    const at = (beat: number) => frames[Math.round((frames.length * beat) / 32)]
    const moved = (from: number, to: number) => Math.hypot(at(to).a.x - at(from).a.x, at(to).a.y - at(from).a.y)
    expect(moved(13, 13.8)).toBeGreaterThan(15)
    expect(moved(14.2, 15.8)).toBeLessThan(1)
    expect(at(15.8).angle - at(14.2).angle).toBeGreaterThan(120)
    expect(moved(16.2, 17)).toBeGreaterThan(15)
    // Side by side until the last 2 beats
    const apart = ({ a, b }: (typeof frames)[number]) => Math.hypot(a.x - b.x, a.y - b.y)
    expect(apart(at(29.8))).toBeCloseTo(100, 0)
    expect(apart(at(31))).toBeGreaterThan(110)
  })

  it('keeps couples clear of each other around the house in a two facing two set', async () => {
    // Two 75px squares can't touch at this distance, whichever way they are turned
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    expect(await closestApproach(dm, M.aroundTheHouse, (pair) => !arePartners(dm, pair))).toBeGreaterThan(75 * Math.SQRT2)
    // Partners face each other, so they only need the length of a side
    expect(await closestApproach(dm, M.aroundTheHouse)).toBeGreaterThan(77)
  })

  it('keeps couples turning together when progressing after crossing over', async () => {
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    await play(dm.performMove(M.followsCrossOver))
    await play(dm.performMove(M.leadsCrossOver))
    expect(await closestApproach(dm, M.aroundTheHouseToProgress, (pair) => !arePartners(dm, pair)))
      .toBeGreaterThan(75 * Math.SQRT2)
    for (const dancer of Object.values(dm.state.dancers)) {
      expect(dancer.currentNamedPosition).toBe(dm.getPositionNameFromRelationship(dancer.role, Relationships.OPPOSITE))
    }
  })

  it('means the dancer across in the other role by "corner" with only two couples', () => {
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    const cornerOf = (spot: Position) => dm.getPositionNameFromRelationship(spot, Relationships.CORNER)
    expect(cornerOf(LEAD)).toBe(Positions.SECOND_TOP_FOLLOW)
    expect(cornerOf(FOLLOW)).toBe(Positions.SECOND_TOP_LEAD)
    expect(cornerOf(Positions.SECOND_TOP_LEAD)).toBe(FOLLOW)
    expect(cornerOf(Positions.SECOND_TOP_FOLLOW)).toBe(LEAD)
  })

  it.each<[string, MoveFunction[]]>([
    ['facing their partner', [M.quarterTurnIn]],
    ['facing away from their partner', [M.quarterTurnOut]],
  ])('sidesteps past your corner without turning when %s', async (_, turned) => {
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    for (const move of [M.switchWithPartner, M.singleThreeToTheRight, ...turned]) await play(dm.performMove(move))
    const dancers = Object.values(dm.state.dancers)
    const facing = dancers.map((dancer) => dancer.arrowAngle)
    expect(await closestApproach(dm, () => M.switchWithCorner())).toBeGreaterThan(75)
    dancers.forEach((dancer, i) => {
      expect(dancer.arrowAngle).toBeCloseTo(facing[i])
      // Past your partner and then your corner is across the set
      expect(dancer.currentNamedPosition).toBe(M.spotAcross({ ...dancer, currentNamedPosition: dancer.role } as Dancer))
    })
  })

  it('looks at the centre again after switching with your corner when you did before', async () => {
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    expect(await closestApproach(dm, () => M.switchWithCorner())).toBeGreaterThan(75)
    const lead = dm.state.dancers[LEAD]
    expect(lead.currentNamedPosition).toBe(Positions.SECOND_TOP_FOLLOW)
    expect(M.normalizeHeading(lead.arrowAngle)).toBeCloseTo(180)
  })

  it('circles in a two facing two set', async () => {
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    await play(dm.performMove(M.circleLeftHalfway))
    expect(dm.state.dancers[LEAD].currentNamedPosition).toBe(Positions.SECOND_TOP_LEAD)
  })

  it('dances around a square, with everyone looking in and going past each other', async () => {
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    const net = await measureRotation(dm, M.square)
    // A quarter turn in every corner, leads one way and follows the other
    expect(net).toEqual({ [LEAD]: -360, [FOLLOW]: 360, [Positions.SECOND_TOP_LEAD]: -360, [Positions.SECOND_TOP_FOLLOW]: 360 })
    for (const dancer of Object.values(dm.state.dancers)) expect(dancer.currentNamedPosition).toBe(dancer.role)
  })

  it('changes ends with a half right and left', async () => {
    const dm = setUpDance(Formations.TWO_FACING_TWO)
    await play(dm.performMove(M.halfRightAndLeft))
    expect(dm.state.dancers[LEAD].currentNamedPosition).toBe(Positions.SECOND_TOP_LEAD)
    expect(dm.state.dancers[FOLLOW].currentNamedPosition).toBe(Positions.SECOND_TOP_FOLLOW)
  })

  it('only dances a move in the formation it is for', async () => {
    const dm = setUpDance(EIGHT_HAND_SQUARE)
    await expect(dm.performMove(M.square)).rejects.toThrow('square is danced in TWO_FACING_TWO')
  })
})
