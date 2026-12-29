/** The source files of all the moves, by their path in the project */
const sources = import.meta.glob<string>('../moves/**/*.ts', { query: '?raw', import: 'default', eager: true })

export interface MoveText {
  /** What the comments say about it, if they do. First about all moves like it, and then about this one. */
  description: string[]
  /** Where it is in the project */
  path: string
  source: string
}

/** Just before a declaration: a comment that ends right above it */
const COMMENT_ABOVE = /\/\*\*((?:(?!\*\/)[^])*)\*\/\s*$/

const withoutStars = (comment: string): string =>
  comment.split('\n').map((line) => line.replace(/^\s*\*? ?/, '').trim()).join(' ').trim()

/** Where something at the top level of a file is declared, and up to where the next thing starts */
function findDeclaration(source: string, name: string): { comment: string; body: string } | undefined {
  const match = new RegExp(`^(?:export )?(?:const|(?:async )?function) ${name}\\b`, 'm').exec(source)
  if (!match) return undefined
  const rest = source.slice(match.index)
  const end = /\n(?=\/\*\*|(?:export )?(?:const|async|function|interface|type|declare\w+)\b)/.exec(rest)
  return {
    comment: withoutStars(COMMENT_ABOVE.exec(source.slice(0, match.index))?.[1] ?? ''),
    body: rest.slice(match[0].length, end?.index),
  }
}

/**
 * A move's own comment, after the one of the function it only passes something on to. Without either, it's the comment
 * of whatever in the same file it is made with.
 */
function describe(source: string, name: string, seen = new Set<string>()): string[] {
  const declaration = findDeclaration(source, name)
  if (!declaration || seen.has(name)) return []
  seen.add(name)
  const { comment, body } = declaration
  const [, passesOnTo] = /^[^=]*=[^=]*=>\s*([a-z]\w*)\(/.exec(body) ?? []
  if (comment) return [...(passesOnTo ? describe(source, passesOnTo, seen) : []), comment]
  for (const [used] of body.matchAll(/\b[a-z]\w*(?=\()/g)) {
    const description = describe(source, used, seen)
    if (description.length > 0) return description
  }
  return []
}

/** What there is to read about a move */
export function getMoveText(name: string): MoveText | undefined {
  // Some have what they are called with in their name
  const functionName = name.replace(/\(.*\)$/, '')
  for (const [file, text] of Object.entries(sources)) {
    const source = text.replace(/\r\n/g, '\n')
    if (!new RegExp(`^export (?:const|(?:async )?function) ${functionName}\\b`, 'm').test(source)) continue
    return { description: describe(source, functionName), path: file.replace(/^\.\./, 'src'), source }
  }
  return undefined
}
