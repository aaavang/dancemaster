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

const isExported = (source: string, name: string): boolean =>
  new RegExp(`^export (?:const|(?:async )?function) ${name}\\b`, 'm').test(source)

/** Some have what they are called with in their name */
const functionNameOf = (name: string): string => name.replace(/\(.*\)$/, '')

/** The functions from other files, or exported by the same one, that a move is made with */
export function getNamesUsedBy(name: string): Set<string> {
  const text = getMoveText(name)
  const used = new Set<string>()
  if (!text) return used
  const { source } = text
  const imported = new Set([...source.matchAll(/^import \{([^}]*)\}/gm)].flatMap(([, names]) => names.match(/\w+/g) ?? []))
  const seen = new Set<string>()
  const visit = (declared: string) => {
    if (seen.has(declared)) return
    seen.add(declared)
    const body = findDeclaration(source, declared)?.body
    if (body === undefined) return
    const code = body.replace(/\/\*[^]*?\*\/|\/\/.*|'[^'\n]*'|"[^"\n]*"/g, '')
    // Not what comes after a dot, and not the names of properties
    for (const [word] of code.matchAll(/(?<![.\w])[A-Za-z]\w*(?!\w|\s*:)/g)) {
      if (imported.has(word)) used.add(word)
      else if (findDeclaration(source, word)) {
        // Others may have a move by the same name as something that is only for this file
        if (isExported(source, word)) used.add(word)
        visit(word)
      }
    }
  }
  visit(functionNameOf(name))
  return used
}

/** What there is to read about a move */
export function getMoveText(name: string): MoveText | undefined {
  const functionName = functionNameOf(name)
  for (const [file, text] of Object.entries(sources)) {
    const source = text.replace(/\r\n/g, '\n')
    if (!isExported(source, functionName)) continue
    return { description: describe(source, functionName), path: file.replace(/^\.\./, 'src'), source }
  }
  return undefined
}
