# Starforge

![Starforge cover](assets/cover.svg)

[![CI](https://github.com/Sharif899/starforge/actions/workflows/ci.yml/badge.svg)](https://github.com/Sharif899/starforge/actions/workflows/ci.yml)

**Restore a broken sky forge before the dawn window closes.**

A solo browser adventure built for Tripothon S1.5 Game Jam Chapter Zero, Action and Adventure track. Explore three sky zones, collect 12 star shards, wake 3 switches, outrun guardian patrols that chase when you come close, build a combo, dash through danger and enter the portal. One complete run takes three to five minutes.

**Play live: https://starforgechapterzero.vercel.app**

| Proof | Verified value |
|---|---|
| Automated tests | 27 passing, rerun 29 December 2026 |
| Runtime dependencies | None |
| Build step | None |
| Objectives | 12 shards, 3 switches, 1 portal |
| Controls | Keyboard and touch |

## Judge route

1. Open the live game above. No install, no account.
2. Pick Rookie, Pro or Legend and press start.
3. Collect shards, wake every switch with E, then enter the opened portal before time runs out.
4. Pause with P, dash with Shift or Space, and check the minimap as guardians start chasing.
5. Run `npm test` locally and watch all 27 tests pass.

## How to play

Move with WASD or arrow keys. Dash with Shift or Space. Wake a switch with E. Touch screens get a virtual stick plus Dash and Wake buttons. Pause with P or the Pause button. Rookie, Pro and Legend change guardian speed, chase radius, time and score multiplier.

## Implemented

* Complete Chapter Zero loop with start, win, lose, restart and play again states.
* Three connected sky zones in one scrolling world with camera and minimap.
* 12 star shards, 3 switches and a portal that opens only after every objective.
* Guardian patrol and chase behaviour, health, hit knockback and invulnerability window.
* Dash with cooldown, combo scoring, difficulty levels and time pressure.
* Keyboard and touch controls, pause, optional sound, reduced motion support and live status messages.
* Local best score with checksum validation.
* No runtime dependencies and no build step.

## Architecture

```mermaid
flowchart LR
  A[Input keyboard and touch] --> B[core.js game rules]
  B --> C[game.js rendering and loop]
  B --> D[Saved best score with checksum]
  C --> E[Canvas world camera minimap]
```

| File | Role |
|---|---|
| `core.js` | Pure game rules, objectives, guardians, scoring, save validation |
| `game.js` | Rendering, input, sound, page wiring |
| `index.html` | Game page |
| `tests/core.test.js` | 27 automated tests |
| `assets/tripo/README.md` | Tripo asset prompts, proof and links |

## Security

* Content Security Policy blocks external scripts, objects, forms and network connections.
* No backend, account, wallet, payment or personal data collection.
* No eval, no dynamic code loading and no unsafe HTML injection.
* Player input is clamped and normalised before movement.
* Frame time is capped so a stalled tab cannot teleport the player.
* Saved best score is size capped, range checked and checksum verified, so tampered local data is rejected.
* Difficulty and saved values fall back safely when invalid.

Honest limit: the checksum detects casual local tampering. It is not a server verified leaderboard or an anti cheat system.

## Tripo use

Registered solo for Tripothon on 16 December 2026 on the free plan, no card. Four public Tripo Studio assets were generated for the hero keeper, stone guardian, golden star shard and floating island sky forge. The island preview is integrated in the game page, and full prompts, proof and links are in [assets/tripo/README.md](assets/tripo/README.md).

1. Hero keeper: https://studio.tripo3d.ai/workspace/generate/339b7ff2-7bce-4b5d-ab4f-c7ebb05a836c
2. Stone guardian: https://studio.tripo3d.ai/workspace/generate/c0f99279-0d02-49b0-8089-b06db5cec360
3. Golden star shard: https://studio.tripo3d.ai/workspace/generate/85bb6419-c75b-47f6-9104-7f1bf69b7bfb
4. Floating island sky forge: https://studio.tripo3d.ai/workspace/generate/88c92f0b-079b-4a01-8f21-bba506303d39

3D asset concepts generated with Tripo Studio (Tripo AI) on the free plan, public assets, attribution retained here and in the game page.

The game code is new for this jam, started 16 December 2026. No earlier playable project was reused. Final submission opens 1 January 2027 and closes 31 January 2027 at 16:59 WAT.

## Setup

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
npm test
```

The suite covers objectives, movement, dash, guardian behaviour, win and lose states, timer handling, hostile input and saved score tampering.

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), pick an issue labelled good first issue, and read the [Code of Conduct](CODE_OF_CONDUCT.md). Security reports go through [SECURITY.md](SECURITY.md), never a public issue.

## Licence

MIT. See [LICENSE](LICENSE).
