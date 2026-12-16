# Starforge

Starforge is a new solo browser adventure built for Tripothon S1.5 Game Jam Chapter Zero, Action and Adventure track.

Restore a broken sky forge in a three to five minute Chapter Zero. Explore three sky zones, collect 12 star shards, wake 3 switches, outrun guardian patrols that chase when you come close, build a combo, dash through danger and enter the portal before the dawn window closes.

## Play

Open index.html in a browser, or use the live deployment recorded in SUBMISSION.md.

Move with WASD or arrow keys. Dash with Shift or Space. Wake a switch with E. Touch screens get a virtual stick plus Dash and Wake buttons. Pause with P or the Pause button. Rookie, Pro and Legend change guardian speed, chase radius, time and score multiplier.

## Implemented features

- Complete Chapter Zero loop with start, win, lose, restart and play again states
- Three connected sky zones in one scrolling world with camera and minimap
- 12 star shards, 3 switches and a portal that opens only after every objective
- Guardian patrol and chase behaviour, health, hit knockback and invulnerability window
- Dash with cooldown, combo scoring, difficulty levels and time pressure
- Keyboard and touch controls, pause, optional sound, reduced motion support and live status messages
- Local best score with checksum validation
- No runtime dependencies and no build step

## Security, tight by design

- Content Security Policy blocks external scripts, objects, forms and network connections
- No backend, account, wallet, payment or personal data collection
- No eval, no dynamic code loading and no unsafe HTML injection
- Player input is clamped and normalised before movement
- Frame time is capped so a stalled tab cannot teleport the player
- Saved best score is size capped, range checked and checksum verified, so tampered local data is rejected
- Difficulty and saved values fall back safely when invalid

Honest limit: the checksum detects casual local tampering. It is not a server verified leaderboard or an anti cheat system.

## Tripo use

Tripo Studio asset prompts, proof checklist and final asset links are in assets/tripo/README.md. The game code is new for this jam, started 16 December 2026. No earlier playable project was reused.

## Tests

Run:

node --test tests/core.test.js

The suite covers objectives, movement, dash, guardian behaviour, win and lose states, timer handling, hostile input and saved score tampering.

## Licence

MIT
