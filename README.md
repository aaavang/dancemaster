# DanceMaster

A web app for visualizing Irish ceili dance choreography. See formations, moves, and full dances animated in real-time with configurable dancer positions.

## Features

- **Formations**: Squares, two facing two, trios, four facing four, long lines of two to six couples, and rings of three to eight couples
- **Moves**: Sidesteps, two-threes, swings, quarter circles, house moves, advance & retire, and more
- **Dances**: The Three Tunes, Bonfire Dance, Walls of Limerick, The Sweets of May, St. Patrick's Day, Eight-Hand Reel, Morris Reel, The Cross Reel, High-Cauled Cap, Eight-Hand Jig, Four-Hand Reel, Humours of Bandon, Trip to the Cottage, Siege of Carrick, Antrim Reel, An Rince Mór, Rince Fada, Haste to the Wedding, Glencar Reel, Haymakers' Jig, Bridge of Athlone, Waves of Tory, Gates of Derry, Harvest-Time Jig, Fairy Reel, Rakes of Mallow, Siege of Ennis, Duke Reel, Lannigan's Ball, Sixteen-Hand Reel
- **Move Explorer**: Watch any move on its own at `/explorer.html`, on repeat, in slow motion and with everyone's paths drawn on the floor, next to what the book *Ár Rincí Fóirne* says about it (or our own description, if it isn't in there), the dances it's in and its source
- **Dance Explorer**: Watch any dance at `/dance-explorer.html`, next to a list of its figures, the moves in them and what those are made of. Click any of them to jump there
- **Move Builder**: Put moves together into new ones at `/move-builder.html`, one after another or at the same time
- **Dance Builder**: Make a dance out of figures at `/dance-builder.html`, with any of the moves and the ones you made. Both builders keep what you make in your browser, say how long it takes, who doesn't end at home and what looks wrong, and make links to share it
- **Interactive**: Click dancers to see their role and relationships
- **Feedback**: "Report a problem" sends what was on screen along with a report, and "Submit" in the builders sends a move or dance you made. Both become GitHub issues. In Claude Code, `/work-on-feedback` fetches those and works on them. See [`feedback/README.md`](feedback/README.md) for how it works and how to set it up

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Type-check
npx tsc --noEmit

# Lint
npm run lint

# Test (runs every dance and move, and fails on choreography warnings)
npm test

# Run the browser tests (the first time, install the browser with: npx playwright install chromium)
npm run test:e2e

# Build for production
npm run build

# Preview production build
npm run preview
```

## Writing Moves

Each move has its own file under `src/moves/`, next to its left/right and leads/follows variants. Build moves from the
actions in `src/moves/core/actions.ts`, which are relative to each dancer:

```ts
export const advanceAndRetire = () =>
  perform(
    [step(StepDirections.FORWARD, 50, { beats: 4 }), step(StepDirections.BACK, 50, { beats: 4 })],
    { title: 'Advance and Retire' },
  )
```

- `step(direction, distance, …)` moves without turning
- `wait(beats)` stands still
- `turn(direction, degrees, …)` turns on the spot
- `face(target, …)` turns the shortest way to face the partner, corner or center
- `orbit(pivot, direction, degrees, …)` circles the partner, corner or set center, turning along the way. It can also
  finish on an exact point (`endAt`) or facing someone (`endFacing`), or have its pivot `carried` around something else.
  Use `faceToFace` for turns and swings, so dancers look at each other until it's time to turn out
- `walkTo(point, …)` walks to a point without turning, and can `veer` left or right to pass someone
- `swingAlong(middleAt, …)` swings around with someone while the two of you travel
- `travel(points, …)` dances along a smooth curve through some points, looking where you're going
- `together([…], […])` does two things at once, such as stepping while turning

If the actions depend on the dancer, such as the spot they are heading for, pass a function instead of a list:
`perform((dancer) => […], …)`. Helpers such as `relatedSpot` and `spotAfterQuarters` in
`src/moves/core/spots.ts` find spots. Moves don't take the dance master as a parameter:
call `getDanceMaster()` inside the move if you need it. `main.ts` registers it once with `registerDanceMaster`.

Moves are for everyone unless you set `whosActive` to a role, some couples (`Couples.TOPS`), one dancer, or a list to
combine them, such as `[Couples.TOPS, Role.FOLLOW]`.

In a dance, `simultaneously('Title to Show', moveA, moveB)` does two moves at once, such as one for the leads and one
for the follows. It works out the number of beats itself, so the moves should all be the same length.
For a move that is made of others, one after another, use
`inParts('Title to Show', async (part) => {…})`, and start each of them with `await part(switchWithPartner)`, or
`await part('turnPartnerIntoPlace', () => turnByHand(…))` to give it a name. That's what the Dance Explorer shows, and lets
you jump to.

Say how much music a figure takes with `new Moves([...], { bars: 8 })`, and you'll be warned if its moves don't add up.
There are 2 beats in a bar.

If a move doesn't work in every formation, say which ones it does with
`declareFormation([move], Formations.TWO_COUPLE_LINES)` in its file. `src/moves/core/formationSets.ts` has some that go
together, such as `declareFormation([move], ...ROOM_TO_TURN_PARTNER)`. The Move Explorer only offers those formations,
and the tests dance the move in every one of them.

Export the move from its folder's `index.ts`, and add it to `src/moveCatalog.ts` to give it a button and a place in the
Move Explorer (`npm run dev`, then open `/explorer.html`). Moves that need
something the actions can't do yet can rotate dancers with `turnDancer` from `src/moves/core/turn.ts`.

LEFT and RIGHT are from the dancer's own point of view, and degrees are always positive.

While a move runs, `danceMonitor` warns on screen and in the console about unexpected full spins, dancers who snap around
too fast (more than 150° in a beat, or 60° in a quarter of a beat), turns that go
the wrong way, overlapping turns, dancers who end up off their spot, simultaneous moves of different lengths, and figures
that take the wrong amount of music. If a move does one of these on purpose,
say so with `declareTraits` in its file.

## Tech Stack

- **TypeScript** with strict mode
- **Vite** for bundling and dev server
- **anime.js** for smooth dancer animations
- **ESLint** with typescript-eslint
- **GitHub Actions** for automatic deployment to GitHub Pages

## Project Structure

```
src/
  main.ts           Entry point
  types.ts          Shared TypeScript types and interfaces
  enums.ts          Formation, position, direction constants
  header.ts         Header/ticker display management
  dance.ts          Dance class hierarchy (Dance, FigureDance, CeiliDance)
  danceMaster.ts    Core DanceMaster class - dancer creation and state
  danceMonitor.ts   Watches moves and reports choreography bugs
  moveCatalog.ts    The moves that have buttons, by category
  playback.ts       Pause, stop, slow down and skip ahead in whatever is being danced
  explorer/         The Move Explorer and Dance Explorer pages
  builder/          The Move Builder and Dance Builder pages
  feedback/         The buttons for reporting a problem and submitting a dance
  warningsPanel.ts  On-screen choreography warnings
  dances.ts         Dance definitions (Three Tunes, Bonfire)
  style.css         Application styles
  moves/
    core/           Actions, turns, positions, beat counting and running moves
    facing/         Face partner, face center, turn around
    steps/          Sidesteps and two-threes
    partner/        Switch, pull by, swing, advance & retire, turn partner or corner
    circle/         Quarter, halfway and inner circles
    chain/          Full and half chains
    house/          Quarter house, around the house, see saw, lead around
    theatrical/     Claps, stamps, roly poly, arches, thread the needle
    lines/          Moves for long dances, where partners face each other in two lines
    trios/          Moves for two trios facing each other
    fours/          Moves for two lines of four facing each other
    rings/          Moves for round dances with other than four couples
    special/        Go home, mingle, randomize, cross over
public/
  clap.mp3          Clap sound effect
```
