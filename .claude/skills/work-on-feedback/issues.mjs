// Prints the open feedback from GitHub, or everything about some issues: node issues.mjs [number…]
// The repository is public, so this needs no token. GitHub allows 60 requests an hour that way.
const REPO = 'https://api.github.com/repos/aaavang/dancemaster'
const LABEL = 'feedback'

async function ask(path) {
  const answer = await fetch(REPO + path, { headers: { Accept: 'application/vnd.github+json' } })
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status} for ${path}: ${(await answer.json()).message}`)
  return answer.json()
}

const day = (date) => date.slice(0, 10)
const labelsOf = (issue) => issue.labels.map(({ name }) => name).join(', ') || 'no labels'

async function show(number) {
  const issue = await ask(`/issues/${number}`)
  console.log(`#${number} ${issue.title}\n${issue.state}, ${labelsOf(issue)}, ${day(issue.created_at)}\n`)
  // The form's script makes issues with the owner's token, whoever wrote them
  console.log(`--- Written by a visitor or ${issue.user.login}\n${issue.body ?? ''}\n`)
  for (const comment of issue.comments > 0 ? await ask(`/issues/${number}/comments?per_page=100`) : []) {
    const who = comment.author_association === 'OWNER' ? 'the owner' : 'somebody else'
    console.log(`--- Comment by ${comment.user.login}, ${who}, ${day(comment.created_at)}\n${comment.body}\n`)
  }
}

async function list() {
  const issues = await ask(`/issues?labels=${LABEL}&state=open&sort=created&direction=asc&per_page=100`)
  if (issues.length === 0) console.log('There is no open feedback.')
  for (const issue of issues) {
    const about = issue.body?.match(/^(Submitted dance|Submitted move|Dance|Move|Move list): .*/m)?.[0] ?? 'It does not say which dance or move'
    console.log(`#${issue.number} ${issue.title}\n    ${about} | ${labelsOf(issue)} | ${day(issue.created_at)} | ${issue.comments} comments`)
  }
}

const numbers = process.argv.slice(2).map((number) => number.replace('#', ''))
const wrong = numbers.find((number) => !/^\d+$/.test(number))
try {
  if (wrong !== undefined) throw new Error(`${wrong} isn't an issue number`)
  if (numbers.length === 0) await list()
  for (const number of numbers) await show(number)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
