import type { DanceMaster } from '../danceMaster'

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

/** What someone needs to know to see the same thing, one line each. Leaves out whatever there's nothing to say about. */
export function describeWhatsGoingOn(danceMaster: DanceMaster, more: Record<string, string | null>): string {
  const lines: Record<string, string | null> = {
    ...more,
    Formation: danceMaster.state.formation,
    Step: danceMaster.latestMove,
    'Title and beat': textOf('#header'),
    Warnings: listWarnings(),
    Link: window.location.href,
    Version: import.meta.env.VITE_VERSION ?? 'development',
    Screen: `${window.innerWidth} x ${window.innerHeight}`,
    Browser: navigator.userAgent,
  }
  return Object.entries(lines)
    .filter(([, value]) => value)
    .map(([name, value]) => `${name}: ${value}`)
    .join('\n')
}

export const fillIn = (formLink: string, details: string): string =>
  formLink.replace(PLACEHOLDER, () => encodeURIComponent(details.slice(0, MOST_DETAILS)))
