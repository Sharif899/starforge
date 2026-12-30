# Starforge

![Starforge cover](assets/cover.svg)

[![CI](https://github.com/Sharif899/starforge/actions/workflows/ci.yml/badge.svg)](https://github.com/Sharif899/starforge/actions/workflows/ci.yml)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-green.svg)](LICENSE)

**Restore a broken sky forge before the dawn window closes.**

Starforge is a complete solo browser adventure. You cross one scrolling sky world, collect 12 star shards, wake the Dawn, Tide and Ember switches, outrun three guardians that patrol until you come close and then chase, and step through the portal before time or health runs out. One full run takes about three to five minutes. There is no install, no account and no build step.

Built for Tripothon S1.5 Game Jam Chapter Zero, Action and Adventure track. The game code is new for this jam and started on 16 December 2026. No earlier playable project was reused.

**Play live: https://starforgechapterzero.vercel.app**

## Try It In One Minute

1. Open https://starforgechapterzero.vercel.app in any modern browser.
2. Leave the difficulty on Pro, or pick Rookie for a calmer first run.
3. Press **Start Chapter Zero**.
4. Move with WASD or the arrow keys. Dash with Shift or Space. Press E beside a switch to wake it. Pause with P.
5. Follow the minimap in the top right corner. Gold dots are shards still waiting. The portal dot turns orange when every objective is done.
6. Enter the portal to finish, or lose all 3 health or let the clock reach zero and try another route.

On a touch screen, use the virtual stick on the left and hold the Dash and Wake buttons on the right.

## Proof

Every number in this table was checked against the shipped code or rerun locally on 30 December 2026.

| Proof | Verified value |
|---|---|
| Automated tests | 27 passing, 0 failing, rerun 30 December 2026 |
| Test command | `npm test` |
| Runtime dependencies | None |
| Build step | None |
| World size | 2400 by 1600 units, drawn on a 1280 by 720 canvas |
| Objectives | 12 star shards, 3 switches, 1 portal |
| Guardians | 3, each with patrol and chase behaviour |
| Difficulty levels | Rookie, Pro and Legend |
| Controls | Keyboard and touch, plus pause and optional sound |
| Best score | Stored locally with checksum validation |
| Network calls from the game page | None. The content security policy sets connect to none |
| Licence | MIT, see [LICENSE](LICENSE) |

## Contents

* [Try It In One Minute](#try-it-in-one-minute)
* [Proof](#proof)
* [The Problem](#the-problem)
* [The Solution](#the-solution)
* [Features](#features)
* [How To Play](#how-to-play)
* [Scoring](#scoring)
* [Difficulty](#difficulty)
* [How It Works](#how-it-works)
* [Architecture](#architecture)
* [Data Flow](#data-flow)
* [Tech Stack](#tech-stack)
* [Project Structure](#project-structure)
* [Setup](#setup)
* [Environment Variables](#environment-variables)
* [Usage Examples](#usage-examples)
* [Tripo Assets](#tripo-assets)
* [Security](#security)
* [Testing](#testing)
* [Judge Route](#judge-route)
* [Roadmap](#roadmap)
* [Limits](#limits)
* [Contributing](#contributing)
* [Licence](#licence)

## The Problem

A jam game has minutes to prove itself. A judge will not install a toolchain, create an account or read a manual before deciding whether the game works. The game also has to be a complete loop, not a moving sprite on an empty field. It needs a goal a player understands at once, pressure that makes the goal matter, a win state, a lose state and a reason to play again.

Starforge answers that with one clear promise on the start overlay: collect 12 star shards, wake 3 switches, then enter the portal. Everything on screen serves that sentence. The heads up display counts health, shards, switches, time, score and best score. The minimap always shows where the remaining shards and the portal are. Guardians create the pressure, the clock creates the deadline and the combo rewards a fast clean route.

## The Solution

The whole game is three plain files with no framework. `core.js` holds the pure game rules and runs unchanged in the browser and under the Node test runner. `game.js` owns canvas drawing, keyboard and touch input, sound and page wiring. `index.html` is the page shell with the heads up display, overlay, guide cards and Tripo attribution.

That split is deliberate. Because the rules are pure functions over a plain state object, every important behaviour can be tested without a browser: movement, dash timing, combo scoring, guardian chase, health loss, portal gating, win and lose states, hostile input and saved score tampering. The 27 tests exercise the same code the player runs.

## Features

### The Chapter

* One complete Chapter Zero loop with ready, playing, won and lost states.
* A start overlay that states the goal before the first move.
* Win and lose overlays with the final score and a play again route.
* Restart at any time, and changing difficulty resets the run cleanly.
* A run length of about three to five minutes, matching the jam format.

### The World

* One scrolling world of 2400 by 1600 units with a camera that follows the player.
* Three connected sky zones across six drawn islands, with a dashed guide path from the start to the portal.
* A live minimap showing the player, every uncollected shard and the portal.
* The player starts at the west edge and the portal waits at the east edge, so a full run crosses the whole map.
* Shard positions come from a seeded layout, so the route is learnable and every test run is reproducible.

### Objectives

* 12 star shards scattered across the upper and lower island bands.
* 3 named switches, Dawn, Tide and Ember, spaced along the middle of the world.
* A switch wakes only when the player stands close and presses E or holds Wake. Walking over it is not enough.
* The portal opens only after all 12 shards are collected and all 3 switches are awake. Entering early does nothing.
* The portal ring and label change from grey PORTAL to orange ENTER the moment it opens.

### Guardians

* 3 stone guardians, each guarding a home point on the route.
* A guardian patrols in an orbit around its home while the player is far away.
* Inside the chase radius for the chosen difficulty, the guardian turns darker red and chases the player directly.
* A hit costs 1 of 3 health, knocks the player back, resets the combo and grants 1.6 seconds of invulnerability so one touch cannot drain every heart at once.
* Collision is checked after guardian movement, and a lethal hit at an open portal does not count as a win. Both cases have dedicated tests.

### Movement And Feel

* Smooth eight way movement at 285 units per second, normalised so diagonals are not faster.
* A dash burst at 620 units per second for 0.18 seconds, with a 1.4 second cooldown, for escaping a chase.
* Frame time is capped at 0.05 seconds in both the page loop and the rules, so a stalled tab cannot teleport the player or the guardians.
* The player sprite flips with direction, flashes while invulnerable and carries a visible scarf and staff.
* Shards pulse gently, and that pulse stops when the operating system asks for reduced motion.

### Score And Replay

* Combo scoring that rises with each quick shard and resets when the timer lapses or a guardian lands a hit.
* A time bonus and a health bonus on winning, so a fast clean run beats a slow scratched one.
* A local best score with difficulty and time, protected by a checksum so casual editing of stored data is rejected.
* Three difficulty levels that change guardian speed, chase radius, time limit and score multiplier together.

### Access And Comfort

* Full keyboard play and full touch play with a virtual stick and hold buttons.
* Pause with P or the Pause button. Pausing freezes the clock and movement, and resuming continues the same run. Both behaviours are covered by tests added through a contributor pull request.
* Optional sound through the Web Audio API, off by default, with an aria pressed state on the toggle.
* A polite live status line announces shard, switch, hit, pause, win and lose messages for assistive technology.
* A light sky palette with high contrast labels on switches, portal and heads up display.

## How To Play

| Action | Keyboard | Touch |
|---|---|---|
| Move | WASD or arrow keys | Virtual stick |
| Dash | Shift or Space | Hold Dash |
| Wake a switch | E beside the switch | Hold Wake beside the switch |
| Pause or resume | P or the Pause button | Pause button |
| Restart | Restart button | Restart button |
| Sound | Sound on or Sound off button | Sound on or Sound off button |

Route advice from the layout itself. The switches sit in a row across the middle of the world, while the shards split between an upper band and a lower band. Sweeping one band, waking switches on the way back through the middle, then clearing the other band keeps backtracking low. Save the dash for the moment a guardian switches to chase, because the cooldown is long enough to matter. On Legend the chase radius is wide, so hugging the island edges buys real safety.

## Scoring

| Event | Points |
|---|---|
| Star shard | 100 times the current combo times the difficulty multiplier, rounded |
| Switch awakened | 250 times the difficulty multiplier, rounded |
| Winning time bonus | Remaining seconds times 5 times the difficulty multiplier, rounded |
| Winning health bonus | 300 per remaining health |

The combo starts at 1. Each shard adds 0.5 up to a cap of 5 and restarts a 6 second combo timer. When the timer reaches zero the combo falls back to 1. A guardian hit also resets the combo to 1 at once. Chaining shards quickly is therefore worth far more than collecting them slowly, and one hit late in a chain is expensive.

## Difficulty

| Setting | Rookie | Pro | Legend |
|---|---|---|---|
| Guardian speed in units per second | 92 | 118 | 142 |
| Chase radius in units | 260 | 320 | 390 |
| Time limit in seconds | 360 | 300 | 240 |
| Score multiplier | 1 | 1.5 | 2 |

Pro is the default. An invalid difficulty value falls back to Pro instead of breaking the run, and that fallback is tested.

## How It Works

1. The page loads `core.js`, which exposes the rules as `StarforgeCore` in the browser and as a CommonJS module under Node.
2. `game.js` creates a fresh state for the selected difficulty and draws the ready scene behind the start overlay.
3. Pressing Start begins the animation frame loop. Each frame reads keyboard and touch state into one normalised input object.
4. The rules step the world by the capped frame time: player movement and dash, shard collection, switch checks, guardian patrol or chase, collisions, portal gating, then win and lose checks in that order.
5. The page redraws the sky, islands, guide path, switches, shards, portal, guardians, player and minimap from the new state, and refreshes the heads up display.
6. On a win, the score is compared with the stored best and saved only when it is higher.
7. On a loss by health or time, the overlay explains which one ended the run and offers another attempt.

## Architecture

```mermaid
flowchart LR
  A[Keyboard and touch input] --> B[game.js input and loop]
  B --> C[core.js pure game rules]
  C --> D[Game state]
  D --> E[game.js canvas drawing]
  E --> F[World camera and minimap]
  D --> G[Heads up display and status line]
  C --> H[Best score encode and decode]
  H --> I[Browser local storage]
```

The rules never touch the document, the canvas, storage or the clock. They receive state, input and elapsed time, and they mutate and return the state. That is what makes the pause tests, the lethal hit test and the tamper tests possible without simulating a browser.

## Data Flow

```mermaid
sequenceDiagram
  participant P as Player
  participant G as game.js
  participant C as core.js
  participant S as Local storage
  P->>G: Press Start and hold a direction
  loop Every animation frame
    G->>C: step with state input and capped frame time
    C-->>G: Updated state and message
    G->>G: Draw world minimap and heads up display
  end
  P->>G: Enter the open portal
  G->>C: Final step marks the run won
  G->>S: Save best score with checksum when beaten
  G-->>P: Win overlay with final score
```

## Tech Stack

| Technology | Role | Why |
|---|---|---|
| Plain HTML | Page shell, heads up display, overlay, guide and attribution | The game must open anywhere with no build step |
| Plain CSS | Light responsive layout for header, stage, touch controls and guide cards | One small stylesheet, nothing to compile |
| Canvas 2D | World, islands, sprites drawn as shapes, camera and minimap | Fast enough for this world and available in every browser |
| Vanilla JavaScript | Pure rules in `core.js`, page wiring in `game.js` | The same rules run in the browser and in Node tests |
| Web Audio API | Optional short beeps on score and sound toggle | Sound with no audio files to ship |
| Local storage | One best score record with checksum | Persistence with no account and no server |
| Node test runner | 27 automated tests | Built into Node, so testing needs no installed packages |
| GitHub Actions | Syntax check and test run on push and pull request | Every change is verified the same way a judge can verify it |
| Vercel | Live hosting of the static files | The play link serves the same files that are in this repository |

## Project Structure

```text
starforge/
  index.html            Game page, heads up display, overlay, Tripo attribution
  style.css             Light responsive layout
  core.js               Pure game rules, scoring, guardians, save validation
  game.js               Canvas drawing, input, sound, pause, page wiring
  package.json          Test script only, no dependencies
  assets/
    cover.svg           Repository cover image
    tripo/
      README.md         Tripo prompts, proof and asset links
  tests/
    core.test.js        27 automated tests
  .github/
    workflows/ci.yml    Syntax check and tests on Node 22
    ISSUE_TEMPLATE/     Bug report and feature request templates
    pull_request_template.md
  CHANGELOG.md
  CODE_OF_CONDUCT.md
  CONTRIBUTING.md
  DEVLOG.md
  LICENSE
  SECURITY.md
  SUBMISSION.md
  TRAILER.md
  README.md
```

## Setup

Play the live game with no setup at all:

```text
https://starforgechapterzero.vercel.app
```

Or run the same files locally. Clone the repository, then either open `index.html` in a browser or serve the folder:

```bash
git clone https://github.com/Sharif899/starforge.git
cd starforge
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Serving the folder is the closer match to the live site. There is nothing to install for the game itself. Node 20 or newer is needed only to run the test suite, and the continuous integration workflow uses Node 22.

## Environment Variables

None. The game reads no environment variables, needs no API key and makes no network calls from the page. There is no env example file because there is nothing to configure.

## Usage Examples

The rules module can be driven directly from Node, which is exactly how the tests use it:

```js
const core = require("./core.js");

const state = core.createGame({ difficulty: "pro" });
core.step(state, { x: 1, y: 0, dash: false, interact: false }, 0.05);

console.log(state.status);
// playing

console.log(Math.round(state.player.x));
// 194

console.log(core.progress(state));
// { shards: 0, switches: 0, portalOpen: false }
```

The best score record round trips through its checksum:

```js
const saved = core.encodeBest({ score: 4200, time: 187, difficulty: "pro" });
console.log(saved);
// {"body":"{\"score\":4200,\"time\":187,\"difficulty\":\"pro\"}","check":"5fe238e4"}

console.log(core.decodeBest(saved));
// { score: 4200, time: 187, difficulty: "pro" }
```

Editing the stored body without fixing the checksum makes `decodeBest` return null, and the page shows no best score instead of trusting tampered data.

## Tripo Assets

Registered solo for Tripothon on 16 December 2026 on the free plan, with no card. Four public Tripo Studio assets were generated for the hero keeper, the stone guardian, the golden star shard and the floating island sky forge. The island preview is integrated in the game page, and full prompts, proof and links are in [assets/tripo/README.md](assets/tripo/README.md).

1. Hero keeper: https://studio.tripo3d.ai/workspace/generate/339b7ff2-7bce-4b5d-ab4f-c7ebb05a836c
2. Stone guardian: https://studio.tripo3d.ai/workspace/generate/c0f99279-0d02-49b0-8089-b06db5cec360
3. Golden star shard: https://studio.tripo3d.ai/workspace/generate/85bb6419-c75b-47f6-9104-7f1bf69b7bfb
4. Floating island sky forge: https://studio.tripo3d.ai/workspace/generate/88c92f0b-079b-4a01-8f21-bba506303d39

3D asset concepts generated with Tripo Studio (Tripo AI) on the free plan, public assets, attribution retained here and in the game page. Final submission opens 1 January 2027 and closes 31 January 2027 at 16:59 WAT.

## Security

Only protections present in the shipped code are listed here.

* A content security policy in `index.html` allows scripts, styles and media from the same origin only, images from the same origin or data URLs, and sets connect, object, base and form action to none. The page cannot call out to a network endpoint.
* There is no backend, account, wallet, payment or personal data collection anywhere in the game.
* There is no eval, no dynamic code loading and no unsafe HTML injection. Status and overlay text are written with text content.
* Player input is clamped and normalised before movement, and hostile input shapes do not throw. Both behaviours are tested.
* Frame time is capped at 0.05 seconds, so a stalled or backgrounded tab cannot teleport the player past a guardian or through the portal.
* The saved best score is size capped at 500 characters, range checked and checksum verified. Tampered, oversized or malformed records are rejected and treated as no best score.
* Difficulty and saved values fall back safely when invalid instead of crashing the page.
* Sound starts only after the player turns it on, and a failed audio start turns the toggle back off cleanly.

Honest security limit: the checksum detects casual local tampering of the best score. It is not a server verified leaderboard and it is not an anti cheat system. Anyone with full control of their own browser can still change what their own screen shows.

## Testing

```bash
npm test
```

The suite uses the built in Node test runner over `tests/core.test.js`. Rerun on 30 December 2026 it reports 27 tests, 27 passing and 0 failing. Continuous integration runs a syntax check on `core.js` and `game.js`, then the same test command on Node 22 for every push to main and every pull request.

Coverage by behaviour, from the test names themselves:

* Chapter creation, difficulty settings, invalid difficulty fallback and seeded shard layout.
* Input clamping, normalisation and hostile input that must not throw.
* Movement inside world bounds, dash distance and dash cooldown.
* Shard scoring with combo growth and the interact requirement on switches.
* Guardian chase, guardian hit health loss with invulnerability and collision checked after movement.
* Portal staying closed until every objective is complete, winning through the open portal, losing at zero health and losing on timer expiry.
* A finished game refusing further change, large frame time capping and a lethal hit at an open portal not counting as a win.
* Best score checksum round trip, tampered record rejection and oversized record rejection.
* Pause freezing time and movement with a direction held, and the pause button resuming the same run.

There is no coverage percentage claim, because no coverage tool is configured. The count above is the reproducible proof.

## Judge Route

A two minute route that touches every system:

1. Open https://starforgechapterzero.vercel.app and press **Start Chapter Zero** on Pro.
2. Hold a direction toward the first gold shard and watch the shard counter and score rise.
3. Dash with Shift or Space and feel the burst, then notice the short cooldown before it works again.
4. Walk to the Dawn switch, stand beside it and press E. The switch turns gold and shows a tick.
5. Move close to a guardian until it darkens and chases. Take one hit or dash away, and check health, combo reset and the status line.
6. Press P to pause, confirm the clock stops, then press P again to resume the same run.
7. Check the minimap. Remaining shards are gold dots and the portal dot is still grey because objectives remain.
8. Optional full clear: collect all 12 shards, wake all 3 switches, watch the portal turn orange and enter it for the win overlay and best score save.
9. In a clone of this repository, run `npm test` and watch all 27 tests pass.

## Roadmap

Honest next steps, none of which are in the shipped game yet:

* Submit the finished Chapter Zero build inside the final submission window of 1 to 31 January 2027.
* A second chapter with a new objective mix would reuse the same pure rules core and test approach.
* Varied shard layouts per run are possible through the existing seed option, which the page does not expose yet.
* A shared leaderboard would need a real backend with server side score verification. The local checksum is not a substitute for that.
* Gamepad input and richer sound are natural additions that the current input and audio seams can absorb.

## Limits

* One chapter, one world and one objective set. This is a complete short game, not a long campaign.
* Gameplay sprites are drawn with canvas shapes. The Tripo 3D concepts appear as generated asset proof and an integrated island preview, not as playable 3D models.
* The default shard layout is the same on every run because the page uses the fixed default seed. Routes can be memorised.
* The best score lives in one browser on one device. Clearing site data removes it, and it is not comparable across players.
* Sound is simple generated beeps, off by default. There is no music track.
* There is no multiplayer, account system, cloud save or server side anti cheat.
* Guardian behaviour is patrol and direct chase only. There is no pathfinding, because the world has no walls to path around.

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), pick an issue labelled good first issue, and read the [Code of Conduct](CODE_OF_CONDUCT.md). Security reports go through [SECURITY.md](SECURITY.md), never a public issue. Notable changes are recorded in [CHANGELOG.md](CHANGELOG.md). Please run `npm test` before opening a pull request and add a test for any rule change, since the rules core is the contract the whole game stands on.

## Licence

MIT. See [LICENSE](LICENSE). Copyright 2026 Sherif Olabode.
