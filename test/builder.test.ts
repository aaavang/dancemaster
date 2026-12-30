import { beforeEach, describe, expect, it } from 'vitest'
import { play, setUpDance } from './helpers/danceFloor'
import { Formations, Positions } from '../src/enums'
import { addStep, addToStep, copyFigure, moveFigure, moveStep, placeAbove, placeBelow, removeMove } from '../src/builder/edits'
import { MadeKinds, findMadeWithin, readMade } from '../src/builder/made'
import { linkTo, readLink } from '../src/builder/madeLink'
import { MadeStore } from '../src/builder/madeStore'
import { MoveBook, everyonesMoves } from '../src/builder/moveBook'
import { check, prepare } from '../src/builder/prepare'
import { getBeatsCounted, getMoveFormations } from '../src/moves'
import type { Figure, Made, Step } from '../src/builder/made'
import type { Formation } from '../src/types'

const makeMove = (name: string, steps: Step[], formation: Formation = Formations.EIGHT_HAND_SQUARE): Made =>
  ({ name, formation, figures: [{ name: '', steps }] })
const bookOf = (...made: Made[]) => new MoveBook(new Map(made.map((move) => [move.name, move])))

async function checkMove(made: Made, ...others: Made[]) {
  const { dance } = prepare(made, bookOf(made, ...others))
  return check(setUpDance(made.formation), dance)
}

describe('changing what you make', () => {
  const figures: Figure[] = [{ name: 'A', steps: [['a'], ['b', 'c']] }, { name: 'B', steps: [['d']] }]
  const stepsOf = (changed: readonly Figure[]) => changed.map(({ steps }) => steps.map((step) => step.join('+')).join(' '))

  it('adds and removes moves', () => {
    expect(stepsOf(addStep(figures, 0, 'x'))).toEqual(['a b+c x', 'd'])
    expect(stepsOf(addToStep(figures, { figure: 1, step: 0 }, 'x'))).toEqual(['a b+c', 'd+x'])
    expect(stepsOf(removeMove(figures, { figure: 0, step: 1 }, 0))).toEqual(['a c', 'd'])
    expect(stepsOf(removeMove(figures, { figure: 0, step: 0 }, 0))).toEqual(['b+c', 'd'])
    expect(stepsOf(figures)).toEqual(['a b+c', 'd'])
  })

  it('moves steps up and down, also to other figures', () => {
    const up = (figure: number, step: number) => placeAbove(figures, { figure, step })
    const down = (figure: number, step: number) => placeBelow(figures, { figure, step })
    const move = (figure: number, step: number, to = up(figure, step)!) => moveStep(figures, { figure, step }, to)
    expect(stepsOf(move(0, 1).figures)).toEqual(['b+c a', 'd'])
    expect(move(1, 0)).toMatchObject({ place: { figure: 0, step: 2 } })
    expect(stepsOf(move(1, 0).figures)).toEqual(['a b+c d', ''])
    expect(move(0, 0, down(0, 0)!)).toMatchObject({ place: { figure: 0, step: 1 } })
    expect(stepsOf(move(0, 0, down(0, 0)!).figures)).toEqual(['b+c a', 'd'])
    expect(stepsOf(move(0, 1, down(0, 1)!).figures)).toEqual(['a', 'b+c d'])
    expect([up(0, 0), down(1, 0)]).toEqual([undefined, undefined])
  })

  it('copies and moves figures', () => {
    expect(copyFigure(figures, 0).map(({ name }) => name)).toEqual(['A', 'A', 'B'])
    expect(moveFigure(figures, 0, 1).map(({ name }) => name)).toEqual(['B', 'A'])
  })
})

describe('moves you make', () => {
  it('dances its steps one after another, and knows how long they take', async () => {
    const made = makeMove('There and Back', [['advanceAndRetire'], ['fullChain']])
    const { outline, beats, warnings, awayFromHome } = await checkMove(made)
    expect(outline[0].parts.map(({ name, startBeat }) => [name, startBeat])).toEqual([['advanceAndRetire', 0], ['fullChain', 8]])
    expect(beats).toBe(outline[0].parts[0].beats + outline[0].parts[1].beats)
    expect([warnings, awayFromHome]).toEqual([[], []])
  })

  it('can be in another one, and in a dance', async () => {
    const inner = makeMove('Inner', [['advanceAndRetire'], ['seeSaw']])
    const outer = makeMove('Outer', [['Inner'], ['fullChain']])
    const dance: Made = { ...outer, name: 'Dance', figures: [{ name: 'First', steps: [['Outer']] }, { name: 'Second', steps: [['Inner']] }] }
    const { outline, warnings } = await checkMove(dance, inner, outer)
    expect(outline.map(({ name }) => name)).toEqual(['First', 'Second'])
    const [made] = outline[0].parts
    expect(made.name).toBe('Outer')
    expect(made.parts.map(({ name }) => name)).toEqual(['Inner', 'fullChain'])
    expect(made.parts[0].parts.map(({ name }) => name)).toEqual(['advanceAndRetire', 'seeSaw'])
    expect(warnings).toEqual([])
  })

  it('says who does something wrong in which part', async () => {
    const inner = makeMove('Inner', [['seeSaw'], ['topsAdvanceAndRetire', 'advanceAndRetire']])
    const { warnings } = await checkMove(makeMove('Outer', [['Inner']]), inner)
    expect(warnings).toHaveLength(4)
    expect(warnings).toContain(
      'Outer #1 Inner #2 topsAdvanceAndRetire + advanceAndRetire: first-top-lead has two places to go to at the same time',
    )
  })

  it('counts moves at the same time once, however they are made up', async () => {
    const twice = makeMove('Tops Twice', [['topsAdvanceAndRetire'], ['topsAdvanceAndRetire']])
    const made = makeMove('Both', [['Tops Twice', 'sidesAdvanceAndRetire'], ['advanceAndRetire']])
    const { outline, beats, warnings } = await checkMove(made, twice)
    expect(beats).toBe(24)
    const [both, after] = outline[0].parts
    expect([both.isAllAtOnce, both.beats, after.startBeat]).toEqual([true, 16, 16])
    expect(both.parts.map((part) => part.beats)).toEqual([16, 8])
    expect(warnings).toEqual([])

    // Also when it's shown, and moves start a little later each time
    const before = getBeatsCounted()
    await play(prepare(made, bookOf(made, twice)).dance.executor.do())
    expect(getBeatsCounted() - before).toBe(24)
    expect(document.getElementById('header')!.textContent).toMatch(/ - 1$/)
  })

  it('notices who ends somewhere else', async () => {
    const { awayFromHome } = await checkMove(makeMove('Off', [['quarterCircleLeft']]))
    expect(awayFromHome).toHaveLength(8)
    expect(awayFromHome).toContain(Positions.FIRST_TOP_LEAD)
  })

  it('can only be danced where all of its moves can', () => {
    const book = bookOf(
      makeMove('Anywhere', [['faceCenter']]),
      makeMove('Four', [['faceCenter'], ['heyes']]),
      makeMove('Nowhere', [['heyes'], ['linkArmsWithNextCouple']]),
    )
    const formationsOf = (name: string) => getMoveFormations(book.find(name)!)
    expect(formationsOf('Anywhere')).toBeUndefined()
    expect(formationsOf('Four')).toEqual([Formations.TWO_FACING_TWO])
    expect(formationsOf('Nowhere')).toEqual([])
    expect(book.findStep(['Four'], Formations.TWO_FACING_TWO)).toBeDefined()
    expect(book.findStep(['Four'], Formations.EIGHT_HAND_SQUARE)).toBeUndefined()
  })

  it("isn't there if it's in itself, or made of something that's gone", () => {
    const book = bookOf(makeMove('A', [['B']]), makeMove('B', [['A']]), makeMove('C', [['gone']]), makeMove('D', [['C']]))
    expect(['A', 'B', 'C', 'D', 'gone'].filter((name) => book.find(name))).toEqual([])
  })

  it('leaves out steps that need another formation, and knows where the others are', () => {
    const { partOf, placeOf } = prepare(makeMove('Some', [['heyes'], ['fullChain']]), bookOf())
    expect([...partOf]).toEqual([['0.1', '0.0']])
    expect([...placeOf]).toEqual([['0.0', '0.1']])
  })
})

describe('keeping what you make', () => {
  const store = new MadeStore(new Set(everyonesMoves.keys()))
  beforeEach(() => localStorage.clear())

  it('gives everything another name', () => {
    store.save(MadeKinds.MOVE, makeMove('Mine', [['seeSaw']]))
    expect(store.freeName(MadeKinds.MOVE, 'Mine')).toBe('Mine 2')
    expect(store.freeName(MadeKinds.MOVE, 'fullChain')).toBe('fullChain 2')
    expect(store.freeName(MadeKinds.DANCE, 'Mine')).toBe('Mine')
  })

  it('renames a move wherever it is', () => {
    store.save(MadeKinds.MOVE, makeMove('Mine', [['seeSaw']]))
    store.save(MadeKinds.MOVE, makeMove('Outer', [['fullChain', 'Mine']]))
    store.save(MadeKinds.DANCE, makeMove('Dance', [['Mine']]))
    store.rename(MadeKinds.MOVE, 'Mine', 'Better')
    expect(store.list(MadeKinds.MOVE)).toEqual([makeMove('Better', [['seeSaw']]), makeMove('Outer', [['fullChain', 'Better']])])
    expect(store.usesOf('Better')).toEqual(['Outer', 'Dance'])
    expect(store.usesOf('Mine')).toEqual([])
  })

  it('survives anything that was saved wrong', () => {
    localStorage.setItem('dancemaster-made-moves', JSON.stringify([{ name: 'Bad' }, makeMove('Good', [['seeSaw']])]))
    expect(store.list(MadeKinds.MOVE).map(({ name }) => name)).toEqual(['Good'])
    localStorage.setItem('dancemaster-made-moves', '{')
    expect(store.list(MadeKinds.MOVE)).toEqual([])
  })

  it.each([
    null, 'x', {}, { ...makeMove('X', []), formation: 'NOWHERE' }, { ...makeMove('X', []), figures: [] },
    { ...makeMove('X', []), name: '  ' }, makeMove('X', [[]]), makeMove('X', [[1 as never]]),
  ])("doesn't accept %j", (value) => {
    expect(readMade(value)).toBeUndefined()
  })

  it('sends a dance with the moves it needs, which come before what is made with them', async () => {
    const [inner, outer] = [makeMove('Inner', [['seeSaw']]), makeMove('Outer', [['Inner'], ['fullChain']])]
    for (const move of [outer, makeMove('Other', [['seeSaw']]), inner]) store.save(MadeKinds.MOVE, move)
    const dance = makeMove('Danse Mór', [['Outer']])
    expect(findMadeWithin(dance, store.moves())).toEqual([inner, outer])
    const link = await linkTo(store.bundle(MadeKinds.DANCE, dance))
    expect(new URL(link).pathname).toBe('/dance-builder.html')
    expect(await readLink(new URL(link).search)).toEqual({ kind: MadeKinds.DANCE, made: dance, moves: [inner, outer] })
    expect(await readLink('?dance=1')).toBeUndefined()
    await expect(readLink('?made=nonsense')).rejects.toThrow()
  })

  it("keeps yours when somebody else's has the same name", () => {
    const mine = makeMove('Inner', [['seeSaw']])
    store.save(MadeKinds.MOVE, mine)
    const theirs = [makeMove('Inner', [['fullChain']]), makeMove('Outer', [['Inner']])]
    const bundle = { kind: MadeKinds.DANCE, made: makeMove('Dance', [['Outer'], ['Inner']]), moves: theirs }
    const added = store.add(bundle)
    expect(added).toEqual(makeMove('Dance', [['Outer'], ['Inner 2']]))
    expect(store.list(MadeKinds.MOVE)).toEqual([mine, makeMove('Inner 2', [['fullChain']]), makeMove('Outer', [['Inner 2']])])
  })

  it("doesn't keep the same thing twice", () => {
    const bundle = { kind: MadeKinds.DANCE, made: makeMove('Dance', [['Inner']]), moves: [makeMove('Inner', [['seeSaw']])] }
    expect(store.add(bundle)).toEqual(store.add(bundle))
    expect([store.list(MadeKinds.MOVE), store.list(MadeKinds.DANCE)].map((list) => list.length)).toEqual([1, 1])
  })
})
