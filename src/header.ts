export class HeaderManager {
  /** Beats since the start */
  count = 0
  private text = ''
  // How many moves are keeping their own title up, counting ones inside each other
  private keepers = 0
  private readonly el: HTMLElement

  constructor(el: HTMLElement) {
    this.el = el
  }

  /** Show one title for all of a move that is made of others, instead of the titles of its parts */
  async keepTitle<T>(title: string, dance: () => Promise<T>): Promise<T> {
    this.update(title)
    this.keepers++
    try {
      return await dance()
    } finally {
      this.keepers--
    }
  }

  update(text?: string): void {
    if (text && this.keepers === 0) {
      this.text = text
    }
    this.el.textContent = `${this.text} - ${(this.count % 8) + 1}`
  }

  clear(): void {
    this.el.textContent = ''
  }

  tick(): void {
    this.count++
    this.update()
  }

  resetCount(): void {
    this.count = 0
  }

  reset(): void {
    this.text = ''
    this.keepers = 0
    this.resetCount()
    this.clear()
  }
}

export const headerManager = new HeaderManager(document.getElementById('header')!)
