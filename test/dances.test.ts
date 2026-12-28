import { describe, it, expect } from 'vitest'
import { play, setUpDance } from './helpers/danceFloor'
import { danceMonitor } from '../src/danceMonitor'
import { dances } from '../src/dances'

describe('dances run without choreography warnings', () => {
  it.each(Object.values(dances))('$name', async ({ formation, executor }) => {
    const danceMaster = setUpDance(formation)
    const warnings: string[] = []
    const stop = danceMonitor.onWarning(({ message }) => warnings.push(message))
    await play(executor.do(danceMaster))
    stop()
    expect(warnings).toEqual([])
  }, 30000)
})
