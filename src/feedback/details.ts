import type { DanceMaster } from '../danceMaster'
import type { Formation } from '../types'

const PLACEHOLDER = 'DETAILS'
const MOST_WARNINGS = 5
// Links can only be so long, and some letters take three characters
const MOST_DETAILS = 1500

const textOf = (selector: string) => document.querySelector(selector)?.textContent?.trim() ?? ''

/** Warnings about the choreography that are on screen */
function listWarnings(): string {
  const warnings = [...document.querySelectorAll('#dance-warnings li')].map((item) => item.textContent ?? '')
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

export const fillIn = (formLink: string, details: string): string =>
  formLink.replace(PLACEHOLDER, () => encodeURIComponent(details.slice(0, MOST_DETAILS)))
