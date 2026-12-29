import { describe, it, expect } from 'vitest'
import './helpers/danceFloor'
import { moveCategories } from '../src/moveCatalog'
import * as M from '../src/moves'

const sources = import.meta.glob<string>('../src/moves/**/*.ts', { query: '?raw', import: 'default', eager: true })

// Only tidies up between other moves
const HELPERS = ['followsGoHome']

describe('moveCatalog', () => {
  it('has every move that can be danced by itself', () => {
    const listed = new Set(Object.values(moveCategories).flat().map(({ func }) => func))
    const exported = Object.values(sources).flatMap((source) =>
      [...source.matchAll(/^export const (\w+) = (?:async )?\(\): Promise<void>/gm)].map(([, name]) => name))
    expect(exported.length).toBeGreaterThan(150)
    const missing = exported.filter((name) => !HELPERS.includes(name) && !listed.has(M[name as keyof typeof M] as never))
    expect(missing).toEqual([])
  })
})
