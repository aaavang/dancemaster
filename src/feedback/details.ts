import type { Figure, Made } from '../builder/made'
import type { DanceMaster } from '../danceMaster'
import type { Formation } from '../types'

const PLACEHOLDER = 'DETAILS'
const MOST_WARNINGS = 5
// Links can only be so long, and some letters take three characters
const MOST_DETAILS = 1500
// Leaves room for what comes before it
const LONGEST_LINK = 1300

const textOf = (selector: string) => document.querySelector(selector)?.textContent?.trim() ?? ''

/** Warnings about the choreography that are on screen */
function listWarnings(): string {
  return summarize([...document.querySelectorAll('#dance-warnings li')].map((item) => item.textContent ?? ''))
}

function summarize(warnings: string[]): string {
  const more = warnings.length - MOST_WARNINGS
  return [...warnings.slice(0, MOST_WARNINGS), ...(more > 0 ? [`and ${more} more`] : [])].join('; ')
}

const version = () => import.meta.env.VITE_VERSION ?? 'development'

/** One line each. Leaves out whatever there's nothing to say about. */
const asLines = (details: Record<string, string | null>): string =>
  Object.entries(details)
    .filter(([, value]) => value)
    .map(([name, value]) => `${name}: ${value}`)
    .join('\n')

/** What someone needs to know to see the same thing */
export function describeWhatsGoingOn(danceMaster: DanceMaster, more: Record<string, string | null>): string {
  return asLines({
    ...more,
    Formation: danceMaster.state.formation,
    Step: danceMaster.latestMove,
    'Title and beat': textOf('#header'),
    Warnings: listWarnings(),
    Link: window.location.href,
    Version: version(),
    Screen: `${window.innerWidth} x ${window.innerHeight}`,
    Browser: navigator.userAgent,
  })
}

/** A dance somebody made. The moves come last, because a long list gets cut off, and the link has all of them. */
export const describeDance = (formation: Formation, moves: string[], link: string): string =>
  asLines({
    'Submitted dance': `${moves.length} ${moves.length === 1 ? 'move' : 'moves'}`,
    Formation: formation,
    Link: link,
    Version: version(),
    'Move list': moves.join(', '),
  })

/** Whether there's room for a link in what we fill in. Half of one is no use. */
export const isShortEnough = (link: string): boolean => link.length <= LONGEST_LINK

/** The names of their own moves can have anything in them */
const quote = (name: string): string => (/^\w+(\(\d+\))?$/.test(name) ? name : `“${name}”`)

const listSteps = ({ steps }: Figure): string => steps.map((step) => step.map(quote).join(' + ')).join(', ')

const listFigures = ({ figures }: Made): string =>
  figures.map((figure) => (figure.name ? `${figure.name}: ${listSteps(figure)}` : listSteps(figure))).join(' | ')

interface Submission {
  /** What it is */
  label: string
  made: Made
  /** The ones they made for it */
  moves: Made[]
  length: string
  warnings: string[]
  link: string
}

/** Something from one of the builders. What matters most comes first, because the end gets cut off if it's long. */
export const describeMade = ({ label, made, moves, length, warnings, link }: Submission): string =>
  asLines({
    [`Submitted ${label.toLowerCase()}`]: made.name,
    Formation: made.formation,
    Length: length,
    Link: isShortEnough(link) ? link : 'too long to fill in, so it should be in the report',
    Version: version(),
    'Made of': listFigures(made),
    'Their own moves': moves.map((move) => `${quote(move.name)} = ${listFigures(move)}`).join('; '),
    Warnings: summarize(warnings),
  })

export const fillIn = (formLink: string, details: string): string =>
  formLink.replace(PLACEHOLDER, () => encodeURIComponent(details.slice(0, MOST_DETAILS)))
