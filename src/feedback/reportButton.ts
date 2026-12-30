import { fillIn } from './details'
import { FORM_LINK } from './formLink'

interface ReportOptions {
  /** What's going on right now, to send along */
  describe: () => string
  /** Hold everything still while someone writes, and carry on afterwards */
  pause: () => void
  resume: () => void
}

function makeDialog() {
  const dialog = document.createElement('dialog')
  dialog.id = 'report-dialog'
  dialog.setAttribute('aria-label', 'Report a problem')
  const bar = document.createElement('div')
  const newTab = document.createElement('a')
  newTab.target = '_blank'
  newTab.rel = 'noopener'
  newTab.textContent = 'Open in a new tab'
  const close = document.createElement('button')
  close.textContent = 'Close'
  close.addEventListener('click', () => dialog.close())
  bar.append(newTab, close)
  const form = document.createElement('iframe')
  form.title = 'Feedback form'
  dialog.append(bar, form)
  document.body.append(dialog)
  return { dialog, newTab, form }
}

/** Shows the button if there's a form for it to open */
export function setUpReportButton(button: HTMLButtonElement, { describe, pause, resume }: ReportOptions): void {
  if (!FORM_LINK) return
  const { dialog, newTab, form } = makeDialog()
  button.hidden = false
  button.addEventListener('click', () => {
    const link = fillIn(FORM_LINK, describe())
    pause()
    newTab.href = link
    form.src = `${link}&embedded=true`
    dialog.showModal()
  })
  dialog.addEventListener('close', () => {
    form.removeAttribute('src')
    resume()
  })
}
