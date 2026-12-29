/** How many beats it takes to close the gap between the dancers, and to open it again at the end */
const EVENING_OUT_BEATS = 3
const POINTS_PER_BEAT = 2
const NUM_BEATS = 16

const smooth = (progress: number) => progress ** 2 * (3 - 2 * progress)

/** Which of the three goes first. They start in a line, and the middle one goes around the `FIRST` one. */
export const FigureOfEightPlaces = {
  MIDDLE: 'middle',
  /** Whoever the middle one dances around first */
  FIRST: 'first',
  LAST: 'last',
} as const
export type FigureOfEightPlace = (typeof FigureOfEightPlaces)[keyof typeof FigureOfEightPlaces]

// Where they start on the way around, and how much further on they'd be if all three were evenly spaced
const STARTS: Record<FigureOfEightPlace, { degrees: number; toEvenOut: number }> = {
  [FigureOfEightPlaces.MIDDLE]: { degrees: 0, toEvenOut: 0 },
  [FigureOfEightPlaces.FIRST]: { degrees: 90, toEvenOut: 30 },
  [FigureOfEightPlaces.LAST]: { degrees: 270, toEvenOut: -30 },
}

/**
 * Three dancers, or three couples, dance a figure of eight along their line in 8 bars. They pass each other by the
 * right at the end where they start and by the left at the other end. Each point is from the middle of the line:
 * `along` 1 at the first one's place and -1 at the last one's, and `right` from -1 to 1 to the right looking that way.
 */
export const figureOfEightPath = (place: FigureOfEightPlace): { along: number; right: number; beat: number }[] => {
  const { degrees, toEvenOut } = STARTS[place]
  return Array.from({ length: NUM_BEATS * POINTS_PER_BEAT }, (_, i) => {
    const beat = (i + 1) / POINTS_PER_BEAT
    const evenness = smooth(Math.min(1, Math.min(beat, NUM_BEATS - beat) / EVENING_OUT_BEATS))
    const radians = ((degrees + toEvenOut * evenness + (360 * beat) / NUM_BEATS) * Math.PI) / 180
    return { along: Math.sin(radians), right: -Math.sin(2 * radians), beat }
  })
}
