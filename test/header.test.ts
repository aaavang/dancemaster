import { describe, it, expect, beforeEach } from 'vitest'
import { HeaderManager } from '../src/header'

describe('HeaderManager', () => {
  let el: HTMLDivElement
  let header: HeaderManager

  beforeEach(() => {
    el = document.createElement('div')
    header = new HeaderManager(el)
  })

  it('update(text) sets innerHTML with text and beat 1', () => {
    header.update('Advance and Retire')
    expect(el.innerHTML).toBe('Advance and Retire - 1')
  })

  it('shows a title as it is written, as anyone can name their own moves', () => {
    header.update('<img src=x>')
    expect(el.children).toHaveLength(0)
    expect(el.textContent).toBe('<img src=x> - 1')
  })

  it('update() with no arg keeps previous text', () => {
    header.update('Swing')
    header.update()
    expect(el.innerHTML).toBe('Swing - 1')
  })

  it('keepTitle() shows one title until the dancing is done, even with another inside it', async () => {
    await header.keepTitle('Whole', async () => {
      header.update('Part')
      await header.keepTitle('Inner', async () => header.update('Inner part'))
      header.update('Last part')
      expect(el.innerHTML).toBe('Whole - 1')
    })
    header.update('Next')
    expect(el.innerHTML).toBe('Next - 1')
  })

  it('keepTitle() lets go of the title when a move fails', async () => {
    await expect(header.keepTitle('Whole', () => Promise.reject(new Error('oops')))).rejects.toThrow('oops')
    header.update('Next')
    expect(el.innerHTML).toBe('Next - 1')
  })

  it('tick() increments beat counter and updates display', () => {
    header.update('Move')
    header.tick()
    expect(el.innerHTML).toBe('Move - 2')
  })

  it('tick() wraps beat after 8 ticks back to 1', () => {
    header.update('Move')
    for (let i = 0; i < 8; i++) {
      header.tick()
    }
    // count=8, (8 % 8) + 1 = 1
    expect(el.innerHTML).toBe('Move - 1')
  })

  it('resetCount() resets beat counter to 0', () => {
    header.update('Move')
    header.tick()
    header.tick()
    header.resetCount()
    header.update()
    expect(el.innerHTML).toBe('Move - 1')
  })

  it('clear() sets innerHTML to empty string', () => {
    header.update('Something')
    header.clear()
    expect(el.innerHTML).toBe('')
  })
})
