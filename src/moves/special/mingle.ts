import anime from 'animejs'
import { BEATS, MoveTraits, Positions, Turns } from '../../enums'
import { headerManager } from '../../header'
import { declareTraits } from '../core/defineMove'
import { positionManager } from '../core/positions'
import { getDanceMaster } from '../core/registry'
import { turnDancer } from '../core/turn'

const BASE_MINGLE_MAX_DISTANCE = 200

/** Everyone wanders around the floor at random until a dance or another move starts */
export const mingle = async (): Promise<void> => {
  headerManager.update('Mingling')
  const danceMaster = getDanceMaster()
  danceMaster.mingling = true
  while (danceMaster.mingling) {
    const mingledMaxDistance = BASE_MINGLE_MAX_DISTANCE * positionManager.scaleFactor
    const timelines: anime.AnimeTimelineInstance[] = []
    const steps: Promise<void>[] = []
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

      timeline.add({
        targets: dancer.targetId,
        translateX: nextPosition.x,
        translateY: nextPosition.y,
        complete: () => {
          dancer.currentPose.x = nextPosition.x
          dancer.currentPose.y = nextPosition.y
        },
      })
      timelines.push(timeline)
      steps.push(
        timeline.finished.then(() => turnDancer(dancer, { to: newAngle, turn: Turns.SHORTEST, beats: 4 })),
      )
    }
    timelines.forEach((timeline) => timeline.play())
    danceMaster.minglingTimelinesPromise = Promise.all(steps)
    await danceMaster.minglingTimelinesPromise
  }
}

declareTraits([mingle], MoveTraits.UNCHECKED)
