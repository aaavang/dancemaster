import { compress, decompress } from '../compress'
import { MadeKinds, readMade } from './made'
import type { Bundle } from './madeStore'

const PARAMETER = 'made'
const PAGES = { [MadeKinds.MOVE]: '/move-builder.html', [MadeKinds.DANCE]: '/dance-builder.html' }

/** Opens it in somebody else's browser, with the moves you made for it */
export async function linkTo(bundle: Bundle): Promise<string> {
  const url = new URL(PAGES[bundle.kind], window.location.href)
  url.searchParams.set(PARAMETER, await compress(JSON.stringify(bundle)))
  return url.toString()
}

/** What the page was opened with, if it was from a link like that. Fails if there's something wrong with it. */
export async function readLink(search: string): Promise<Bundle | undefined> {
  const encoded = new URLSearchParams(search).get(PARAMETER)
  if (encoded === null) return undefined
  const { kind, made, moves } = JSON.parse(await decompress(encoded)) as Partial<Record<keyof Bundle, unknown>>
  const [readable, within] = [readMade(made), Array.isArray(moves) ? moves.map(readMade) : [undefined]]
  if ((kind !== MadeKinds.MOVE && kind !== MadeKinds.DANCE) || !readable) throw new Error("it isn't a dance or a move")
  return { kind, made: readable, moves: within.map((move) => {
    if (!move) throw new Error('one of its moves is broken')
    return move
  }) }
}
