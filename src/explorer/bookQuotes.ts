export interface BookQuote {
  /** Word for word, with […] where something is left out */
  text: string
  /** The name of the dance in the book, and of the part of it this is from */
  dance: string
  section: string
  /** Counted from the first page of the PDF, because there are no numbers on the pages */
  page: number
}

export const BOOK = 'Ár Rincí Fóirne: Thirty Popular Céilí Dances (An Coimisiún le Rincí Gaelacha, 2003)'

const quotes = new Map<string, BookQuote[]>()

const quote = (dance: string, section: string, page: number, text: string, ...moves: string[]) => {
  for (const move of moves) quotes.set(move, [...(quotes.get(move) ?? []), { text, dance, section, page }])
}

/** What the book says about a move, if it does */
export const getBookQuotes = (name: string): BookQuote[] => quotes.get(name) ?? []

export const getQuotedMoves = (): string[] => [...quotes.keys()]

const FOUR_HAND_REEL = 'The Four-Hand Reel'
const EIGHT_HAND_REEL = 'Eight-Hand Reel'
const HIGH_CAULED_CAP = 'High-Cauled Cap'
const SIXTEEN_HAND_REEL = 'Sixteen-Hand Reel'
const HUMOURS = 'Humours of Bandon'
const EIGHT_HAND_JIG = 'Eight-Hand Jig'
const HARVEST_TIME_JIG = 'Harvest-Time Jig'
const HASTE = 'Haste to the Wedding'
const ANTRIM_REEL = 'Antrim Reel'
const GLENCAR_REEL = 'Glencar Reel'
const THREE_TUNES = 'The Three Tunes'
const ST_PATRICKS_DAY = 'St. Patrick’s Day'
const COTTAGE = 'Trip to the Cottage'
const HAYMAKERS = 'Haymakers’ Jig'
const FAIRY_REEL = 'The Fairy Reel'
const DUKE_REEL = 'The Duke Reel'
const LANNIGANS_BALL = 'Lannigan’s Ball'
const CROSS_REEL = 'The Cross Reel'
const WAVES = 'The Waves of Tory'
const RAKES = 'The Rakes of Mallow'
const GATES = 'The Gates of Derry'
const SWEETS = 'The Sweets of May'
const BONFIRE = 'Bonfire Dance'

// Steps

quote('Points to Remember', '7', 2,
  'This is followed, in the reel-time sidestep, by what is known as Two Short Threes, and in the jig-time sidestep by the Rising-Step.',
  'twoThreesToTheRight', 'twoThreesToTheLeft')
quote(SWEETS, 'Cross-over and Back', 45,
  'Side Couples exchange places in like manner (2 bars) while Top Couples dance two ‘threes’.',
  'topsTwoThreesToTheRight')
quote(SWEETS, 'Cross-over and Back', 45,
  'While Top Couples are exchanging places Couples 3 and 4 dance two ‘threes’ in place.',
  'sidesTwoThreesToTheRight')
quote(BONFIRE, 'Rings', 47, 'On the last ‘three’ partners turn to face each other.', 'twoThreesToTheRightEndFacingPartner')
quote(BONFIRE, 'Side-step In and Out', 47,
  'From this new position, all dance side-step to their right – that is, the ladies towards the centre and the gents outwards. Without doing ‘threes’, all side-step back to places.',
  'sidestepRight', 'sidestepLeft')
quote('The Walls of Limerick', 'Dance with Opposite', 3,
  'Each gentleman and opposite lady take right hands, both sidestep to gentleman’s left, finishing with two short threes (4 bars); sidestep back, finishing with two short threes (4 bars).',
  'leadsSidestepOneWayLeft', 'leadsSidestepOneWayRight', 'followsSidestepOneWayLeft', 'followsSidestepOneWayRight')
quote(HARVEST_TIME_JIG, 'Sides', 17,
  'Each set of three dancers sidestep to the right (2 bars), end with rising step (2 bars); sidestep back (2 bars), end with rising-step (2 bars).',
  'sidestepOneWayRight', 'sidestepOneWayLeft')
quote(HAYMAKERS, 'Advance and Retire', 33,
  'All dance Rising Step on right foot (2 bars), then on left foot (2 bars)',
  'risingStep')
quote('Rince Fada', 'The Rising Step', 18,
  'The lady of each odd (or leading) couple, and the gent of the next couple below, face each other, as do also the gent of the odd couple and the lady of the next couple below. All dance ‘Rise and Grind‘, first on the right foot and then on the left.',
  'risingStepOnTheDiagonal')
quote(LANNIGANS_BALL, 'Rise and Grind Step', 37,
  'In these positions all dance the ‘Rise and Grind’ on the right foot (2 bars), repeat on left foot (2 bars); continue with one throw right (1 bar) and one throw left (1 bar) and finish with the Rise and Grind on the right foot (2 bars). On the last 1-2-3-4 movement all turn to face partner',
  'riseAndGrindEndFacingPartner', 'riseAndGrindEndFacingCenter')
quote(LANNIGANS_BALL, 'Rise and Grind Step', 37,
  'repeat this Jig Step, but this time commencing with the left foot and finishing facing centre.',
  'riseAndGrindEndFacingCenter')

// With your partner

quote('The Walls of Limerick', 'Advance and Retire', 2,
  'Gentleman takes partner’s left hand in his right, both advance to meet the opposite couple (2 bars), retire to the place (2 bars). Repeat the movement.',
  'advanceAndRetire')
quote(BONFIRE, 'Advance and Retire', 46,
  'All join hands and advance gradually towards centre with promenade Step (4 bars). All retire to places (4 bars).',
  'slowAdvanceAndRetire')
quote(SWEETS, 'Advance and Retire', 45,
  'Top Couples, still holding inside hands, advance to meet in centre, while Side Couples mark time with two ‘threes’ (2 bars). […] Sides advance to centre while Tops retire (2 bars). […] Tops advance while Sides retire (2 bars). […] Tops retire while Sides mark time (2 bars).',
  'topsAndSidesAdvanceAndRetire')
quote(EIGHT_HAND_REEL, 'Advance and Retire', 6,
  'Leading and opposite tops advance and retire twice (see ‘Walls of Limerick’) to 8 bars.',
  'topsAdvanceAndRetire', 'sidesAdvanceAndRetire', 'nextTopsAdvanceAndRetire', 'nextSidesAdvanceAndRetire')
quote(EIGHT_HAND_REEL, 'Advance and Retire', 7, 'Leading and opposite sides then do likewise (16 bars).', 'sidesAdvanceAndRetire')
quote(SIXTEEN_HAND_REEL, 'Advance and Retire', 12,
  'The figure is first danced by leading and opposite tops, then by leading and opposite sides, next by second tops and finally by second sides.',
  'nextTopsAdvanceAndRetire', 'nextSidesAdvanceAndRetire')
quote(ANTRIM_REEL, 'Advance and Return', 22,
  'Couples take inside hands and advance towards each other, with Promenade Step (2 bars); on second ‘three’ release hands and reverse, turning towards each other in doing so. Couples take inside hands and return to places (2 bars), releasing hands on second ‘three’ and facing each other.',
  'advanceAndTurnBack')
quote(BONFIRE, 'Swing and Exchange Partners', 47,
  'Partners now take crossed hands and swing slowly for 4 bars to exchange places.',
  'swingToPartnersPlace')
quote(BONFIRE, 'Swing and Exchange Partners', 47,
  'Partners bow to each other (1 bar); turn to face new partner (1 bar); bow to new partner (1 bar); face in and all take hands, ready to recommence dance.',
  'bowToNewPartner')
quote(ANTRIM_REEL, 'Right and Left Half-turn', 22,
  'Partners take right hands and with Promenade Step exchange places and release hands (2 bars); take left hands and dance back to own places (2 bars).',
  'turnPartnerHalfwayByTheRight', 'turnPartnerHalfwayByTheRightEndFacingCenter',
  'turnPartnerHalfwayByTheLeft', 'turnPartnerHalfwayByTheLeftEndFacingCenter')
quote(ST_PATRICKS_DAY, 'Double Quarter Chain', 28,
  'Gents take partner’s right hand in their right and partners turn once in place (2 bars)',
  'turnPartnerOnceByTheRight', 'fastTurnPartnerOnceByTheRight')
quote(BONFIRE, 'Link Arms', 47,
  'Linking right arms, partners dance two ‘threes’ clockwise, to partner’s place. Release arms. Link left arms and return to face each other as before.',
  'linkRightArmsHalfway', 'linkRightArmsHalfwayEndFacingCenter',
  'linkLeftArmsHalfway', 'linkLeftArmsHalfwayEndFacingCenter')
quote('The Siege of Carrick', 'Down Centre and Turn', 22,
  'All clap hands together twice to one bar of music, and then hook right arms and turn once in place, (4 bars).',
  'linkRightArmsOnce', 'clapTwice')
quote('An Rince Mór', 'Link Arms', 31,
  'Gents link right arm of lady on their left and turn clockwise (2 bars); link left arm in left arm of partner and turn anticlockwise (2 bars)',
  'linkRightArmsWithCornerOnce', 'linkLeftArmsWithPartnerOnce')
quote(DUKE_REEL, 'Link Arms', 36,
  'Partners link right arms and dance full turn clockwise (2 bars). Each gent now links left arm with lady on left of original position and turns anticlockwise (2 bars).',
  'linkRightArmsWithPartnerOnce', 'linkLeftArmsWithCornerOnce')
quote('An Rince Mór', 'Swing with Ladies on Left', 31,
  'Gents take crossed hands of ladies on their left, and couples swing in place, clockwise.',
  'longSwingCorner', 'longSwingPartner')
quote('An Rince Mór', 'Swing with Partners', 31, 'Gents take hands of partners and dance as in B.', 'longSwingPartner')
quote(HIGH_CAULED_CAP, 'Ladies Interlace', 9,
  'chain on to own partner with right hand and turn into place (2 bars).',
  'turnPartnerIntoPlace')

// Sides

quote(HIGH_CAULED_CAP, 'Stamp and Clap', 9,
  'Partners change places to sidestep (2 bars), ending with two short threes (2 bars).',
  'switchWithPartner')
quote(THREE_TUNES, 'Rings', 25,
  'partners dance half sidestep past each other, gents passing behind (count One-Two-Three) (1 bar)',
  'fastSwitchWithPartner')
quote(DUKE_REEL, 'Sides', 35,
  'Gentlemen now do a similar movement with the lady on their left, the lady passing behind when going right, and in front when returning.',
  'switchWithCorner')
quote(ST_PATRICKS_DAY, 'Sides', 27,
  'Gents sidestep to right behind partners while ladies sidestep in front (2 bars); all end with Rising Step (2 bars); sidestep back to places, gents now passing in front (2 bars), and finish as before (2 bars).',
  'sides')
quote(ST_PATRICKS_DAY, 'Extended Sides', 28,
  'Gents sidestep to right, behind partners, ladies side-stepping to left in front (2 bars), and finish with Rising Step (2 bars); all again sidestep in the same direction, finishing, as before, with Rising Step (4 bars).',
  'extendedSides')
quote(EIGHT_HAND_REEL, 'Extended Sides', 5,
  'Gentlemen sidestep to the right behind partners, ladies sidestep to the left, in front (2 bars); finish with two short threes (2 bars); all again sidestep on in the same direction as before, and end with two short threes (4 bars).',
  'extendedSidesInReelTime')
quote(EIGHT_HAND_REEL, 'Extended Sides', 6,
  'Each gentleman takes right hand of lady next to him on his right, both make full turn (2 bars); all now chain back as they have come, to meet partners, with right hand, in starting position (4 bars)',
  'extendedSidesInReelTime', 'chainBackToPartner')
quote(FOUR_HAND_REEL, 'Four Sevens', 4,
  'the gentleman sidesteps to the right behind partner, the lady sidestepping to the left in front (2 bars); gentleman sidestep back to place in front of partner, lady sidestepping back to place behind (2 bars); the movement is repeated (4 bars). Note that the two short threes are not performed at the end of each sidestep in this movement.',
  'fourSevens')
quote('Morris Reel', 'Sides', 7,
  'Leading and opposite tops sidestep to the right to the positions occupied by their contrary couples, while leading and opposite sides sidestep to the left to position of their contrary couples […] In sidestepping to the right, always keep behind; in sidestepping to the left, always keep in front.',
  'couplesChangePlacesTopsRight')
quote('Morris Reel', 'Sides', 8,
  'Tops now sidestep to the left in front while sides sidestep to the right behind (2 bars), ending with two short threes (2 bars)',
  'couplesChangePlacesTopsLeft')
quote('Siege of Ennis', 'Sides', 16,
  'The couple on the left of each line of four sidestep to the right behind, ending with rise and grind, while couple on right of each line of four sidestep to left, in front (4 bars); all sidestep back to place, ending with Rise and Grind (4 bars).',
  'couplesSidestepAcross')

// Changing places

quote('The Walls of Limerick', 'Half Right and Left', 2,
  'Ladies exchange places by side-stepping across the left, passing each other face to face, and finishing with two short threes (4 bars)',
  'followsCrossOver')
quote('The Walls of Limerick', 'Half Right and Left', 2,
  'gentlemen now exchange places, but side-step to the right (4 bars).',
  'leadsCrossOver')
quote(SWEETS, 'Cross-over and Back', 45,
  'Couples 1 and 2, partners holding inside hands, exchange places with Promenade Step, passing across, gents left shoulder to left shoulder (2 bars).',
  'topCouplesCrossOver', 'sideCouplesCrossOver')
quote(SWEETS, 'Cross-over and Back', 45, 'Side Couples exchange places in like manner (2 bars)', 'sideCouplesCrossOver')
quote(ST_PATRICKS_DAY, 'Half Right and Left', 28,
  'gent of 1st Tops changes place with gent of couple on his left, passing right shoulder to right shoulder, while gents of 2nd Tops and 2nd Sides change places in like manner',
  'leadsChangeWithNextCouple')
quote(ST_PATRICKS_DAY, 'Half Right and Left', 28,
  'ladies of 1st Tops and 2nd Tops change places with ladies of 1st Sides and 2nd Sides respectively, passing left shoulder to left (2 bars).',
  'followsChangeWithNextCouple')
quote(HUMOURS, 'Half-Right and Left', 13,
  'Partners take both hands, turn once in place (4 bars); release hands, gentlemen and ladies cross to opposite position, gentlemen crossing on the outside, ladies passing between opposite gentleman and lady (2 bars) […] Partners take both hands and turn into place (2 bars).',
  'halfRightAndLeft')
quote(ANTRIM_REEL, 'Sidestep and Heyes', 22,
  'The two ladies of each set change places with Promenade Step, passing left shoulder to left shoulder, while the gents dance two short ‘threes’ (2 bars). The ladies now dance two short ‘threes’ while the gents change places with Promenade Step, passing right shoulder to right shoulder (2 bars).',
  'heyes')
quote(ANTRIM_REEL, 'Dance Down Centre', 23,
  'Odd (or leading) couples dance sidestep to places of even couples in set, while even couples dance outside them in opposite direction (2 bars). […] From these positions all side-step back to places (even couple passing between odd couple of set)',
  'sidestepDownTheCentre')
quote(ANTRIM_REEL, 'Sidestep with Opposite', 23,
  'gent of odd couples takes hands of lady of even couples and they dance across between the other two of set as they sidestep past them, this second couple taking hands to return to places with sidestep and two ‘threes’.',
  'sidestepWithOpposite')
quote('The Siege of Carrick', 'Down Centre and Turn', 22,
  'Top and bottom couples of each set advance to each others’ places, without taking hands- top couple passing between the other two dancers (2 bars); all retire without turning, but this time bottom couple pass between other two (2 bars).',
  'firstTopsPassThroughAndBack')
quote('The Siege of Carrick', 'Up Centre and Swing', 22,
  'Couples again advance, but this time bottom couple pass through (2 bars); on retiring as before, top couple pass between the other two dancers (2 bars).',
  'secondTopsPassThroughAndBack')
quote(FOUR_HAND_REEL, 'The Square', 3,
  'Gentlemen sidestep a square in anti-clockwise direction, while ladies sidestep a square in clockwise direction, all finishing with two short-threes after each side-step (16 bars). […] Thus, each gentleman passes each lady twice in the course of the square – the lady passing in front on each occasion.',
  'square')
quote(FOUR_HAND_REEL, 'Down the Centre', 4,
  'turn to face each other, take right hands and sidestep through the centre to the place occupied by opposite couple, while the latter sidestep separately up the outside to place occupied by leading couple (2 bars). Leading couple half-turn in place, release hands (2 bars), while opposite couple take right hands and half-turn.',
  'downTheCentre')

// The body of the figure dances

quote(EIGHT_HAND_REEL, 'Skip Across', 6,
  'A and C now exchange places to the sidestep (2 bars), ending with two short threes (2 bars); E and G follow suit (4 bars), facing each other, right arm to right, when crossing. Turn lady with right hand and pass on to lady on left of original position (4 bars); give left hand and turn in place (4 bars).',
  'skipAcross')
quote(EIGHT_HAND_REEL, 'Skip Across', 6,
  'A and C now exchange places to the sidestep (2 bars), ending with two short threes (2 bars)',
  'topLeadsCrossOver')
quote(EIGHT_HAND_REEL, 'Skip Across', 6,
  'E and G follow suit (4 bars), facing each other, right arm to right, when crossing.',
  'sideLeadsCrossOver')
quote(EIGHT_HAND_REEL, 'Skip Across', 6,
  'Turn lady with right hand and pass on to lady on left of original position (4 bars)',
  'leadsPassOnToTheRight', 'leadsPassOnToTheLeft')
quote(EIGHT_HAND_JIG, 'Skip Across', 15,
  'The four gentlemen cross to opposite ladies, tops a fraction before sides, all passing right arm to right (2 bars); turn ladies with left hand (2 bars); pass to lady on right of original position (2 bars); turn with right hand (2 bars); gentlemen cross to opposite ladies as before (2 bars); turn with left hand (2 bars); pass to own partner (2 bars); turn with right hand once in place (2 bars).',
  'skipAcrossTogether')
quote(EIGHT_HAND_REEL, 'Back to Back', 6,
  'Gentleman, holding partner’s right hand, sidesteps towards the left of contrary lady, while partner dances towards the left of contrary gentleman (2 bars); gentleman then takes left hand of contrary lady while partner takes left hand of contrary gentleman, the four dancers thus forming a circle, gentlemen being back to back, ladies facing each other. All dance two short threes (2 bars); gentleman release partner’s right hand, turns around contrary lady (2 bars) and returns to own partner, passing other gentleman right arm to right (2 bars).',
  'backToBack')
quote(EIGHT_HAND_JIG, 'Set All-Round', 15,
  'Partners take right hands and turn half-round; gentlemen, retaining partner’s hand, take left hand of lady on left so that gentlemen are now all facing outwards, ladies facing inwards […] all dance rising-step (2 bars); release right hands, gentlemen turn around lady on left (2 bars); return to own partner with right hand and turn once in place (2 bars).',
  'setAllRound')
quote(EIGHT_HAND_JIG, 'Swing into Line', 15,
  'Leading tops half-turn in place to face outward from the circle; at the same time the other couples swing into line behind leading tops (2 bars) […] Partners of leading couple turn outward from each other, gentleman to left, lady to right, and lead around to place vacated by opposite tops […] partners of leading couple turn in towards each other and, taking hands, lead up to place, being followed in like manner by remaining couples (2 bars)',
  'swingIntoLine')
quote(HIGH_CAULED_CAP, 'Ladies Interlace', 9,
  'Each lady dances in front of own partner towards gentleman on left (2 bars), passes behind and around in front of him (2 bars), dances back towards own partner (2 bars), and behind him to original position (2 bars). Gentlemen meanwhile remain in position.',
  'followsInterlace')
quote(HIGH_CAULED_CAP, 'Gents Interlace', 9,
  'Each gentleman now dances in front of own partner towards lady on right (2 bars), passes behind and around in front of her (2 bars), dances back towards own partner (2 bars) and behind her to original position (2 bars).',
  'leadsInterlace')
quote(CROSS_REEL, 'Gentlemen Interlace', 39,
  'Gentlemen dance to the right in front of partners (2 bars). Promenade round behind the ladies on their right (2 bars)',
  'leadsInterlaceAndOn')
quote(HIGH_CAULED_CAP, 'Stamp and Clap', 9,
  'All stamp right foot twice to one bar, and clap hands three times to second bar (2 bars). Repeat (2 bars). Partners change places to sidestep (2 bars), ending with two short threes (2 bars). Mark time with foot and beat palms as before (4 bars). Sidestep back to place (2 bars) ending with two short threes (2 bars).',
  'stampClapAndChangePlaces')

// Circles and hands across

quote('An Rince Mór', 'Ring to Left and Right', 31,
  'All the dancers in ring hold hands, and dance sidestep to left, finishing with two short ‘threes’, and return to right, finishing as before.',
  'quarterCircleLeft', 'quarterCircleRight')
quote(THREE_TUNES, 'Rings', 25,
  'The four ladies advance to centre, take hands, and with Promenade Step, dance round clockwise to places (4 bars)',
  'followsFastInnerCircleLeft', 'leadsFastInnerCircleLeft')
quote(THREE_TUNES, 'Rings', 25,
  'Repeat this movement, the gents dancing round in centre this time instead of the ladies.',
  'leadsFastInnerCircleLeft')
quote(BONFIRE, 'The Rose', 47,
  'The ladies advance slowly towards the centre with Promenade Step for 4 bars, taking hands in a ring on the fourth ‘three’.',
  'followsAdvanceToInnerCircle', 'leadsAdvanceToInnerCircle')
quote(BONFIRE, 'The Rose', 47,
  'They now sidestep anticlockwise, and on the two ‘threes’ they turn right to face outwards, rejoining hands in ‘back to back’ circle (4 bars).',
  'followsInnerQuarterCircleRight', 'followsTwoThreesToTheRightWhileTurningAround', 'leadsInnerQuarterCircleLeft', 'leadsTwoThreesToTheLeftWhileTurningAround')
quote(BONFIRE, 'The Rose', 47,
  'the gents perform the Rose, but in the ring they side-step clockwise first.',
  'leadsAdvanceToInnerCircle', 'leadsInnerQuarterCircleLeft', 'leadsTwoThreesToTheLeftWhileTurningAround')
quote('Morris Reel', 'Right Hands Across', 8,
  'Ladies give right hands across in the centre, dance round clockwise (4 bars); reverse, giving left hands across, and dance back to place (4 bars).',
  'followsHandsAcross', 'leadsHandsAcross')
quote('Morris Reel', 'Right Hands Across', 8,
  'Retain hands, give right hand to partners’ right, lead around (6 bars), and turn once into place (2 bars).',
  'followsWheelWithPartner', 'leadsWheelWithPartner')
quote('Morris Reel', 'Right Hands Across', 8, 'Gentlemen now do likewise (16 bars).', 'leadsHandsAcross', 'leadsWheelWithPartner')
quote(HIGH_CAULED_CAP, 'Ladies Interlace', 9,
  'Ladies give right hand across in the centre, dance around to the left (4 bars)',
  'followsRightHandAcross')
quote(CROSS_REEL, 'Gentlemen Interlace', 39,
  'give right hands across in the centre and dance full round clockwise (4 bars)',
  'leadsRightHandAcross')
quote(HIGH_CAULED_CAP, 'Gents Interlace', 9,
  'Gentlemen give right hand across in centre, dance around to left (4 bars), drop hands, give left hand to lady on right of gentleman’s original position',
  'leadsRightHandAcrossAndOn')
quote(CROSS_REEL, 'Circle round and hands across', 40,
  'Top Couples now give right hands in the centre and dance full round, clockwise (4 bars).',
  'topsRightHandAcross', 'sidesRightHandAcross')
quote(CROSS_REEL, 'Circle round and hands across', 40,
  'The two Top Couples advance, taking inside hands, and circle clockwise, back to back, round each other to place (4 bars).',
  'topsCircleBackToBack', 'sidesCircleBackToBack')
quote(CROSS_REEL, 'Circle round and hands across', 40, 'The Side Couples now repeated this figure.',
  'sidesRightHandAcross', 'sidesCircleBackToBack')
quote(FOUR_HAND_REEL, 'Hands Across', 4,
  'All four dancers give right hands across in the centre, shoulder high, dance around clockwise (4 bars); release hands, reverse, give left hands across and dance back to place (4 bars).',
  'topsHandsAcross')
quote(ANTRIM_REEL, 'Left and Right Wheels', 23,
  'dancers give left hands across in centre first and dance anticlockwise, returning clockwise with right hands in centre.',
  'topsLeftHandsAcross')

// Chains

quote(CROSS_REEL, 'Full Chain', 39,
  'Partners face each other and chain round in a circle, ladies going clockwise and gentlemen going anti-clockwise, giving right and left hands alternately until they meet in original places.',
  'fullChain', 'fullChainInBeats(30)')
quote(EIGHT_HAND_REEL, 'Return Chain', 6,
  'all chain around giving right and left hand alternately until meeting own partner again with right hand at opposite side of the circle (8 bars)',
  'halfChain', 'returnChain')
quote(EIGHT_HAND_REEL, 'Return Chain', 6,
  'turn right around partner and chain back to original position, meeting partner with right hand and turning in place (8 bars).',
  'returnChain')
quote(SIXTEEN_HAND_REEL, 'Half-Chain', 12,
  'All take partner’s right hand, half right turn; gentlemen give left hand to lady on right, ladies give left hand to gentleman on left; all advance to meet oncoming dancer with right hand, continue on giving left and right hand alternately until meeting own partner with right hand in position opposite starting position (12 bars)',
  'slowHalfChain')
quote(HIGH_CAULED_CAP, 'Double Quarter Chain', 9,
  'Gentleman takes partner’s right hand in right and both turn once in place (2 bars); gentleman chains with left hand to lady on left (2 bars), both turn in place (2 bars); chains back to own partner with right hand (2 bars), turning her in place. Continue the chain with left hand to lady on right (2 bars), both turn once in place (2 bars), chain back to own partner with right hand (2 bars), both turn once in place (2 bars).',
  'doubleQuarterChain')
quote(FOUR_HAND_REEL, 'Ladies’ Chain', 5,
  'Ladies advance, give right hands in centre, continue to opposite gentleman giving left hand (2 bars), both turn in place (2 bars), and ladies return to own partner (2 bars), both making full turn in place (2 bars).',
  'topsLadiesChain', 'sidesLadiesChain')
quote(FOUR_HAND_REEL, 'Right and Left Chain', 4,
  'Gentleman gives right hand to opposite lady, both move forward in semi-circle, gentlemen clockwise, ladies anti-clockwise, continue to meet partner with left hand, opposite lady again with right hand and on to own partner with left hand to finish in position, thus completing the circular chain (8 bars).',
  'topsRightAndLeftChain', 'sidesRightAndLeftChain')
quote(DUKE_REEL, 'Right and Left Chain', 36,
  'Gentleman gives right hand to opposite lady, both move forward in semi-circle, gentlemen clockwise, ladies anti-clockwise, continue to meet partner with left hand, then opposite lady again with right hand and on to own partner with left hand to finish in position, thus completing the circular chain (8 bars). Both couples then dance complete circle around each other (8 bars).',
  'firstAndSecondCoupleChain', 'secondAndThirdCoupleChain', 'thirdAndFirstCoupleChain')

// Around the house

quote(FOUR_HAND_REEL, 'Lead Around', 3,
  'Dancers half-right turn and lead around a complete circle (8 bars); release hands, about turn inwards, gentleman takes partner’s right hand in his left and both lead back to place (8 bars).',
  'leadAroundAndReturn')
quote(LANNIGANS_BALL, 'Lead Round', 38,
  'All now promenade round anticlockwise for 8 bars, finishing in opening position.',
  'leadAround')
quote(COTTAGE, 'Cross-over and Lead Around', 30,
  'All couples lead around anticlockwise to opposite places with Promenade Step (4 bars)',
  'leadHalfwayAround')
quote(ST_PATRICKS_DAY, 'The Finish', 29,
  'All lead around as at the beginning of the dance, but on returning, coules swing to places during the last four bars.',
  'leadAroundAndSwingHome')
quote(THREE_TUNES, 'See-Saw', 26,
  'Dancers take partners’ hands (uncrossed) and swing around in couples anticlockwise (8 bars).',
  'aroundTheHouse')
quote(THREE_TUNES, 'See-Saw', 26, 'Return clock-wise, swinging in reverse direction (8 bars)', 'seeSaw')
quote(EIGHT_HAND_REEL, 'The Finish', 7,
  'Each couple take hands and swing around to the right to finish off (8 bars).',
  'aroundTheHouseEndFacingCenter')
quote('The Walls of Limerick', 'Dance Around', 3,
  'Gentleman takes own partner’s hands, both dance a complete circle around opposite couple (8 bars), finishing up to face in the opposite direction.',
  'aroundTheHouseToProgress')
quote(EIGHT_HAND_REEL, 'Advance and Retire', 6,
  'Both couples then dance complete circle around each other (8 bars).',
  'topsDanceAround', 'sidesDanceAround', 'nextTopsDanceAround', 'nextSidesDanceAround')
quote(EIGHT_HAND_REEL, 'Back to Back', 6,
  'Partners take hands and dance around couple opposite to contrary couple, i.e., couples (1) and (3) in the diagram dance around each other, as do couples (2) and (4), to 8 bars.',
  'topsDanceAroundCoupleOnLeft')
quote(COTTAGE, 'Body', 30,
  'Each ring breaks into couples who swing round each other anticlockwise and back to places.',
  'topsDanceAroundCoupleOnRight')
quote(ANTRIM_REEL, 'Swing Out to Next Couple', 23,
  'Partners face each other and, taking both hands, crossed, odd couples swing to right to places of even couples and vice versa. Each couple is now back-to-back with couple with whom they have been dancing, and prepare to dance with next couple.',
  'swingOutToNextCouple')
quote('The Siege of Carrick', 'Up Centre and Swing', 22,
  'All clap again twice to one bar of music, then hook right arms again, but this time they swing out, and so change places (4 bars).',
  'fastSwingOutToNextCouple')

// Figures for two couples

quote(CROSS_REEL, 'Figure of Eight and Ring', 39,
  'The gentlemen of the Top Couples dance in between Side Couples in their left, with Promenade Step; they circle clockwise round the gentlemen, dance in between couples again and circle anti-clockwise round the ladies to original places (8 bars).',
  'topLeadsFigureOfEight', 'sideLeadsFigureOfEight')
quote(SIXTEEN_HAND_REEL, 'Right Hand to Opposite Lady', 12,
  'Gentlemen of leading and opposite tops advance to lady opposite (2 bars); give right hand and turn once in place (2 bars); return to own partner (2 bars) give left hand and turn once in place (2 bars); both gentlemen advance to the centre, take right hand and turn once (3 bars); advance to opposite lady, give left hand and turn once in place (3 bars); return to own partner (2 bars).',
  'topsRightHandToOpposite', 'sidesRightHandToOpposite', 'nextTopsRightHandToOpposite', 'nextSidesRightHandToOpposite')
quote(HIGH_CAULED_CAP, 'First Figure', 9,
  'Leading tops take right hands and sidestep towards opposite couple, ending with two short threes (4 bars); sidestep back, ending with two short threes (4 bars). Both turn once in place (2 bars), gentleman dances aroudn lady on left and back, while lady dances around gentleman on right and back (4 bars); both take hands and turn into place (2 bars).',
  'firstTopsSidestepInAndCircle', 'secondTopsSidestepInAndCircle', 'firstSidesSidestepInAndCircle', 'secondSidesSidestepInAndCircle')
quote(HIGH_CAULED_CAP, 'Circle and Cross', 10,
  'Leading tops advance to opposite couple, pass through, lady passing around opposite gentleman, gentleman passing around opposite lady (4 bars); all four give right hands across and dance around clockwise (2 bars) and […] release hands, leading tops take right hands and turn clockwise as they dance back to place (2 bars); gentlemen advance, passing left arm to left arm, to opposite ladies (2 bars). Gentlemen now take left hand to opposite lady and dance around her (2 bars), release hands and dance back to place passing right arm to right arm, take own partners right hand and turn in place (4 bars). Both couples now take crossed hands and dance a circle to the right around each other and back to place (8 bars).',
  'firstTopsCircleAndCross', 'secondTopsCircleAndCross', 'firstSidesCircleAndCross', 'secondSidesCircleAndCross')
quote(FOUR_HAND_REEL, 'Figure of Eight and Rings of Three', 4,
  'Leading gentleman retires to place and stands idle while his partner performs ‘The Figure Eight’ by passing between opposite couple and going first round the lady and then round opposite gentleman. The two ladies now advance to leading gentleman and take hands in a ‘Ring of Three’ (6 bars). […] Leading couple arch arms and allow the opposite lady to pass under to leading lady’s original position and then advance and form a ‘Ring of Three’ with opposite gentleman (2 bars).',
  'firstTopsRingsOfThree', 'secondTopsRingsOfThree')
quote(HUMOURS, 'Advance Through Centre', 13,
  'Both advance towards opposite couple (2 bars); pass between and beyond them; release hands, reverse, return to opposite couple, lady’s right hand in gentleman’s left (2 bars). Release hands. Lady takes opposite gentleman’s left hand in her left; leading gentleman takes opposite lady’s right hand in his right; all turn once in place (2 bars); leading gentleman takes partner’s right hand in his left and they lead back to place (2 bars).',
  'firstTopsAdvanceThroughCentre', 'secondTopsAdvanceThroughCentre')
quote(HUMOURS, 'Centre Meet', 14,
  'Leading gentleman and opposite lady advance to meet, take right hands, dance sidestep to gentleman’s right and end with ‘rising-step’ (4 bars). Lady takes own partner’s hand in her right, gentleman takes own partner’s left hand in his left and all turn in place, same gentleman and lady meeting again in centre (4 bars).',
  'firstTopLeadCentreMeet', 'secondTopLeadCentreMeet')
quote(COTTAGE, 'Body', 30,
  'Each Top gent holds left hand of partner and right hand of lady on his left at shoulder height. Trios advance towards each other twice (diagonally across set) with Promenade Step, retiring each time. […] Each trio now hold hands in ring and sidestep to left finishing with two short ‘threes’ (4 bars); on second ‘three’ they take other gent into ring between the two ladies and each four now sidestep to right, finishing as before (4 bars).',
  'topLeadsTriosInAndRings', 'sideLeadsTriosInAndRings')
quote(COTTAGE, 'Second Figure', 31,
  'Ladies pass with Promenade Step between Side couple on their left, dance around gent, and cross over to pass between opposite Sides, and so back to places. At the same time gents pass between couple on right, around lady, and cross over to pass between opposite Sides, and so back to places. (Ladies pass in advance of gents in each movement) (8 bars).',
  'topsThroughSides', 'sidesThroughTops')
quote(COTTAGE, 'First Figure', 30,
  'Lady of 2nd Tops advances to meet 1st Tops, and taking left hand of gent in her right, passes under arched arms of 1st Tops, the gent turning under in place; lady of 1st Tops now passes under arch on partner’s left, gent turning again; lady of 2nd Tops passes under arch as before. […] The three now take gent of 2nd Tops into ring between the ladies, and all sidestep to right, finishing with two short ‘threes’ (4 bars).',
  'firstTopsArchesAndRing', 'secondTopsArchesAndRing', 'firstSidesArchesAndRing', 'secondSidesArchesAndRing')
quote(SIXTEEN_HAND_REEL, 'Arch Arms', 12,
  'Leading and opposite tops dance complete turn into the centre (2 bars); leading tops release left hands, raise right hands to form an arch, allowing opposite lady to pass through (2 bars); half turn, and allow opposite gentleman to pass through the arch (2 bars); partners take hands and dance complete turn to position opposite that at start (2 bars).',
  'topsArchArms', 'sidesArchArms', 'nextTopsArchArms', 'nextSidesArchArms')

// Stamping, clapping and arches

quote(THREE_TUNES, 'Stamp and Clap', 25,
  'All dancers stamp first the right foot, then the left, and then the right again, to one bar of music, and clap hands together three times on second bar (2 bars); sidestep past each other, the gent passing behind, and back to places, the gent now passing in front (4 bars); clap alternate hands five times quickly on legs above knees, commencing with right hand on right knee (1 bar); clap hands together three times (1 bar).',
  'stampAndClap')
quote(SWEETS, 'Ringing the Bells', 45,
  'All dancers bend and beat left hand on left knee and right hand on right knee 4 times (1 bar); then clap hands in front of forehead twice (1 bar).',
  'ringTheBell')
quote(THREE_TUNES, 'Roly-Poly', 26,
  'All dancers hold closed hands at chest level and roll them round each other in forward direction (1 bar), and then roll them in the opposite direction (1 bar); pivot once to right on right heel (1 bar); clap hands together once (1 bar)',
  'rolyPoly')
quote(THREE_TUNES, 'Roly-Poly', 26,
  'All dancers hold closed hands at chest level and roll them round each other in forward direction (1 bar), and then roll them in the opposite direction (1 bar)',
  'rollIn', 'rollOut')
quote(THREE_TUNES, 'Roly-Poly', 26, 'pivot once to right on right heel (1 bar)', 'fullTurnInPlace')
quote(THREE_TUNES, 'Roly-Poly', 26,
  'gents shake right fist forward in air once (in threatening manner), hand about shoulder level, at the same time placing right foot forward on ground, bringing it back as hand is returned to side (1 bar)',
  'leadsAdvanceWithStomps', 'followsAdvanceWithStomps')
quote(THREE_TUNES, 'Sides under Arms', 26,
  'Partners take inside hands, Top Couples holding up hands to form an arch, and with Promenade Step, Tops and Sides change places, 1st Sides passing under arch of 1st Tops, while 2nd Sides pass under that of 2nd Tops; release hands and face about (4 bars). All take inside hands again and dance back to places, this time Sides making arch and Tops passing underneath (4 bars).',
  'archesTopsLeft', 'archesTopsRight')
quote(THREE_TUNES, 'Thread the Needle', 27,
  'All take hands in ring, except gent of 1st Tops and lady of 1st Sides passes under raised hands of couple on her right and takes all the other dancers of line after her, and so back to places.',
  'threadTheNeedleThroughTops', 'threadTheNeedleThroughSides')
quote(THREE_TUNES, 'Thread the Needle', 27,
  'Repeat this movement, gent of 1st Tops now passing under arch of couple on his left, others following.',
  'threadTheNeedleThroughSides')

// Long lines

quote('Rince Fada', 'Right Wheel', 18,
  'Each set of four join their right hands in the centre, the ladies’ hands above the gents’, and dance clockwise with Promenade Step, to places.',
  'rightWheel', 'leftWheel')
quote('Rince Fada', 'Left Wheel', 18, 'As at B, but all join left hands in centre and dance anticlockwise.', 'leftWheel')
quote(WAVES, 'Right and Left Hands Across', 40,
  'Each set of four dancers give right hand across in the centre, shoulder high, and dance around clockwise. On the last ‘three’ they release hands and turn in (4 bars). They now give left hands across and wheel around anti-clockwise, to finish in lines again (4 bars).',
  'rightAndLeftWheels', 'leftAndRightWheels')
quote(WAVES, 'Left and Right Hands Across', 41,
  'The same as B above, but all commence by giving left hands across, and go round anti- clockwise.',
  'leftAndRightWheels')
quote('Rince Fada', 'Advance Down Centre', 19,
  'Odd couples then advance down the centre between the even couples, with Promenade Step (2 bars); release hands and reverse (2 bars); take inside hands and advance back to places (2 bars). Odd couples now ‘cast off‘, i.e., gent passes round, and takes place below the even gent of his set, while lady passes out and round the corresponding lady, and takes place below her (2 bars).',
  'leadDownAndCastOff')
quote(HASTE, 'Up the Centre', 20,
  'The even (or leading) couples take hands and dance sidestep up between the odd couples of their set, i.e., to the gents’ left, finishing with two short ‘threes’ (4 bars)',
  'upTheCentreAndRings')
quote(HASTE, 'First Ring', 21,
  'The rings of three now dance a sidestep to their right (2 bars). While the even couples dance two ‘threes’ they raise their joined hands to form an arch and allow the lady of the odd couple to pass under the arch to her original position, and prepare to take her partner into ring (2 bars).',
  'upTheCentreAndRings')
quote('Rince Fada', 'Dance Around', 19,
  'partners take crossed hands and couples swing around each other anti-clockwise and back to these new positions.',
  'swingAroundNextCouple')
quote(GATES, 'Swing Around', 44,
  'Each pair of couples who danced the preceding movement together now swing round each other and finish in exchanged places, ready for a repetition of the dance.',
  'swingToNextCouplesPlace')
quote(GLENCAR_REEL, 'Ring', 24,
  'All dancers take hands to form a ring and dance side-step to left, finishing with two short ‘threes’ (4 bars); sidestep back to places, falling back to line on the two ‘threes’ (4 bars).',
  'ringFromLines')
quote(GLENCAR_REEL, 'Sidestep Through', 24,
  'All dancers turn left and sidestep right to partners’ places (partners passing face to face), and finish with two short ‘threes’ (4 bars). All sidestep back to places, finishing as before and turning into original positions (4 bars).',
  'sidestepPastPartner')
quote(GLENCAR_REEL, 'Figure of Eight', 24,
  'The 2nd lady commences by dancing around the 3rd lady, passing right arm to right arm. The 3rd lady, who has danced forward, passes around the 1st lady, left arm to left arm; the 1st lady, advancing, passes around the 2nd lady, right arm to right. The dancers continue until each, by these interlacing movements, has completed the Figure of Eight.',
  'lineFiguresOfEight')
quote(GLENCAR_REEL, 'Double Figure of Eight', 24,
  'Couples, with hands already joined, dance the Figure of Eight by interlacing as in gents’ Figure of Eight at D.',
  'couplesFigureOfEight')
quote(GLENCAR_REEL, 'The Waves', 24,
  'The 1st couple face the other two couples, holding inside hands raised, and 2nd couple (also holding hands) pass underneath. The 1st couple in turn bend and pass under the arms of the 3rd couple, now at top. The movement is continued until all return to places.',
  'wavesOfThreeCouples')
quote(WAVES, 'The Waves', 41,
  'Couple 1 release hands, turn in to each other and then face down the hall, take inside hands and raise them to form an arch and promenade towards couple 2 who pass under the arch made by Couple 1 to the top of the set and turn about. Couple 1 now exchange places with Couple 3 in the same manner except that Couple 3 make the arch and Couple 1 pass under. Couple 1 continue in the same manner down to the bottom of the set, making arches and passing under alternately.',
  'wavesOfTory')
quote(GLENCAR_REEL, 'Full Chain', 25,
  'Ring is again formed. Gents turn to move, with Promenade Step, anticlockwise, while ladies turn to meet them and move round clockwise. The 1st gent gives right hand to partner and chains on to meet next lady, taking her left hand in his left.',
  'chainFromLines')
quote('The Bridge of Athlone', 'Rising Step, Advance and Retire', 19,
  'advance and pass through, by partners right, to opposite side, and turn right to face back (4 bars).',
  'passThroughPartner')
quote('The Bridge of Athlone', 'Down the Centre', 19,
  'take right hands and dance Sidestep down the centre between the two lines, finishing with two short ‘threes‘ (4 bars); sidestep back to places, finishing as before (4 bars).',
  'firstCoupleDownTheCentre')
quote('The Bridge of Athlone', 'Cast Off', 20,
  'Leading couple (or couples) now cast off, followed by all the dancers in the line, the ladies promenading outside their line, and dancing down towards the opposite end of the line, the gents dancing in a similar manner on their side.',
  'castOffUnderOneArch')
quote('The Bridge of Athlone', 'The Bridge', 20,
  'The leading couple (or couples) now release hands and dance to the top of the set, the lady passing under the ‘bridge‘, the gent passing outside. When they reach the top they dance back again, the gent this time passing under the ‘bridge‘, while the lady passes outside it.',
  'underTheBridge')
quote(HAYMAKERS, 'Turn in Centre', 33,
  'Gent Number One and lady of last couple advance with Promenade Step to meet in centre, and taking right hands, turn once and dance back to places (4 bars).',
  'firstLeadTurnsLastFollowByTheRight', 'firstLeadTurnsLastFollowByTheLeft')
quote(HAYMAKERS, 'Turn in Centre', 33,
  'Gent of last couple and lady of first couple now advance to centre and do the same movement (4 bars)',
  'lastLeadTurnsFirstFollowByTheRight', 'lastLeadTurnsFirstFollowByTheLeft')
quote(HAYMAKERS, 'Turn in Centre', 33,
  'This movement is now repeated by each of these same couples, but this time they take left hands when turning (8 bars).',
  'firstLeadTurnsLastFollowByTheLeft', 'lastLeadTurnsFirstFollowByTheLeft')
quote(HAYMAKERS, 'Swing in Centre', 33,
  'Gent of first couple and lady of last couple now advance again to centre, but this time they take both hands, crossed, and swing around (6 bars), before retiring to place (2 bars).',
  'firstLeadSwingsLastFollow', 'lastLeadSwingsFirstFollow')
quote(HAYMAKERS, 'Swing in Centre', 33, 'Gent of last couple and lady of first couple repeat this movement (8 bars).',
  'lastLeadSwingsFirstFollow')
quote(HAYMAKERS, 'Link Arms', 33,
  'The lady and gent of the first couple advance to meet, link right arms and turn once (2 bars); then they smoothly dance on to second couple, the gent linking left arms with the second lady, and the lady linking with the second gent; again pass back to partner (2 bars).',
  'linkArmsDownTheLine')
quote(WAVES, 'Lead off to the Right and up the Centre', 41,
  'All couples turn to gents’ left and take inside hands. Couple 1 lead off to the right and down to the bottom of the set followed by the other couples. Couple 1 turn right again and lead up the centre to place, the other couples following.',
  'leadOffAndUpTheCentre')
quote(WAVES, 'Cast Off', 41,
  'Cast off (lady to the right and gent to the left), and march down the set followed by the other dancers who have marched to Couple 1’s position and cast off in the same manner. When they reach the bottom, Couples 1 and 2 take both hands uncrossed and raise them to form an arch. Couple 3 take inside hands and pass under the arch and up to the top of the set, followed by the other dancers.',
  'castOffUnderTwoArches')
quote(GATES, 'The Gates', 43,
  'Couples 1 and 3 take crossed hands and side-step to the right down the centre (2 bars). While dancing two ‘threes’ gent turns his partner clockwise under his raised right hand, having dropped his left hand to his side (2 bars). Again holding partners’ crossed hands, he side-steps back to place, finishing with two short ‘threes’ (4 bars).',
  'gatesDownTheCentre', 'gatesUpTheCentre')
quote(GATES, 'The Gates', 43,
  'Couples 2 and 4 now do the Gates as at B, dancing to their left and back, while Couples 1 and 3 dance to their right outside them.',
  'gatesUpTheCentre')
quote(GATES, 'Rings', 43,
  'Couples 1 and 2 now take hands to form a ring – as do Couples 3 and 4 on their side – and dance side-step and ‘threes’ to the right and back again.',
  'ringsOfNeighboursToTheRight', 'ringsOfNeighboursToTheLeft')
quote(GATES, 'Rings', 43, 'Repeat C, but dancing to the left first, and returning to the right.', 'ringsOfNeighboursToTheLeft')
quote(GATES, 'Telescope', 43,
  'Odd-numbered couples take uncrossed hands and side-step to the gents’ right down the centre, whilst at the same time even-numbered couples dance side-step to the gents’ right on the outside to take up these new positions: 2 1 4 3. With a continued ‘seven’, i.e., without doing two ‘threes’, Couples 1 and 4 change places so that the new positions now are: 2 4 1 3.',
  'telescope')

// Threes and fours

quote(FAIRY_REEL, 'Rings', 34,
  'All dance side-step anti-clockwise, finishing with two short ‘threes’ (4 bars), side-step back clockwise, finishing as before (4 bars).',
  'ringOfTriosToTheRight', 'ringOfTriosToTheLeft')
quote(FAIRY_REEL, 'Rings', 34, 'Repeat B, but this time dance side-step clockwise first', 'ringOfTriosToTheLeft')
quote(HARVEST_TIME_JIG, 'Right Hands Across', 17,
  'All give right hand across in centre, dance around clockwise (4 bars); release hands, reverse, give left hands, dance to left back to place (4 bars).',
  'triosRightHandsAcross', 'triosLeftHandsAcross')
quote(HARVEST_TIME_JIG, 'Left Hands Across', 17,
  'As in (3) above, but dancers give left hands across first (8 bars).',
  'triosLeftHandsAcross')
quote(FAIRY_REEL, 'Gents Centre and Link Arms', 34,
  'Gents dance in to centre, with Promenade Step, and linking right arms, continue round to complete four bars. They then turn, link left arms and dance round a further four bars back to places, finishing up facing partners on the right.',
  'centersLinkArms')
quote(FAIRY_REEL, 'Gents Centre and Link Arms', 34,
  'Gent now gives right hand to partner on right and turns once; then he passes on to partner on left whom he turns with left arm. He now turns to lady on right again whom he turns in place with right hand and so back to place.',
  'centersTurnPartners')
quote(HARVEST_TIME_JIG, 'Step and Turn', 17,
  'Gentlemen turn towards right-hand partner; both dance Sink and Grind twice on right foot (4 bars); take lady’s right hand and dance around her to place (4 bars).',
  'stepAndTurnOnTheRight', 'stepAndTurnOnTheLeft')
quote(HARVEST_TIME_JIG, 'Step and Turn', 17,
  'Repeat the movement with left-hand partner, giving left hand to return to place.',
  'stepAndTurnOnTheLeft')
quote(FAIRY_REEL, 'Slip Sides', 34,
  'The partners facing each other now take right hands, and dance side-step and ‘threes’ to gents’ left, and side-step back to places. On the ‘threes’ the gents turn left to face partners on left, and the ladies face front. In the meantime, the free partners have danced side-step to right and back',
  'slipSidesOnTheRight', 'slipSidesOnTheLeft')
quote(FAIRY_REEL, 'Slip Sides', 34,
  'This movement is now repeated with partner on left, the other lady dancing to left and back to original position.',
  'slipSidesOnTheLeft')
quote(FAIRY_REEL, 'Square', 34,
  'the partner on gent’s left side-step to the right to the place of other partner, passing behind; partner on gent’s right side-step to the left, passing in front.',
  'squareAndDiamond')
quote(FAIRY_REEL, 'Square', 35,
  'At the same time the gents do a similar movement but in the shape of a diamond, i.e., each gent sidesteps to right from this position to the centre of the side of the square on his right, and so on till returns to his original position.',
  'squareAndDiamond')
quote(FAIRY_REEL, 'Arches', 35,
  'The gents now take inside hands with partners, raise right hand to form arch and, passing the partner on left under the arch, he also passes under it (2 bars). He now raises his left hand and passes the right hand partner under the arch, again passing under it himself (2 bars). He repeats the first arch (2 bars) and all fall back into place, but continue to hold hands (2 bars).',
  'triosArches')
quote(HARVEST_TIME_JIG, 'Advance, Retire and Pass Through', 17,
  'All advance and retire, release hands and pass through, opposite dancers right arm to right arm when passing each other (8 bars).',
  'triosPassThrough')
quote(RAKES, 'Swing with Opposite Lady', 42,
  'The gents and the ladies opposite then take hands, crossed, and swing eight ‘threes’ in place, centre lady remaining stationary.',
  'leftsSwingWithOpposite')
quote(RAKES, 'Swing with Lady on Right', 42,
  'The gents and the ladies on their right take hands crossed and swing eight ‘threes’ in place, other ladies remaining stationary.',
  'leftsSwingWithCenter')
quote(RAKES, 'Link Arms in Centre', 42,
  'The gents link right arms in centre and, with Promenade Step, dance round clockwise (4 bars); turn and link left arms, dancing anticlockwise, finishing up between his two partners (4 bars).',
  'leftsLinkArmsIntoMiddle')
quote(RAKES, 'Swing Out', 42,
  'Each gent and his two partners form a ring of three, and each ring (revolving clockwise) swings out and round, to meet the trio in the next set who had been facing them, and line up as at the beginning of the dance, to recommence, ladies having exchanged places.',
  'triosSwingOut')
quote('Siege of Ennis', 'Hands Across', 16,
  'The two ladies and two gentlemen facing each other in the centre give right hands across and dance round to the right (4 bars); release hands, reverse, give left hand across, and dance to the left back to place (4 bars). At the same time the gentleman on the left of each line of four takes right hand of the lady opposite him, both dance around to the right, release hands, reverse, take left hands and dance to the left back to place.',
  'foursHandsAcross')
quote('Siege of Ennis', 'Advance, Retire and Pass Through', 16,
  'Advance and retire as explained in first movement (4 bars). All advance again (2 bars); each set of four facing the music raise hands allowing opposite four to pass under, one dancer under each arch, outer gentlemen passing on the outside, all advancing so as to meet oncoming set of four dancers.',
  'foursPassThrough')

// Rings

quote(DUKE_REEL, 'Finish – Swing Around', 37,
  'Partners hold hands, crossed, and swing round in couples anticlockwise (8 bars).',
  'swingAroundTheRing')
quote(DUKE_REEL, 'Figure of Eight', 36,
  'The lady of Couple 1 passes between the other pair, followed by the gent; but while the lady makes a figure of eight by passing round the lady and then the gent, the gent of Couple 1 passes round the gent and then the lady. This leaves Couple 1 on the inside of Couple 2 and they join hands in a ring (8 bars). All four side-step clockwise finishing with two short ‘threes’ (4 bars) and the partners take both hands and swing back to places (4 bars).',
  'firstCoupleFigureOfEight', 'secondCoupleFigureOfEight', 'thirdCoupleFigureOfEight')
quote(LANNIGANS_BALL, 'Ring', 37,
  'All dance, with Promenade Step, clockwise for 8 bars, and return anticlockwise.',
  'longRingClockwise', 'longRingAnticlockwise')
quote(LANNIGANS_BALL, 'Lead Round in Centre', 37,
  'Gents stand in position while ladies dance round clockwise in a small circle for three bars, and on the fourth bar they turn and dance back anticlockwise to partner whom they turn with the right hand into centre, the ladies getting into stationary positions.',
  'followsRingAndTurnPartner', 'leadsRingAndTurnPartner')
quote(LANNIGANS_BALL, 'Lead Round in Centre', 37,
  'The gents now dance the ring in a similar fashion, but going round anticlockwise, and returning to turn partner into place with the right hand.',
  'leadsRingAndTurnPartner')
quote(LANNIGANS_BALL, 'Flirtation', 38,
  'all partners take two hands, uncrossed, and swing once in place (2 bars). Gents then commence passing on to the next lady on their right, turning each one in place with hands uncrossed until they reach their own partners. At the conclusion the gents finish up with back to centre facing partners.',
  'flirtation')
quote(LANNIGANS_BALL, 'Stack-up', 38,
  'While gents clap in rhythm (2 claps to bar), ladies dance round them clockwise, with Promenade Step. On last two bars, the ladies, having completed circle, give both hands to gents and bring them to the outside, leaving the ladies with backs to centre (8 bars). This movement is now repeated by the gents, while ladies clap hands, the gents also moving clockwise.',
  'stackUp')
quote(SIXTEEN_HAND_REEL, 'Hands Round', 11,
  'Leading and opposite tops and leading and opposite sides each form a ring with couple on right by joining hands, shoulder high; all dance sidestep to left (2 bars), ending with two short threes (2 bars); sidestep back (2 bars), ending with two short threes; release hands (2 bars).',
  'handsRoundWithCoupleOnRight', 'handsRoundWithCoupleOnLeft')
quote(SIXTEEN_HAND_REEL, 'Hands Round', 11, 'As in (b) above, but forming rings with couple on left.', 'handsRoundWithCoupleOnLeft')
quote(SIXTEEN_HAND_REEL, 'Link Arms', 12,
  'advance and take right arm of the respective contrary gentlemen, i.e. of L,N,P,S, inner sides of fore-arms touching; dance around each other (4 bars), release arms, advance to meet contrary lady, give left hand and dance around her (2 bars); return to place, gentlemen passing right arm to right; give right hand to partner and turn once in place (2 bars).',
  'linkArmsWithNextCouple')
quote(SIXTEEN_HAND_REEL, 'Link Arms', 12,
  'Partners take hands and dance complete circle around the couple with whom they performed the second ring (Movement 2(d)), i.e., couples 1 and 7 dance around each other, as do couples 2 and 8, 3 and 6, 4 and 5 (8 bars).',
  'danceAroundCoupleOnLeft')
