import { MoveTraits } from '../enums'
import {
  followsFastInnerCircleLeft,
  followsInnerQuarterCircleLeft,
  followsInnerQuarterCircleRight,
  leadsFastInnerCircleLeft,
  leadsInnerQuarterCircleLeft,
  leadsInnerQuarterCircleRight,
} from './circle'
import { fullChain, halfChain, reverseFullChain, reverseHalfChain } from './chain'
import { declareTraits } from './defineMove'
import {
  aroundTheHouse,
  aroundTheHouseToProgress,
  leadAround,
  quarterHouseLeft,
  quarterHouseRight,
  seeSaw,
} from './house'
import { swingPartner, swingPartnerEndFacingCenter } from './partner'
import { mingle, randomizeDancerOffsets, threadTheNeedleThroughSides, threadTheNeedleThroughTops } from './special'
import {
  followsSidestepOneWayLeft,
  followsSidestepOneWayRight,
  leadsSidestepOneWayLeft,
  leadsSidestepOneWayRight,
} from './steps'

// Moves that go all the way round something, so dancers really do turn 360 degrees or more
declareTraits(
  [
    swingPartner,
    swingPartnerEndFacingCenter,
    followsFastInnerCircleLeft,
    leadsFastInnerCircleLeft,
    fullChain,
    halfChain,
    reverseFullChain,
    reverseHalfChain,
    quarterHouseLeft,
    quarterHouseRight,
    aroundTheHouse,
    aroundTheHouseToProgress,
    seeSaw,
    leadAround,
    threadTheNeedleThroughSides,
    threadTheNeedleThroughTops,
  ],
  MoveTraits.SPINS,
)

// Moves that are one half of a figure and leave dancers in between positions
declareTraits(
  [
    leadsSidestepOneWayLeft,
    leadsSidestepOneWayRight,
    followsSidestepOneWayLeft,
    followsSidestepOneWayRight,
    leadsInnerQuarterCircleLeft,
    leadsInnerQuarterCircleRight,
    followsInnerQuarterCircleLeft,
    followsInnerQuarterCircleRight,
  ],
  MoveTraits.LEAVES_SPOT,
)

declareTraits([mingle, randomizeDancerOffsets], MoveTraits.UNCHECKED)
