import { pauseAnimations, resumeAnimations, setPlaybackSpeed } from '../playback'

export const Playing = { YES: 'YES', PAUSED: 'PAUSED', FINISHED: 'FINISHED' } as const
type PlayingState = keyof typeof Playing

const LABELS = { [Playing.YES]: 'Pause', [Playing.PAUSED]: 'Resume', [Playing.FINISHED]: 'Play' }

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!

/** The buttons above the floor, which both explorers have */
export class PlayControls {
  private playing: PlayingState = Playing.FINISHED
  private isPausedForReport = false
  private readonly playButton = find<HTMLButtonElement>('#play')

  constructor(private readonly startOver: () => void) {
    const speed = find<HTMLSelectElement>('#speed')
    const showPaths = find<HTMLInputElement>('#show-paths')
    this.playButton.addEventListener('click', () => this.toggle())
    find('#restart').addEventListener('click', startOver)
    speed.addEventListener('change', () => setPlaybackSpeed(Number(speed.value)))
    showPaths.addEventListener('change', () => find('#stage').classList.toggle('hide-paths', !showPaths.checked))
  }

  get state(): PlayingState {
    return this.playing
  }

  set state(state: PlayingState) {
    this.playing = state
    this.playButton.textContent = LABELS[state]
  }

  pauseForReport(): void {
    this.isPausedForReport = this.playing === Playing.YES
    if (this.isPausedForReport) this.toggle()
  }

  resumeAfterReport(): void {
    if (this.isPausedForReport && this.playing === Playing.PAUSED) this.toggle()
  }

  private toggle(): void {
    if (this.playing === Playing.YES) {
      pauseAnimations()
      this.state = Playing.PAUSED
    } else if (this.playing === Playing.PAUSED) {
      resumeAnimations()
      this.state = Playing.YES
    } else {
      this.startOver()
    }
  }
}
