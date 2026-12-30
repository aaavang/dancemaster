export const Formations = {
  EIGHT_HAND_SQUARE: 'EIGHT_HAND_SQUARE',
  TWO_FACING_TWO: 'TWO_FACING_TWO',
  THREE_FACING_THREE: 'THREE_FACING_THREE',
  FOUR_FACING_FOUR: 'FOUR_FACING_FOUR',
  /** Partners facing each other in two lines */
  TWO_COUPLE_LINES: 'TWO_COUPLE_LINES',
  THREE_COUPLE_LINES: 'THREE_COUPLE_LINES',
  FIVE_COUPLE_LINES: 'FIVE_COUPLE_LINES',
  SIX_COUPLE_LINES: 'SIX_COUPLE_LINES',
  /** Four couples in two lines, with the even couples in each other's places */
  ALTERNATING_LINES: 'ALTERNATING_LINES',
  THREE_COUPLE_RING: 'THREE_COUPLE_RING',
  SIX_COUPLE_RING: 'SIX_COUPLE_RING',
  EIGHT_COUPLE_RING: 'EIGHT_COUPLE_RING',
} as const

export const Role = {
  LEAD: 'LEAD',
  FOLLOW: 'FOLLOW',
  ALL: 'ALL',
  LEFT: 'LEFT',
  RIGHT: 'RIGHT',
  CENTER: 'CENTER',
} as const

/** Couples who dance a figure together, named for where their home is */
export const Couples = {
  TOPS: 'TOPS',
  SIDES: 'SIDES',
  FIRST_TOPS: 'FIRST_TOPS',
  SECOND_TOPS: 'SECOND_TOPS',
  FIRST_SIDES: 'FIRST_SIDES',
  SECOND_SIDES: 'SECOND_SIDES',
  /** With eight couples, the ones on the right of the tops and of the sides. The book calls them second tops and sides. */
  NEXT_TOPS: 'NEXT_TOPS',
  NEXT_SIDES: 'NEXT_SIDES',
} as const

/** Someone of the other role, as seen from a dancer's spot */
export const Relationships = {
  PARTNER: 'PARTNER',
  /** The nearest one who isn't your partner */
  CORNER: 'CORNER',
  /** In the couple across the set */
  OPPOSITE: 'OPPOSITE',
  /** In the neighbouring couple yours is paired with: first tops with second sides, second tops with first sides */
  CONTRARY: 'CONTRARY',
} as const

export const EndFacing = {
  PARTNER: 'PARTNER',
  CENTER: 'CENTER',
  CORNER: 'CORNER',
  OPPOSITE: 'OPPOSITE',
  CONTRARY: 'CONTRARY',
  NO_CHANGE: 'NO_CHANGE',
  AWAY_FROM_CENTER: 'AWAY_FROM_CENTER'
} as const

export const Positions = {
  FIRST_TOP_LEAD: 'first-top-lead',
  FIRST_TOP_FOLLOW: 'first-top-follow',
  SECOND_TOP_LEAD: 'second-top-lead',
  SECOND_TOP_FOLLOW: 'second-top-follow',
  FIRST_SIDE_LEAD: 'first-side-lead',
  FIRST_SIDE_FOLLOW: 'first-side-follow',
  SECOND_SIDE_LEAD: 'second-side-lead',
  SECOND_SIDE_FOLLOW: 'second-side-follow',
  COUPLE_1_LEAD: 'couple-1-lead',
  COUPLE_1_FOLLOW: 'couple-1-follow',
  COUPLE_2_LEAD: 'couple-2-lead',
  COUPLE_2_FOLLOW: 'couple-2-follow',
  COUPLE_3_LEAD: 'couple-3-lead',
  COUPLE_3_FOLLOW: 'couple-3-follow',
  COUPLE_4_LEAD: 'couple-4-lead',
  COUPLE_4_FOLLOW: 'couple-4-follow',
  COUPLE_5_LEAD: 'couple-5-lead',
  COUPLE_5_FOLLOW: 'couple-5-follow',
  COUPLE_6_LEAD: 'couple-6-lead',
  COUPLE_6_FOLLOW: 'couple-6-follow',
  COUPLE_7_LEAD: 'couple-7-lead',
  COUPLE_7_FOLLOW: 'couple-7-follow',
  COUPLE_8_LEAD: 'couple-8-lead',
  COUPLE_8_FOLLOW: 'couple-8-follow',
  TOP_CENTER: 'top-center',
  TOP_LEFT: 'top-left',
  TOP_RIGHT: 'top-right',
  BOTTOM_CENTER: 'bottom-center',
  BOTTOM_LEFT: 'bottom-left',
  BOTTOM_RIGHT: 'bottom-right',
  OUT_OF_POSITION: 'out-of-position',
  TABLE_TOP_CHAIR: 'table-top-chair',
  TABLE_BOTTOM_CHAIR: 'table-bottom-chair',
  TABLE_LEFT_CHAIR: 'table-left-chair',
  TABLE_RIGHT_CHAIR: 'table-right-chair',
} as const

/** The first few numbered couples, each with the lead first */
const couples = (...numbers: number[]) =>
  numbers.flatMap((n) => [
    Positions[`COUPLE_${n}_LEAD` as keyof typeof Positions],
    Positions[`COUPLE_${n}_FOLLOW` as keyof typeof Positions],
  ])

/** Every place in a formation. In a set of couples each lead comes before their partner, going anticlockwise in a ring. */
export const DancerLayouts: Record<(typeof Formations)[keyof typeof Formations], readonly (typeof Positions)[keyof typeof Positions][]> = {
  [Formations.EIGHT_HAND_SQUARE]: [
    Positions.FIRST_TOP_LEAD,
    Positions.FIRST_TOP_FOLLOW,
    Positions.SECOND_SIDE_LEAD,
    Positions.SECOND_SIDE_FOLLOW,
    Positions.SECOND_TOP_LEAD,
    Positions.SECOND_TOP_FOLLOW,
    Positions.FIRST_SIDE_LEAD,
    Positions.FIRST_SIDE_FOLLOW,
  ],
  [Formations.TWO_FACING_TWO]: [
    Positions.FIRST_TOP_LEAD,
    Positions.FIRST_TOP_FOLLOW,
    Positions.SECOND_SIDE_LEAD,
    Positions.SECOND_SIDE_FOLLOW,
    Positions.SECOND_TOP_LEAD,
    Positions.SECOND_TOP_FOLLOW,
    Positions.FIRST_SIDE_LEAD,
    Positions.FIRST_SIDE_FOLLOW,
  ],
  [Formations.THREE_FACING_THREE]: [
    Positions.TOP_LEFT,
    Positions.TOP_CENTER,
    Positions.TOP_RIGHT,
    Positions.BOTTOM_LEFT,
    Positions.BOTTOM_CENTER,
    Positions.BOTTOM_RIGHT,
  ],
  [Formations.FOUR_FACING_FOUR]: couples(1, 2, 3, 4),
  [Formations.TWO_COUPLE_LINES]: couples(1, 2),
  [Formations.THREE_COUPLE_LINES]: couples(1, 2, 3),
  [Formations.FIVE_COUPLE_LINES]: couples(1, 2, 3, 4, 5),
  [Formations.SIX_COUPLE_LINES]: couples(1, 2, 3, 4, 5, 6),
  [Formations.ALTERNATING_LINES]: couples(1, 2, 3, 4),
  [Formations.THREE_COUPLE_RING]: couples(1, 3, 2),
  [Formations.SIX_COUPLE_RING]: couples(1, 2, 3, 4, 5, 6),
  [Formations.EIGHT_COUPLE_RING]: couples(1, 5, 4, 8, 2, 6, 3, 7),
}

export const Group = {
  TOP: 'TOP',
  BOTTOM: 'BOTTOM',
  FIRST_TOP: '1st TOP',
  SECOND_TOP: '2nd TOP',
  FIRST_SIDE: '1st SIDE',
  SECOND_SIDE: '2nd SIDE',
} as const

export const FormationGroups: Record<string, Record<string, string>> = {
  [Formations.EIGHT_HAND_SQUARE]: {
    [Positions.FIRST_TOP_LEAD]: Group.TOP,
    [Positions.FIRST_TOP_FOLLOW]: Group.TOP,
    [Positions.SECOND_TOP_LEAD]: Group.BOTTOM,
    [Positions.SECOND_TOP_FOLLOW]: Group.BOTTOM,
    [Positions.FIRST_SIDE_LEAD]: Group.FIRST_SIDE,
    [Positions.FIRST_SIDE_FOLLOW]: Group.FIRST_SIDE,
    [Positions.SECOND_SIDE_LEAD]: Group.SECOND_SIDE,
    [Positions.SECOND_SIDE_FOLLOW]: Group.SECOND_SIDE,
  },
  [Formations.TWO_FACING_TWO]: {
    [Positions.FIRST_TOP_LEAD]: Group.TOP,
    [Positions.FIRST_TOP_FOLLOW]: Group.TOP,
    [Positions.SECOND_TOP_LEAD]: Group.BOTTOM,
    [Positions.SECOND_TOP_FOLLOW]: Group.BOTTOM,
    [Positions.FIRST_SIDE_LEAD]: Group.FIRST_SIDE,
    [Positions.FIRST_SIDE_FOLLOW]: Group.FIRST_SIDE,
    [Positions.SECOND_SIDE_LEAD]: Group.SECOND_SIDE,
    [Positions.SECOND_SIDE_FOLLOW]: Group.SECOND_SIDE,
  },
  [Formations.THREE_FACING_THREE]: {
    [Positions.TOP_LEFT]: Group.TOP,
    [Positions.TOP_CENTER]: Group.TOP,
    [Positions.TOP_RIGHT]: Group.TOP,
    [Positions.BOTTOM_LEFT]: Group.BOTTOM,
    [Positions.BOTTOM_CENTER]: Group.BOTTOM,
    [Positions.BOTTOM_RIGHT]: Group.BOTTOM,
  },
}

export const Directions = {
  RIGHT: 'RIGHT',
  LEFT: 'LEFT',
  UP: 'UP',
  DOWN: 'DOWN',
  UP_LEFT: 'UP_LEFT',
  UP_RIGHT: 'UP_RIGHT',
  DOWN_LEFT: 'DOWN_LEFT',
  DOWN_RIGHT: 'DOWN_RIGHT',
} as const

/** Which way a dancer turns, from their own point of view (RIGHT is clockwise from above) */
export const Turns = {
  LEFT: 'LEFT',
  RIGHT: 'RIGHT',
  SHORTEST: 'SHORTEST',
} as const

/** Which way a dancer steps, from their own point of view */
export const StepDirections = {
  FORWARD: 'FORWARD',
  BACK: 'BACK',
  LEFT: 'LEFT',
  RIGHT: 'RIGHT',
} as const

/** What dancers circle around. Another dancer means the point halfway between the two of you. */
export const Pivots = {
  SET_CENTER: 'SET_CENTER',
  PARTNER: 'PARTNER',
  CORNER: 'CORNER',
  OPPOSITE: 'OPPOSITE',
  CONTRARY: 'CONTRARY',
} as const

export const ActionKinds = {
  STEP: 'STEP',
  TURN: 'TURN',
  FACE: 'FACE',
  ORBIT: 'ORBIT',
  WALK_TO: 'WALK_TO',
  SWING_ALONG: 'SWING_ALONG',
  TRAVEL: 'TRAVEL',
  WAIT: 'WAIT',
  TOGETHER: 'TOGETHER',
} as const

/** Names for the anime.js easings we use */
export const Easings = {
  LINEAR: 'linear',
  SMOOTH: 'easeInOutSine',
  SNAPPY: 'easeOutQuint',
} as const

/** Unusual things a move does on purpose, so the dance monitor doesn't warn about them */
export const MoveTraits = {
  /** Dancers turn 360 degrees or more in one direction */
  SPINS: 'SPINS',
  /** Dancers whip around on purpose */
  FAST_TURNS: 'FAST_TURNS',
  /** Dancers finish away from their named position */
  LEAVES_SPOT: 'LEAVES_SPOT',
  /** Not choreography, so nothing to check */
  UNCHECKED: 'UNCHECKED',
  /** Its parts are danced as moves of their own, and checked one by one */
  CHECKED_IN_PARTS: 'CHECKED_IN_PARTS',
} as const

export const WarningKinds = {
  FULL_SPIN: 'FULL_SPIN',
  WRONG_WAY: 'WRONG_WAY',
  OVERLAPPING_TURNS: 'OVERLAPPING_TURNS',
  /** Two moves at the same time want the same dancer in different places */
  OVERLAPPING_PATHS: 'OVERLAPPING_PATHS',
  UNEXPECTED_HEADING: 'UNEXPECTED_HEADING',
  OFF_SPOT: 'OFF_SPOT',
  SHARED_SPOT: 'SHARED_SPOT',
  UNEVEN_BEATS: 'UNEVEN_BEATS',
  WRONG_LENGTH: 'WRONG_LENGTH',
  SNAP: 'SNAP',
} as const

/** How long a beat lasts, in milliseconds */
export const BEATS = 500
export const BEATS_PER_BAR = 2
