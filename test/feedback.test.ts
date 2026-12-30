import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { setUpDance } from './helpers/danceFloor'
import { Formations } from '../src/enums'
import { describeDance, describeWhatsGoingOn, fillIn } from '../src/feedback/details'

const REPORT = 'What looks wrong, or what could be better?'
const DETAILS = 'What was on screen (filled in for you, please leave it as it is)'

/** The script runs at Google, so stand in for the parts of Google it uses */
function loadScript(responseCode = 201) {
  const properties = new Map([['GITHUB_TOKEN', 'secret']])
  const sent: { url: string; method: string; headers: Record<string, string>; payload: string }[] = []
  const script = runInNewContext(`${readFileSync('feedback/googleForm.gs', 'utf8')}; ({ onReport })`, {
    console,
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (name: string) => properties.get(name) ?? null,
        setProperty: (name: string, value: string) => properties.set(name, value),
      }),
    },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    UrlFetchApp: {
      fetch: (url: string, options: object) => {
        sent.push({ url, ...options } as (typeof sent)[number])
        return { getResponseCode: () => responseCode, getContentText: () => 'answer' }
      },
    },
  }) as { onReport: (event: unknown) => void }
  const send = (answers: Record<string, string>) =>
    script.onReport({
      response: {
        getItemResponses: () => Object.entries(answers).map(([title, answer]) => ({
          getItem: () => ({ getTitle: () => title }),
          getResponse: () => answer,
        })),
      },
    })
  return { send, sent, issue: () => JSON.parse(sent[0].payload) }
}

describe('the script behind the feedback form', () => {
  it('makes an issue out of a report, without starting an agent', () => {
    const { send, sent, issue } = loadScript()
    send({ [REPORT]: 'The leads bump into each other\nin the second half', [DETAILS]: 'Dance: High-Cauled Cap' })
    expect(sent).toHaveLength(1)
    expect(sent[0]).toMatchObject({ url: 'https://api.github.com/repos/aaavang/dancemaster/issues', method: 'post' })
    expect(sent[0].headers.Authorization).toBe('Bearer secret')
    expect(issue().title).toBe('Feedback: The leads bump into each other')
    expect(issue().labels).toEqual(['feedback'])
    expect(issue().body).toContain('```text\nThe leads bump into each other\nin the second half\n```')
    expect(issue().body).toContain('```text\nDance: High-Cauled Cap\n```')
  })

  it("doesn't let a report out of its box", () => {
    const { send, issue } = loadScript()
    send({ [REPORT]: 'Look\n```\n@someone <!-- hidden -->\n````' })
    expect(issue().body).toContain('`````text\nLook\n```\n@someone <!-- hidden -->\n````\n`````')
  })

  it('stops making issues when there are too many in a day', () => {
    const { send, sent } = loadScript()
    for (let i = 0; i < 30; i++) send({ [REPORT]: `Report ${i}` })
    expect(sent).toHaveLength(20)
  })

  it('says so when GitHub refuses, and ignores empty reports', () => {
    const { send, sent } = loadScript(403)
    expect(() => send({ [REPORT]: 'Hello' })).toThrow('403')
    send({ [REPORT]: '  ' })
    expect(sent).toHaveLength(1)
  })
})

describe('what is sent along with a report', () => {
  it('says what was on the floor, and leaves out what there is nothing to say about', () => {
    const danceMaster = setUpDance(Formations.TWO_FACING_TWO)
    danceMaster.latestMove = 'Humours of Bandon / Body #2 square'
    const details = describeWhatsGoingOn(danceMaster, { Dance: 'Humours of Bandon', 'Clicked dancer': null }).split('\n')
    expect(details).toContain('Dance: Humours of Bandon')
    expect(details).toContain('Formation: TWO_FACING_TWO')
    expect(details).toContain('Step: Humours of Bandon / Body #2 square')
    expect(details).toContain(`Link: ${window.location.href}`)
    expect(details.join('\n')).not.toMatch(/Clicked dancer|Warnings/)
  })

  it('says what is in a dance somebody made', () => {
    const details = describeDance(Formations.TWO_FACING_TWO, ['heyes', 'seeSaw'], 'https://example.com/?moves=abc')
    expect(details.split('\n')).toEqual([
      'Submitted dance: 2 moves',
      'Formation: TWO_FACING_TWO',
      'Link: https://example.com/?moves=abc',
      'Version: development',
      'Move list: heyes, seeSaw',
    ])
  })

  it('fits in the link to the form', () => {
    const link = fillIn('https://example.com/form?entry.1=DETAILS', `Dance: An Rince Mór & more $& ${'x'.repeat(5000)}`)
    expect(new URL(link).searchParams.get('entry.1')).toMatch(/^Dance: An Rince Mór & more \$& x+$/)
    expect(link.length).toBeLessThan(2000)
  })
})
