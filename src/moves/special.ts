import anime from 'animejs'
import {
  BEATS,
  DancerLayouts,
  Directions,
  FormationGroups,
  Positions,
  headerManager,
  makeTickerTimeline,
  positionManager,
} from './utils'
import { faceCenter, facePosition } from './facing'
import { shortestRotation } from './house'
import { switchWithPartner } from './partner'
import type { Dancer, DancerLayout, DanceMasterInstance, Position } from '../types'

const BASE_MINGLE_MAX_DISTANCE = 200

function addPulse(timeline: anime.AnimeTimelineInstance, targetId: string): void {
  timeline
    .add({
      targets: targetId,
      scale: 1.2,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })
    .add({
      targets: targetId,
      scale: 1,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })
    .add({
      targets: targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })
    .add({
      targets: targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })
}

export const clapSound = new Audio(import.meta.env.BASE_URL + 'clap.mp3')
clapSound.preload = 'auto'
export const stompSound = new Audio(import.meta.env.BASE_URL + 'stomp.mp3')
stompSound.preload = 'auto'
export const bellSound = new Audio(import.meta.env.BASE_URL + 'bell.mp3')
bellSound.preload = 'auto'

export const clapTwice = async (danceMaster: DanceMasterInstance): Promise<unknown[]> => {
  headerManager.update('Clap Twice')
  const state = danceMaster.state
  const timelines: (anime.AnimeTimelineInstance)[] = []

  const tickerTimeline = makeTickerTimeline(2)
  timelines.push(tickerTimeline)

  const clapTimeline = anime.timeline({
    duration: 1 * BEATS,
    autoplay: false,
  })

  clapTimeline.add({
    begin: () => {
      clapSound.currentTime = 0
        clapSound.play().catch(() => {})
    },
  })

  clapTimeline.add({
    begin: () => {
      clapSound.currentTime = 0
        clapSound.play().catch(() => {})
    },
  })

  timelines.push(clapTimeline)

  for (const dancer of Object.values(state.dancers)) {
    const dancerTimeline = anime.timeline({
      duration: 0.25 * BEATS,
      autoplay: false,
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      scale: 1.2,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      scale: 1,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      scale: 1.2,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      scale: 1,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })

    dancerTimeline.add({
      targets: dancer.targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })
    timelines.push(dancerTimeline)
  }

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

const goToPosition = (
  danceMaster: DanceMasterInstance,
  dancer: Dancer,
  targetPositionName: string,
): Promise<unknown> => {
  const homePosition = positionManager.get(danceMaster.state.formation, dancer.role)
  const targetPosition = positionManager.get(danceMaster.state.formation, targetPositionName)

  const diffX = targetPosition.x - homePosition.x
  const diffY = targetPosition.y - homePosition.y

  const timeline = anime.timeline({
    targets: dancer.targetId,
    duration: 2 * BEATS,
    easing: 'linear',
    autoplay: false,
  })

  timeline.add({
    translateX: diffX,
    translateY: diffY,
    complete: () => {
      dancer.currentNamedPosition = targetPositionName as Position
    },
  })

  timeline.play()

  return timeline.finished
}

export const followsGoHome = async (danceMaster: DanceMasterInstance): Promise<void> => {
  let timelines: (Promise<unknown> | undefined)[] = []
  for (const dancer of Object.values(danceMaster.state.dancers)) {
    if ((DancerLayouts[danceMaster.state.formation as DancerLayout] as readonly string[]).indexOf(dancer.currentNamedPosition) % 2 === 0) {
      continue
    }
    dancer.turnedAround = false
  }

  for (const dancer of Object.values(danceMaster.state.dancers)) {
    if ((DancerLayouts[danceMaster.state.formation as DancerLayout] as readonly string[]).indexOf(dancer.currentNamedPosition) % 2 === 0) {
      continue
    }
    timelines.push(facePosition(danceMaster, dancer, dancer.role, 1))
  }
  await Promise.all(timelines)
  timelines = []

  for (const dancer of Object.values(danceMaster.state.dancers)) {
    if ((DancerLayouts[danceMaster.state.formation as DancerLayout] as readonly string[]).indexOf(dancer.currentNamedPosition) % 2 === 0) {
      continue
    }
    timelines.push(goToPosition(danceMaster, dancer, dancer.role))
  }
  await Promise.all(timelines)
  danceMaster.normalizeDancerRotations()

  await faceCenter(danceMaster, false)
}

export const goHome = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Go Home')
  let timelines: (Promise<unknown> | undefined)[] = []
  for (const dancer of Object.values(danceMaster.state.dancers)) {
    dancer.turnedAround = false
  }

  for (const dancer of Object.values(danceMaster.state.dancers)) {
    timelines.push(facePosition(danceMaster, dancer, dancer.role))
  }
  await Promise.all(timelines)
  timelines = []

  for (const dancer of Object.values(danceMaster.state.dancers)) {
    timelines.push(goToPosition(danceMaster, dancer, dancer.role))
  }
  await Promise.all(timelines)
  danceMaster.normalizeDancerRotations()

  await faceCenter(danceMaster, false)
  headerManager.resetCount()
  headerManager.clear()
}

export const randomizeDancerOffsets = (danceMaster: DanceMasterInstance): Promise<void> => {
  const min = -1
  const max = 1
  const offsetScale = 100 * positionManager.scaleFactor
  for (const dancer of Object.values(danceMaster.state.dancers)) {
    dancer.currentPose = {
      x: (Math.random() * (max - min) + min) * offsetScale,
      y: (Math.random() * (max - min) + min) * offsetScale,
      rotation: Math.random() * 360,
    }
    dancer.currentNamedPosition = Positions.OUT_OF_POSITION
    dancer.elem.style.transform = `translateX(${dancer.currentPose.x}px) translateY(${dancer.currentPose.y}px)`
    dancer.arrowElem.style.transform = `rotate(${dancer.currentPose.rotation}deg)`
  }
  return Promise.resolve()
}

export const stampAnimation = async (
  danceMaster: DanceMasterInstance,
  numBeats: number,
): Promise<unknown[]> => {
  headerManager.update('Stamp')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  // 4 sub-beats: sound+pulse on 1,2,3; silent on 4
  const subBeatDuration = Math.floor((numBeats * BEATS) / 4)

  const stompTimeline = anime.timeline({
    duration: subBeatDuration,
    autoplay: false,
  })
  for (let i = 0; i < 3; i++) {
    stompTimeline.add({
      begin: () => {
        stompSound.currentTime = 0
        stompSound.play().catch(() => {})
      },
    })
  }
  stompTimeline.add({}) // silent 4th sub-beat
  timelines.push(stompTimeline)

  const pulseDuration = subBeatDuration / 4
  for (const dancer of Object.values(state.dancers)) {
    const dancerTimeline = anime.timeline({
      duration: pulseDuration,
      autoplay: false,
    })

    for (let i = 0; i < 3; i++) {
      addPulse(dancerTimeline, dancer.targetId)
    }
    // silent 4th sub-beat: 4 empty frames as spacer
    for (let i = 0; i < 4; i++) dancerTimeline.add({ targets: dancer.targetId })

    timelines.push(dancerTimeline)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const clapThrice = async (danceMaster: DanceMasterInstance, numBeats = 3): Promise<unknown[]> => {
  headerManager.update('Clap Three Times')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  // 4 sub-beats: sound+pulse on 1,2,3; silent on 4
  const subBeatDuration = Math.floor((numBeats * BEATS) / 4)
  const clapTimeline = anime.timeline({
    duration: subBeatDuration,
    autoplay: false,
  })

  for (let i = 0; i < 3; i++) {
    clapTimeline.add({
      begin: () => {
        clapSound.currentTime = 0
        clapSound.play().catch(() => {})
      },
    })
  }
  clapTimeline.add({}) // silent 4th sub-beat

  timelines.push(clapTimeline)

  const pulseDuration = subBeatDuration / 3
  for (const dancer of Object.values(state.dancers)) {
    const dancerTimeline = anime.timeline({
      duration: pulseDuration,
      autoplay: false,
    })

    for (let i = 0; i < 3; i++) {
      dancerTimeline
        .add({
          targets: dancer.targetId,
          scale: 1.2,
          easing: 'easeOutElastic(1, .6)',
        })
        .add({
          targets: dancer.targetId,
          scale: 1,
          easing: 'easeOutElastic(1, .6)',
        })
        .add({
          targets: dancer.targetId,
          easing: 'easeOutElastic(1, .6)',
        })
    }
    // silent 4th sub-beat: 3 empty frames as spacer
    for (let i = 0; i < 3; i++) dancerTimeline.add({ targets: dancer.targetId })

    timelines.push(dancerTimeline)
  }

  timelines.forEach((timeline) => timeline.play())
  return Promise.all(timelines.map((timeline) => timeline.finished))
}

export const ringTheBell = async (
  danceMaster: DanceMasterInstance,
  numBeats: number,
): Promise<unknown[]> => {
  headerManager.update('Ring the Bell')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  const bellTimeline = anime.timeline({ duration: numBeats * BEATS, autoplay: false })
  bellTimeline.add({
    begin: () => {
      bellSound.currentTime = 0
      bellSound.play().catch(() => {})
    },
  })
  timelines.push(bellTimeline)

  const vibrateAmount = 3 * positionManager.scaleFactor
  for (const dancer of Object.values(state.dancers)) {
    const start = dancer.getTranslation()
    const totalSegments = numBeats * 4
    const segmentDuration = Math.floor((numBeats * BEATS) / totalSegments)
    const dancerTimeline = anime.timeline({
      targets: dancer.targetId,
      duration: segmentDuration,
      easing: 'easeInOutSine',
      autoplay: false,
    })
    for (let i = 0; i < totalSegments - 1; i++) {
      const offsetX = (i % 2 === 0 ? 1 : -1) * vibrateAmount
      dancerTimeline.add({
        translateX: start.x + offsetX,
        translateY: start.y,
      })
    }
    dancerTimeline.add({ translateX: start.x, translateY: start.y })
    timelines.push(dancerTimeline)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach((t) => t.play())
  return Promise.all(timelines.map((t) => t.finished))
}

export const stampAndClap = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Stamp and Clap')
  headerManager.freeze()
  await stampAnimation(danceMaster, 2)
  await clapThrice(danceMaster, 2)
  await switchWithPartner(danceMaster)
  await switchWithPartner(danceMaster)
  await ringTheBell(danceMaster, 2)
  await clapThrice(danceMaster, 2)
  headerManager.unfreeze()
}

const pause = async (numBeats: number): Promise<void> => {
  const timelines: anime.AnimeTimelineInstance[] = []
  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))
}

export const rollAnimation = async (
  danceMaster: DanceMasterInstance,
  numBeats: number,
  direction: 1 | -1,
): Promise<void> => {
  headerManager.update(direction === 1 ? 'Roll In' : 'Roll Out')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []
  const rollAmount = 15 * positionManager.scaleFactor

  for (const dancer of Object.values(state.dancers)) {
    const currentOffsets = dancer.getTranslation()
    const facing = dancer.getFacingDirection()

    // Wobble forward/backward relative to facing direction
    let dx = 0
    let dy = 0
    switch (facing) {
      case Directions.DOWN:
        dy = rollAmount * direction
        break
      case Directions.UP:
        dy = -rollAmount * direction
        break
      case Directions.RIGHT:
        dx = rollAmount * direction
        break
      case Directions.LEFT:
        dx = -rollAmount * direction
        break
    }

    const dancerTimeline = anime.timeline({
      targets: dancer.targetId,
      duration: (numBeats / 2) * BEATS,
      easing: 'easeInOutSine',
      autoplay: false,
    })
    dancerTimeline
      .add({ translateX: currentOffsets.x + dx, translateY: currentOffsets.y + dy })
      .add({ translateX: currentOffsets.x, translateY: currentOffsets.y })
    timelines.push(dancerTimeline)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))
}

export const rollIn = (danceMaster: DanceMasterInstance): Promise<void> =>
  rollAnimation(danceMaster, 2, 1)
export const rollOut = (danceMaster: DanceMasterInstance): Promise<void> =>
  rollAnimation(danceMaster, 2, -1)

export const fullTurnInPlace = async (
  danceMaster: DanceMasterInstance,
  numBeats = 4,
): Promise<void> => {
  headerManager.update('Full Turn')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []

  for (const dancer of Object.values(state.dancers)) {
    const newRotation = dancer.currentPose.rotation + 360
    const arrowTimeline = anime.timeline({
      duration: numBeats * BEATS,
      easing: 'linear',
      autoplay: false,
    })
    arrowTimeline.add({
      targets: dancer.arrowId,
      rotate: newRotation,
      complete: () => {
        dancer.currentPose.rotation = newRotation
      },
    })
    timelines.push(arrowTimeline)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))
}

const singleClap = async (danceMaster: DanceMasterInstance, numBeats: number): Promise<void> => {
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []
  const clapTimeline = anime.timeline({
    duration: numBeats * BEATS,
    autoplay: false,
  })
  clapTimeline.add({
    begin: () => {
      clapSound.currentTime = 0
      clapSound.play().catch(() => {})
    },
  })
  timelines.push(clapTimeline)

  for (const dancer of Object.values(state.dancers)) {
    const dancerTimeline = anime.timeline({
      duration: 0.25 * BEATS,
      autoplay: false,
    })
    addPulse(dancerTimeline, dancer.targetId)
    timelines.push(dancerTimeline)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))
}

const advanceWithStomps = async (
  danceMaster: DanceMasterInstance,
  roleParity: 0 | 1,
): Promise<void> => {
  const label = roleParity === 0 ? 'Leads Advance' : 'Follows Advance'
  headerManager.update(label)
  const state = danceMaster.state
  const advanceDistance = 120 * positionManager.scaleFactor
  const layout = DancerLayouts[state.formation as DancerLayout] as readonly string[]

  const advanceBeats = 4
  const retireBeats = 2
  const timelines: anime.AnimeTimelineInstance[] = []

  // Single smooth advance over 4 counts, with stomps on counts 1 and 3
  for (const dancer of Object.values(state.dancers)) {
    if (layout.indexOf(dancer.currentNamedPosition) % 2 !== roleParity) continue

    const start = dancer.getTranslation()
    const facingRad = (dancer.currentPose.rotation - 90) * (Math.PI / 180)
    const endX = start.x - Math.cos(facingRad) * advanceDistance
    const endY = start.y - Math.sin(facingRad) * advanceDistance

    const moveTimeline = anime.timeline({
      targets: dancer.targetId,
      duration: advanceBeats * BEATS,
      easing: 'linear',
      autoplay: false,
    })
    moveTimeline.add({ translateX: endX, translateY: endY })
    // Pulse on counts 1 and 3 (use arrowId so scale doesn't conflict with translate)
    const pulseTimeline = anime.timeline({ duration: 0.25 * BEATS, autoplay: false })
    addPulse(pulseTimeline, dancer.arrowId) // count 1
    // count 2: 4 empty frames as spacer
    for (let i = 0; i < 4; i++) pulseTimeline.add({ targets: dancer.arrowId })
    addPulse(pulseTimeline, dancer.arrowId) // count 3
    timelines.push(pulseTimeline)

    timelines.push(moveTimeline)
  }

  // Stomps on counts 1 and 3
  const stompTimeline = anime.timeline({ duration: BEATS, autoplay: false })
  stompTimeline.add({
    begin: () => { stompSound.currentTime = 0; stompSound.play().catch(() => {}) },
  })
  stompTimeline.add({}) // count 2 (silent)
  stompTimeline.add({
    begin: () => { stompSound.currentTime = 0; stompSound.play().catch(() => {}) },
  })
  timelines.push(stompTimeline)

  const advanceTickerTimeline = makeTickerTimeline(advanceBeats)
  timelines.push(advanceTickerTimeline)
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))

  // Single smooth retire over 2 counts back to starting position
  const retireTimelines: anime.AnimeTimelineInstance[] = []
  for (const dancer of Object.values(state.dancers)) {
    if (layout.indexOf(dancer.currentNamedPosition) % 2 !== roleParity) continue

    const homePos = positionManager.get(state.formation, dancer.role)
    const currentPos = positionManager.get(state.formation, dancer.currentNamedPosition)
    const moveTimeline = anime.timeline({
      targets: dancer.targetId,
      duration: retireBeats * BEATS,
      easing: 'linear',
      autoplay: false,
    })
    moveTimeline.add({
      translateX: currentPos.x - homePos.x,
      translateY: currentPos.y - homePos.y,
    })
    retireTimelines.push(moveTimeline)
  }
  const retireTickerTimeline = makeTickerTimeline(retireBeats)
  retireTimelines.push(retireTickerTimeline)
  retireTimelines.forEach((t) => t.play())
  await Promise.all(retireTimelines.map((t) => t.finished))
}

export const leadsAdvanceWithStomps = (danceMaster: DanceMasterInstance): Promise<void> =>
  advanceWithStomps(danceMaster, 0)
export const followsAdvanceWithStomps = (danceMaster: DanceMasterInstance): Promise<void> =>
  advanceWithStomps(danceMaster, 1)

export const crossOver = async (
  danceMaster: DanceMasterInstance,
  activeRoles: 'LEADS' | 'FOLLOWS',
): Promise<void> => {
  const label = activeRoles === 'FOLLOWS' ? 'Follows Cross Over' : 'Leads Cross Over'
  headerManager.update(label)
  const state = danceMaster.state
  const layout = DancerLayouts[state.formation as DancerLayout] as readonly string[]
  const arcAmount = 15 * positionManager.scaleFactor
  // Follows rotate CW (+45), leads rotate CCW (-45)
  const turnAmount = activeRoles === 'FOLLOWS' ? 45 : -45

  const activeDancers: Dancer[] = []
  for (const dancer of Object.values(state.dancers)) {
    const posIndex = layout.indexOf(dancer.currentNamedPosition)
    const isLead = posIndex % 2 === 0
    if ((activeRoles === 'LEADS' && isLead) || (activeRoles === 'FOLLOWS' && !isLead)) {
      activeDancers.push(dancer)
    }
  }

  if (activeDancers.length !== 2) return

  const [dancer1, dancer2] = activeDancers
  const pos1 = positionManager.get(state.formation, dancer1.currentNamedPosition)
  const pos2 = positionManager.get(state.formation, dancer2.currentNamedPosition)
  const home1 = positionManager.get(state.formation, dancer1.role)
  const home2 = positionManager.get(state.formation, dancer2.role)

  const midX = (pos1.x + pos2.x) / 2
  const midY = (pos1.y + pos2.y) / 2

  const dx = pos2.x - pos1.x
  const dy = pos2.y - pos1.y
  const dist = Math.sqrt(dx * dx + dy * dy) || 1
  const perpX = -dy / dist
  const perpY = dx / dist

  // Phase 1: Quick rotate 45° to face each other (1 beat)
  let timelines: anime.AnimeTimelineInstance[] = []
  for (const dancer of activeDancers) {
    const faceRotation = dancer.currentPose.rotation + turnAmount
    const arrowTimeline = anime.timeline({
      duration: 1 * BEATS,
      easing: 'linear',
      autoplay: false,
    })
    arrowTimeline.add({
      targets: dancer.arrowId,
      rotate: faceRotation,
      complete: () => {
        dancer.currentPose.rotation = faceRotation
      },
    })
    timelines.push(arrowTimeline)
  }
  timelines.push(makeTickerTimeline(1))
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))

  // Phase 2: Move to other position without rotating (2 beats)
  timelines = []
  const dancer1Timeline = anime.timeline({
    targets: dancer1.targetId,
    duration: 1 * BEATS,
    easing: 'linear',
    autoplay: false,
  })
  dancer1Timeline
    .add({
      translateX: midX + perpX * arcAmount - home1.x,
      translateY: midY + perpY * arcAmount - home1.y,
    })
    .add({
      translateX: pos2.x - home1.x,
      translateY: pos2.y - home1.y,
      complete: () => {
        const temp = dancer1.currentNamedPosition
        dancer1.currentNamedPosition = dancer2.currentNamedPosition
        dancer2.currentNamedPosition = temp
      },
    })

  const dancer2Timeline = anime.timeline({
    targets: dancer2.targetId,
    duration: 1 * BEATS,
    easing: 'linear',
    autoplay: false,
  })
  dancer2Timeline
    .add({
      translateX: midX - perpX * arcAmount - home2.x,
      translateY: midY - perpY * arcAmount - home2.y,
    })
    .add({
      translateX: pos1.x - home2.x,
      translateY: pos1.y - home2.y,
    })

  timelines.push(dancer1Timeline, dancer2Timeline, makeTickerTimeline(2))
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))

  // Phase 3: Quick rotate to face center at new position (1 beat)
  timelines = []
  for (const [dancer, targetRotation] of [[dancer1, pos2.rotation], [dancer2, pos1.rotation]] as const) {
    const faceCenterRotation = shortestRotation(dancer.currentPose.rotation, targetRotation)
    const arrowTimeline = anime.timeline({
      duration: 1 * BEATS,
      easing: 'linear',
      autoplay: false,
    })
    arrowTimeline.add({
      targets: dancer.arrowId,
      rotate: faceCenterRotation,
      complete: () => {
        dancer.currentPose.rotation = faceCenterRotation
      },
    })
    timelines.push(arrowTimeline)
  }
  timelines.push(makeTickerTimeline(1))
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))
}

export const followsCrossOver = (danceMaster: DanceMasterInstance): Promise<void> =>
  crossOver(danceMaster, 'FOLLOWS')
export const leadsCrossOver = (danceMaster: DanceMasterInstance): Promise<void> =>
  crossOver(danceMaster, 'LEADS')

const tripleClap = async (danceMaster: DanceMasterInstance, numBeats: number): Promise<void> => {
  headerManager.update('Clap')
  const state = danceMaster.state
  const timelines: anime.AnimeTimelineInstance[] = []
  const clapDuration = Math.floor((numBeats * BEATS) / 3)
  const clapTimeline = anime.timeline({
    duration: clapDuration,
    autoplay: false,
  })
  for (let i = 0; i < 3; i++) {
    clapTimeline.add({
      begin: () => {
        clapSound.currentTime = 0
        clapSound.play().catch(() => {})
      },
    })
  }
  timelines.push(clapTimeline)

  const pulseDuration = clapDuration / 4
  for (const dancer of Object.values(state.dancers)) {
    const pulseTimeline = anime.timeline({ duration: pulseDuration, autoplay: false })
    for (let i = 0; i < 3; i++) {
      addPulse(pulseTimeline, dancer.targetId)
    }
    timelines.push(pulseTimeline)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)
  timelines.forEach((t) => t.play())
  await Promise.all(timelines.map((t) => t.finished))
}

export const rolyPoly = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Roly Poly')
  headerManager.freeze()
  // 2 counts roll in
  await rollAnimation(danceMaster, 2, 1)
  // 2 counts roll out
  await rollAnimation(danceMaster, 2, -1)
  // 2 counts full turn in place (360°)
  await fullTurnInPlace(danceMaster, 2)
  // 2 count single clap
  await singleClap(danceMaster, 2)
  // 4 counts leads advance (stomps on 1 and 3), 2 counts back up
  await leadsAdvanceWithStomps(danceMaster)
  // 2 counts with 3 equally spaced claps
  await clapThrice(danceMaster, 2)
  // 4 counts switch with partner, 4 counts switch back
  await switchWithPartner(danceMaster)
  await switchWithPartner(danceMaster)
  // face center before follows repeat
  await rollAnimation(danceMaster, 2, 1)
  // 2 counts roll out
  await rollAnimation(danceMaster, 2, -1)
  // 2 counts full turn in place (360°)
  await fullTurnInPlace(danceMaster, 2)
  // 2 count single clap
  await singleClap(danceMaster, 2)
  // 4 counts leads advance (stomps on 1 and 3), 2 counts back up
  await followsAdvanceWithStomps(danceMaster)
  // 2 counts with 3 equally spaced claps
  await clapThrice(danceMaster, 2)
  // 4 counts switch with partner, 4 counts switch back
  await switchWithPartner(danceMaster)
  await switchWithPartner(danceMaster)
  headerManager.unfreeze()
}

export const archesTopsLeft = async (danceMaster: DanceMasterInstance): Promise<void> =>
  archesCore(danceMaster, 'Arches Tops Left', [['1st SIDE', 'TOP'], ['2nd SIDE', 'BOTTOM']])

export const archesTopsRight = async (danceMaster: DanceMasterInstance): Promise<void> =>
  archesCore(danceMaster, 'Arches Tops Right', [['2nd SIDE', 'TOP'], ['1st SIDE', 'BOTTOM']])

const archesCore = async (
  danceMaster: DanceMasterInstance,
  label: string,
  swapPairs: [string, string][],
): Promise<void> => {
  headerManager.update(label)
  headerManager.freeze()
  const state = danceMaster.state
  const center = positionManager.center

  // Build groups by formation group name
  const groups: Record<string, typeof state.dancers[string][]> = {}
  for (const dancer of Object.values(state.dancers)) {
    const group = FormationGroups[state.formation][dancer.currentNamedPosition]
    if (!groups[group]) groups[group] = []
    groups[group].push(dancer)
  }

  const layout = DancerLayouts[state.formation as DancerLayout] as readonly string[]

  // Pre-compute plan for each dancer
  type Plan = {
    dancer: Dancer
    isTop: boolean
    startPosName: string
    oppOtherPosName: string  // opposite-role in other couple
    sameOtherPosName: string // same-role in other couple
    oppHomePosName: string   // opposite-role in own couple
  }

  const plans: Plan[] = []

  for (const [sideGroup, topGroup] of swapPairs) {
    const topDancers = groups[topGroup] || []
    const sideDancers = groups[sideGroup] || []

    for (const dancer of [...topDancers, ...sideDancers]) {
      const isTop = topDancers.includes(dancer)
      const myParity = layout.indexOf(dancer.currentNamedPosition) % 2
      const oppParity = myParity === 0 ? 1 : 0

      const otherGroup = isTop ? sideDancers : topDancers
      const myGroup = isTop ? topDancers : sideDancers

      const oppInOther = otherGroup.find(d => layout.indexOf(d.currentNamedPosition) % 2 === oppParity)
      const sameInOther = otherGroup.find(d => layout.indexOf(d.currentNamedPosition) % 2 === myParity)
      const oppAtHome = myGroup.find(d => layout.indexOf(d.currentNamedPosition) % 2 === oppParity)
      if (!oppInOther || !sameInOther || !oppAtHome) continue

      plans.push({
        dancer,
        isTop,
        startPosName: dancer.currentNamedPosition,
        oppOtherPosName: oppInOther.currentNamedPosition,
        sameOtherPosName: sameInOther.currentNamedPosition,
        oppHomePosName: oppAtHome.currentNamedPosition,
      })
    }
  }

  // Helper: animate all dancers to targets over numBeats
  const runStep = async (
    moves: Array<{
      dancer: Dancer
      targetX: number
      targetY: number
      posName?: string
      rotate?: boolean
      faceX?: number
      faceY?: number
    }>,
    numBeats: number,
  ): Promise<void> => {
    const timelines: anime.AnimeTimelineInstance[] = []
    for (const move of moves) {
      const homePos = positionManager.get(state.formation, move.dancer.role)
      const tl = anime.timeline({
        targets: move.dancer.targetId,
        duration: numBeats * BEATS,
        easing: 'linear',
        autoplay: false,
      })
      const capturedPosName = move.posName
      tl.add({
        translateX: move.targetX - homePos.x,
        translateY: move.targetY - homePos.y,
        complete: capturedPosName
          ? () => { move.dancer.currentNamedPosition = capturedPosName as Position }
          : undefined,
      })
      timelines.push(tl)

      // Rotate to face a named position (face center from new spot)
      if (move.rotate && move.posName) {
        const targetRot = positionManager.get(state.formation, move.posName).rotation
        let currentRot = ((move.dancer.currentPose.rotation % 360) + 360) % 360
        let diff = targetRot - currentRot
        if (diff > 180) diff -= 360
        if (diff < -180) diff += 360
        const newRot = move.dancer.currentPose.rotation + diff
        const arrowTl = anime.timeline({
          duration: numBeats * BEATS,
          easing: 'linear',
          autoplay: false,
        })
        arrowTl.add({
          targets: move.dancer.arrowId,
          rotate: newRot,
          complete: () => { move.dancer.currentPose.rotation = newRot },
        })
        timelines.push(arrowTl)
      }

      // Rotate to face toward a specific point
      if (move.faceX !== undefined && move.faceY !== undefined) {
        const startPos = positionManager.get(state.formation, move.dancer.currentNamedPosition)
        const dx = move.faceX - startPos.x
        const dy = move.faceY - startPos.y
        const targetDeg = ((Math.atan2(dy, dx) * 180) / Math.PI + 270) % 360
        let currentRot = ((move.dancer.currentPose.rotation % 360) + 360) % 360
        let diff = targetDeg - currentRot
        if (diff > 180) diff -= 360
        if (diff < -180) diff += 360
        const newRot = move.dancer.currentPose.rotation + diff
        const arrowTl = anime.timeline({
          duration: numBeats * BEATS,
          easing: 'linear',
          autoplay: false,
        })
        arrowTl.add({
          targets: move.dancer.arrowId,
          rotate: newRot,
          complete: () => { move.dancer.currentPose.rotation = newRot },
        })
        timelines.push(arrowTl)
      }
    }
    const ticker = makeTickerTimeline(numBeats)
    timelines.push(ticker)
    timelines.forEach(t => t.play())
    await Promise.all(timelines.map(t => t.finished))
  }

  // Offset a target perpendicular to travel direction:
  // lead curves to their left, follow curves to their right (they spread apart)
  const curveAmount = 40 * positionManager.scaleFactor
  const curveTarget = (
    startPos: { x: number; y: number },
    targetPos: { x: number; y: number },
    isLead: boolean,
  ) => {
    const dx = targetPos.x - startPos.x
    const dy = targetPos.y - startPos.y
    const dist = Math.sqrt(dx * dx + dy * dy) || 1
    // Lead left = (dy, -dx), Follow right = (-dy, dx) in screen coords
    const perpX = isLead ? dy / dist : -dy / dist
    const perpY = isLead ? -dx / dist : dx / dist
    return {
      x: targetPos.x + perpX * curveAmount,
      y: targetPos.y + perpY * curveAmount,
    }
  }

  // Step 1: Advance (4 counts)
  // Tops go outside: curve away from partner (lead left, follow right)
  // Sides go inside: curve toward partner (lead right, follow left)
  // Everyone rotates to face the opposite-role position they're targeting
  await runStep(plans.map(p => {
    const oppOtherPos = positionManager.get(state.formation, p.oppOtherPosName)
    const startPos = positionManager.get(state.formation, p.startPosName)
    const isLead = layout.indexOf(p.dancer.currentNamedPosition) % 2 === 0
    // Tops outside (away from partner), sides inside (toward partner)
    const curved = curveTarget(startPos, oppOtherPos, p.isTop ? isLead : !isLead)
    return { dancer: p.dancer, targetX: curved.x, targetY: curved.y, faceX: oppOtherPos.x, faceY: oppOtherPos.y }
  }), 4)

  // Step 2: Turn into place (4 counts)
  // Everyone turns from near opposite-role position into same-role position, facing center
  await runStep(plans.map(p => {
    const sameOtherPos = positionManager.get(state.formation, p.sameOtherPosName)
    return {
      dancer: p.dancer,
      targetX: sameOtherPos.x,
      targetY: sameOtherPos.y,
      posName: p.sameOtherPosName,
      rotate: true,
    }
  }), 4)

  // Step 3: Advance back (4 counts)
  // Tops go inside: curve toward partner (lead right, follow left)
  // Sides go outside: curve away from partner (lead left, follow right)
  // Everyone rotates to face the opposite-role home position they're targeting
  await runStep(plans.map(p => {
    const oppHomePos = positionManager.get(state.formation, p.oppHomePosName)
    const currentPos = positionManager.get(state.formation, p.sameOtherPosName)
    const isLead = layout.indexOf(p.dancer.currentNamedPosition) % 2 === 0
    // Tops inside (toward partner), sides outside (away from partner)
    const curved = curveTarget(currentPos, oppHomePos, p.isTop ? !isLead : isLead)
    return { dancer: p.dancer, targetX: curved.x, targetY: curved.y, faceX: oppHomePos.x, faceY: oppHomePos.y }
  }), 4)

  // Step 4: Turn into home (4 counts)
  // Everyone turns from near opposite-role home into their actual home position, facing center
  await runStep(plans.map(p => {
    const homePos = positionManager.get(state.formation, p.startPosName)
    return {
      dancer: p.dancer,
      targetX: homePos.x,
      targetY: homePos.y,
      posName: p.startPosName,
      rotate: true,
    }
  }), 4)

  headerManager.unfreeze()
}

export const threadTheNeedleThroughTops = async (danceMaster: DanceMasterInstance): Promise<void> => {
  const sf = positionManager.scaleFactor
  const topFollow = positionManager.get(danceMaster.state.formation, Positions.FIRST_TOP_FOLLOW)
  const topLead = positionManager.get(danceMaster.state.formation, Positions.FIRST_TOP_LEAD)

  const topGap = {
    x: (topFollow.x + topLead.x) / 2,
    y: topLead.y,
  }

  return threadTheNeedleCore(danceMaster, 'Thread the Needle (Tops)', [
    { posName: Positions.FIRST_SIDE_FOLLOW },
    { point: topGap },
    { point: { x: topGap.x, y: topGap.y - 120 * sf } },
    { point: { x: topFollow.x - 100 * sf, y: topFollow.y - 80 * sf } },
    { posName: Positions.SECOND_SIDE_LEAD },
    { posName: Positions.SECOND_SIDE_FOLLOW },
    { posName: Positions.SECOND_TOP_LEAD },
    { posName: Positions.SECOND_TOP_FOLLOW },
    { posName: Positions.FIRST_SIDE_LEAD },
  ], [
    Positions.FIRST_SIDE_FOLLOW,
    Positions.SECOND_SIDE_LEAD,
    Positions.SECOND_SIDE_FOLLOW,
    Positions.SECOND_TOP_LEAD,
    Positions.SECOND_TOP_FOLLOW,
    Positions.FIRST_SIDE_LEAD,
  ])
}

export const threadTheNeedleThroughSides = async (danceMaster: DanceMasterInstance): Promise<void> => {
  const sf = positionManager.scaleFactor
  const sideFollow = positionManager.get(danceMaster.state.formation, Positions.FIRST_SIDE_FOLLOW)
  const sideLead = positionManager.get(danceMaster.state.formation, Positions.FIRST_SIDE_LEAD)

  const sideGap = {
    x: sideLead.x,
    y: (sideFollow.y + sideLead.y) / 2,
  }

  return threadTheNeedleCore(danceMaster, 'Thread the Needle (Sides)', [
    { posName: Positions.FIRST_TOP_LEAD },
    { point: sideGap },
    { point: { x: sideGap.x + 120 * sf, y: sideGap.y } },
    { point: { x: sideLead.x + 80 * sf, y: sideLead.y + 100 * sf } },
    { posName: Positions.SECOND_TOP_FOLLOW },
    { posName: Positions.SECOND_TOP_LEAD },
    { posName: Positions.SECOND_SIDE_FOLLOW },
    { posName: Positions.SECOND_SIDE_LEAD },
    { posName: Positions.FIRST_TOP_FOLLOW },
  ], [
    Positions.FIRST_TOP_LEAD,
    Positions.SECOND_TOP_FOLLOW,
    Positions.SECOND_TOP_LEAD,
    Positions.SECOND_SIDE_FOLLOW,
    Positions.SECOND_SIDE_LEAD,
    Positions.FIRST_TOP_FOLLOW,
  ])
}

type WaypointDef = { posName: string } | { point: { x: number; y: number } }

const threadTheNeedleCore = async (
  danceMaster: DanceMasterInstance,
  label: string,
  waypointDefs: WaypointDef[],
  movingPosNames: string[],
): Promise<void> => {
  headerManager.update(label)
  headerManager.freeze()
  const state = danceMaster.state
  const numBeats = 16

  const waypoints = waypointDefs.map(wp =>
    'posName' in wp
      ? positionManager.get(state.formation, wp.posName)
      : wp.point
  )

  const numWaypoints = waypoints.length
  const segmentBeats = numBeats / numWaypoints
  const timelines: anime.AnimeTimelineInstance[] = []

  for (let di = 0; di < movingPosNames.length; di++) {
    const posName = movingPosNames[di]
    const dancer = Object.values(state.dancers).find(d => d.currentNamedPosition === posName)
    if (!dancer) continue

    const homePos = positionManager.get(state.formation, dancer.role)

    const startIdx = waypointDefs.findIndex(
      wp => 'posName' in wp && wp.posName === posName,
    )

    // Movement: traverse all waypoints CCW, back to start
    const moveTl = anime.timeline({
      targets: dancer.targetId,
      duration: segmentBeats * BEATS,
      easing: 'linear',
      autoplay: false,
    })

    for (let step = 1; step <= numWaypoints; step++) {
      const wpIdx = (startIdx + step) % numWaypoints
      const wp = waypoints[wpIdx]
      const isLast = step === numWaypoints
      moveTl.add({
        translateX: wp.x - homePos.x,
        translateY: wp.y - homePos.y,
        complete: isLast
          ? () => { dancer.currentNamedPosition = posName as Position }
          : undefined,
      })
    }
    timelines.push(moveTl)

    // Rotation: face travel direction, then face center on last step
    const targetAngles: number[] = []
    const homeRotation = positionManager.get(state.formation, posName).rotation
    for (let step = 1; step <= numWaypoints; step++) {
      const isLast = step === numWaypoints
      if (isLast) {
        // Last step: animate to face center
        targetAngles.push(homeRotation)
      } else {
        const prevWpIdx = (startIdx + step - 1) % numWaypoints
        const wpIdx = (startIdx + step) % numWaypoints
        const from = waypoints[prevWpIdx]
        const to = waypoints[wpIdx]
        const dx = to.x - from.x
        const dy = to.y - from.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 1) {
          targetAngles.push(targetAngles.length > 0 ? targetAngles[targetAngles.length - 1] : 0)
        } else {
          targetAngles.push(((Math.atan2(dy, dx) * 180) / Math.PI + 270) % 360)
        }
      }
    }

    const arrowTl = anime.timeline({
      duration: segmentBeats * BEATS,
      easing: 'linear',
      autoplay: false,
    })

    let runningRot = dancer.currentPose.rotation

    for (let step = 0; step < numWaypoints; step++) {
      const targetDeg = targetAngles[step]
      const currentNorm = ((runningRot % 360) + 360) % 360
      let diff = targetDeg - currentNorm
      if (diff > 180) diff -= 360
      if (diff < -180) diff += 360
      runningRot += diff

      const capturedRot = runningRot
      const isLast = step === numWaypoints - 1
      arrowTl.add({
        targets: dancer.arrowId,
        rotate: capturedRot,
        complete: isLast
          ? () => {
              const normalized = ((capturedRot % 360) + 360) % 360
              dancer.currentPose.rotation = normalized
              const el = document.querySelector(dancer.arrowId) as HTMLElement
              if (el) el.style.transform = `rotate(${normalized}deg)`
            }
          : () => { dancer.currentPose.rotation = capturedRot },
      })
    }

    timelines.push(arrowTl)
  }

  const tickerTimeline = makeTickerTimeline(numBeats)
  timelines.push(tickerTimeline)

  timelines.forEach(t => t.play())
  await Promise.all(timelines.map(t => t.finished))

  headerManager.unfreeze()
}

export const mingle = async (danceMaster: DanceMasterInstance): Promise<void> => {
  headerManager.update('Mingling')
  danceMaster.mingling = true
  while (danceMaster.mingling) {
    const mingledMaxDistance = BASE_MINGLE_MAX_DISTANCE * positionManager.scaleFactor
    const timelines: anime.AnimeTimelineInstance[] = []
    for (const dancer of Object.values(danceMaster.state.dancers)) {
      dancer.currentNamedPosition = Positions.OUT_OF_POSITION
      const currentOffsets = dancer.getTranslation()
      const currentPosition = {
        x: currentOffsets.x + positionManager.get(danceMaster.state.formation, dancer.role).x,
        y: currentOffsets.y + positionManager.get(danceMaster.state.formation, dancer.role).y,
      }
      const currentAngle = dancer.currentPose.rotation + 90
      let newAngle = Math.random() * 360
      let distance = Math.random() * mingledMaxDistance

      if (currentPosition.x < 50) {
        newAngle = 270
        distance = 100
      } else if (currentPosition.x > window.innerWidth - 50) {
        newAngle = 90
        distance = 100
      } else if (currentPosition.y < 300) {
        newAngle = 0
        distance = 100
      } else if (currentPosition.y > window.innerHeight - 100) {
        newAngle = 180
        distance = 100
      }

      const nextPosition = {
        x: currentOffsets.x + distance * Math.cos(currentAngle * (Math.PI / 180)),
        y: currentOffsets.y + distance * Math.sin(currentAngle * (Math.PI / 180)),
      }

      const timeline = anime.timeline({
        duration: 4 * BEATS,
        easing: 'linear',
        autoplay: false,
      })

      timeline
        .add({
          targets: dancer.targetId,
          translateX: nextPosition.x,
          translateY: nextPosition.y,
          complete: () => {
            dancer.currentPose.x = nextPosition.x
            dancer.currentPose.y = nextPosition.y
          },
        })
        .add({
          targets: dancer.arrowId,
          rotate: newAngle,
          complete: () => {
            dancer.currentPose.rotation = newAngle
          },
        })
      timelines.push(timeline)
    }
    timelines.forEach((timeline) => timeline.play())
    danceMaster.minglingTimelinesPromise = Promise.all(timelines.map((timeline) => timeline.finished))
    await danceMaster.minglingTimelinesPromise
  }
}
