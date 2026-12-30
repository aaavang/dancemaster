import type { DanceMonitor } from './danceMonitor'
import type { DanceWarning } from './types'

const FLASH_MS = 3000

/** Show choreography warnings on screen while the dance is running. Returns a function that clears them. */
export function setupWarningsPanel(monitor: Pick<DanceMonitor, 'onWarning'>, panel: HTMLElement): () => void {
  const list = panel.querySelector('ul')!
  const counts = new Map<string, { count: number; badge: HTMLElement }>()

  const clear = () => {
    list.replaceChildren()
    counts.clear()
    panel.hidden = true
  }
  panel.querySelector('button')!.addEventListener('click', clear)

  monitor.onWarning(({ message, dancer }: DanceWarning) => {
    console.warn(`[dance] ${message}`)

    if (dancer) {
      dancer.arrowElem.classList.add('dance-warning')
      setTimeout(() => dancer.arrowElem.classList.remove('dance-warning'), FLASH_MS)
    }

    const existing = counts.get(message)
    if (existing) {
      existing.count++
      existing.badge.textContent = ` ×${existing.count}`
      return
    }
    const item = document.createElement('li')
    const badge = document.createElement('span')
    item.append(message, badge)
    list.append(item)
    counts.set(message, { count: 1, badge })
    panel.hidden = false
    list.scrollTop = list.scrollHeight
  })
  return clear
}
