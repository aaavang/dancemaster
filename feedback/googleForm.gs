/**
 * Makes the feedback form, and turns every answer into an issue on GitHub. Runs in Google Apps Script, not on the
 * website: see README.md next to this file for how to set it up.
 */

const REPO = 'aaavang/dancemaster'
// Not the label that starts the agent. Somebody has to read a report before that.
const LABEL = 'feedback'
// A flood of reports stays in the form's own answers instead of filling up GitHub
const MOST_ISSUES_A_DAY = 20

const REPORT = 'What looks wrong, or what could be better?'
const DETAILS = 'What was on screen (filled in for you, please leave it as it is)'
const LONGEST_REPORT = 3000
const LONGEST_DETAILS = 3000

/** Run this once by hand. Running it again keeps the same form and prints the link again. */
function setUp() {
  const { code } = askGitHub('get', '')
  if (code !== 200) throw new Error(`GitHub didn't accept GITHUB_TOKEN for ${REPO} (${code})`)

  const properties = PropertiesService.getScriptProperties()
  const formId = properties.getProperty('FORM_ID')
  const form = formId ? FormApp.openById(formId) : makeForm()
  properties.setProperty('FORM_ID', form.getId())

  ScriptApp.getProjectTriggers()
    .filter((trigger) => trigger.getHandlerFunction() === 'onReport')
    .forEach((trigger) => ScriptApp.deleteTrigger(trigger))
  ScriptApp.newTrigger('onReport').forForm(form).onFormSubmit().create()

  if (!canAnyoneOpen(form)) {
    console.warn(`People have to sign in to see the form. Open ${form.getEditUrl()}, choose Publish, and let anyone with the link respond.`)
  }
  const details = form.getItems().find((item) => item.getTitle() === DETAILS).asParagraphTextItem()
  const link = form.createResponse().withItemResponse(details.createResponse('DETAILS')).toPrefilledUrl()
  console.log(`Put this link in src/feedback/formLink.ts:\n${link}`)
}

function makeForm() {
  const form = FormApp.create('Dance Master feedback', true)
    .setDescription('Reports are published on GitHub, where anyone can read them, so please leave out personal details.')
    .setConfirmationMessage('Thank you! Your report has been sent.')
    .setCollectEmail(false)
  const upTo = (length) => FormApp.createParagraphTextValidation().requireTextLengthLessThanOrEqualTo(length).build()
  form.addParagraphTextItem().setTitle(REPORT).setRequired(true).setValidation(upTo(LONGEST_REPORT))
  form.addParagraphTextItem().setTitle(DETAILS).setValidation(upTo(LONGEST_DETAILS))
  return form
}

/** Google sends people who have to sign in somewhere else first */
function canAnyoneOpen(form) {
  const answer = UrlFetchApp.fetch(form.getPublishedUrl(), { followRedirects: false, muteHttpExceptions: true })
  return answer.getResponseCode() === 200
}

/** Runs whenever somebody sends the form */
function onReport(event) {
  const answers = Object.fromEntries(
    event.response.getItemResponses().map((answer) => [answer.getItem().getTitle(), String(answer.getResponse()).trim()]),
  )
  const report = answers[REPORT]
  if (!report || !isWithinLimit()) return

  // If this fails, Google emails the owner of the script, and the report is still in the form's answers
  const { code, text } = askGitHub('post', '/issues', {
    title: titleOf(report),
    body: [
      'Sent with the feedback form on the website. Anyone can send these, so read it before asking an agent to work on it.',
      '### Report',
      fence(report),
      '### What was on screen',
      fence(answers[DETAILS] || 'Nothing was filled in'),
    ].join('\n\n'),
    labels: [LABEL],
  })
  if (code !== 201) throw new Error(`GitHub didn't make an issue (${code}): ${text}`)
}

function titleOf(report) {
  const [firstLine] = report.split('\n')
  return `Feedback: ${firstLine.length > 70 ? `${firstLine.slice(0, 69)}…` : firstLine}`
}

/** Shown exactly as it was written, so a report can't mention people, hide anything or pretend to be the rest of the issue */
function fence(text) {
  const longest = Math.max(2, ...(text.match(/`+/g) || []).map((ticks) => ticks.length))
  const ticks = '`'.repeat(longest + 1)
  return `${ticks}text\n${text}\n${ticks}`
}

function isWithinLimit() {
  const lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    const properties = PropertiesService.getScriptProperties()
    const today = new Date().toISOString().slice(0, 10)
    const [day, count] = (properties.getProperty('ISSUES_TODAY') || '').split(' ')
    const before = day === today ? Number(count) : 0
    if (before >= MOST_ISSUES_A_DAY) return false
    properties.setProperty('ISSUES_TODAY', `${today} ${before + 1}`)
    return true
  } finally {
    lock.releaseLock()
  }
}

function askGitHub(method, path, content) {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN')
  if (!token) throw new Error('Add GITHUB_TOKEN to the script properties first')
  const answer = UrlFetchApp.fetch(`https://api.github.com/repos/${REPO}${path}`, {
    method,
    contentType: 'application/json',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
    muteHttpExceptions: true,
    ...(content && { payload: JSON.stringify(content) }),
  })
  return { code: answer.getResponseCode(), text: answer.getContentText() }
}
