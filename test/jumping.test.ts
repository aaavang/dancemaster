import { describe, expect, it } from 'vitest'
import { play, setUpDance } from './helpers/danceFloor'
import { dances } from '../src/dances'
import { danceFrom, outlineDance } from '../src/explorer/outline'
import { headerManager } from '../src/header'
import { watchParts } from '../src/moves'
import { clapSound } from '../src/moves/theatrical/sounds'
import type { DanceMaster } from '../src/danceMaster'

const round = (value: number) => Math.round(value * 100) / 100 + 0

/** Where everyone is, and what else moves go by */
const stateOf = (danceMaster: DanceMaster) => Object.values(danceMaster.state.dancers).map((dancer) => {
  const { x, y } = dancer.getTranslation()
  const { role, currentNamedPosition, turnedAround, arrowAngle } = dancer
  return [role, currentNamedPosition, turnedAround, round(arrowAngle % 360), round(x), round(y)]
})

describe('jumping to a part of a dance', () => {
  // With moves at the same time, claps, moves within moves and dancers who don't end at home
  it.each(['Walls of Limerick', 'Bonfire Dance', 'Four-Hand Reel', 'Glencar Reel'])(
    'leaves everyone in %s as if they had danced up to there',
    async (name) => {
      const { formation, executor } = dances[name]
      const danceMaster = setUpDance(formation)
      danceMaster.restart()
      const states = new Map<string, unknown>()
      const stop = watchParts({
        onStart: ({ id }) => states.set(id, [stateOf(danceMaster), headerManager.count]),
      })
      await play(executor.do())
      stop()
      const atTheEnd = stateOf(danceMaster)

      const ids = [...states.keys()]
      const some = ids.filter((_, i) => i % Math.ceil(ids.length / 12) === 1)
      expect(some.length).toBeGreaterThan(5)
      for (const id of some) {
        await danceFrom(danceMaster, dances[name], id)
        expect([id, [stateOf(danceMaster), headerManager.count]]).toEqual([id, states.get(id)])
      }
      // and it goes on from there
      const { dancing } = await danceFrom(danceMaster, dances[name], some.at(-1))
      await play(dancing)
      expect(stateOf(danceMaster)).toEqual(atTheEnd)
    },
    30000,
  )

  const bonfire = dances['Bonfire Dance']

  it('can go back, and to the very start', async () => {
    const danceMaster = setUpDance(bonfire.formation)
    danceMaster.restart()
    const home = stateOf(danceMaster)
    await danceFrom(danceMaster, bonfire, '1.0')
    await danceFrom(danceMaster, bonfire, '0')
    expect(stateOf(danceMaster)).toEqual(home)
  })

  it("doesn't let you hear what it skips", async () => {
    const played: string[] = []
    clapSound.play = () => { played.push('clap'); return Promise.resolve() }
    const threeTunes = dances['The Three Tunes']
    await outlineDance(setUpDance(threeTunes.formation), threeTunes)
    expect(played).toEqual([])
  }, 30000)
})
