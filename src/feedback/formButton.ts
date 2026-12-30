import { fillIn } from './details'
import { FORM_LINK } from './formLink'

interface FormOptions {
  /** What the form is for this time */
  title: string
  /** What to write, if the form's own question doesn't say it */
  hint?: string | (() => Promise<string>)
  /** What to send along */
  describe: () => string | Promise<string>
  /** Hold everything still while someone writes, and carry on afterwards */
  pause: () => void
  resume: () => void
}

function makeDialog() {
  const dialog = document.createElement('dialog')
  dialog.id = 'report-dialog'
  const bar = document.createElement('div')
  const newTab = document.createElement('a')
  newTab.target = '_blank'
  newTab.rel = 'noopener'
  newTab.textContent = 'Open in a new tab'
  const close = document.createElement('button')
  close.textContent = 'Close'
  close.addEventListener('click', () => dialog.close())
  bar.append(newTab, close)
  const hint = document.createElement('p')
  const form = document.createElement('iframe')
  form.title = 'Feedback form'
  dialog.append(bar, hint, form)
  document.body.append(dialog)
  return { dialog, newTab, hint, form }
}

// Every button on the page opens the same one
let shared: ReturnType<typeof makeDialog> | undefined

/** Shows the button if there's a form for it to open */
export function setUpFormButton(button: HTMLButtonElement, options: FormOptions): void {
  if (!FORM_LINK) return
  const { dialog, newTab, hint, form } = (shared ??= makeDialog())
  button.hidden = false
  button.addEventListener('click', async () => {
    const link = fillIn(FORM_LINK, await options.describe())
    const advice = typeof options.hint === 'function' ? await options.hint() : options.hint ?? ''
    if (dialog.open) return
    options.pause()
    dialog.setAttribute('aria-label', options.title)
    hint.textContent = advice
    hint.hidden = !advice
    newTab.href = link
    form.src = `${link}&embedded=true`
    dialog.addEventListener('close', () => {
      form.removeAttribute('src')
      options.resume()
    }, { once: true })
    dialog.showModal()
  })
}
