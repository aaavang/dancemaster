# DanceMaster

A web app for visualizing Irish ceili dance choreography. See formations, moves, and full dances animated in real-time with configurable dancer positions.

## Features

- **Formations**: Eight Hand Square, Two Facing Two
- **Moves**: Sidesteps, two-threes, swings, quarter circles, house moves, advance & retire, and more
- **Dances**: The Three Tunes, Bonfire Dance
- **Interactive**: Click dancers to see their role and relationships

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

# Build for production
npm run build

# Preview production build
npm run preview
```

## Writing Moves

All rotation goes through `makeTurnTimeline` / `turnDancer` in `src/moves/turn.ts`:

```ts
turnDancer(dancer, { turn: Turns.LEFT, degrees: 90, beats: 2 })
turnDancer(dancer, { to: heading, turn: Turns.SHORTEST, beats: 2 })
turnDancer(dancer, { turn: Turns.RIGHT, degrees: 360, beats: 4, fullTurn: true })
```

LEFT and RIGHT are from the dancer's own point of view, and degrees are always positive.

While a move runs, `danceMonitor` warns on screen and in the console about unexpected full spins, turns that go
the wrong way, overlapping turns, and dancers who end up off their spot. If a move does one of these on purpose,
declare it in `src/moves/traits.ts`.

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
  warningsPanel.ts  On-screen choreography warnings
  dances.ts         Dance definitions (Three Tunes, Bonfire)
  style.css         Application styles
  moves/
    index.ts        Barrel exports and Moves sequencer class
    utils.ts        Position calculations, animation utils
    turn.ts         All rotation: headings, turn planning, turn animation
    traits.ts       Moves that spin or leave their spot on purpose
    defineMove.ts   Names and traits for moves
    facing.ts       Face partner, face center, turn around
    partner.ts      Switch, swing, advance & retire, turn partner
    circle.ts       Quarter circle, inner circle moves
    house.ts        Quarter house moves
    steps.ts        Sidestep, two-threes with direction variants
    special.ts      Sound, clap, go home, mingle, randomize
public/
  clap.mp3          Clap sound effect
```
