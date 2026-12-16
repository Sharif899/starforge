# Starforge submission checklist

Stage: built locally and tested. Not joined, not deployed, not submitted. Registration and Tripo generation need Sherif sign in. Final submission opens 1 January 2027.

## Official rules checked 16 December 2026

- Event: Tripothon S1.5 Game Jam Chapter Zero
- Official page: https://itch.io/jam/tripo-game-jam-chapter-zero
- Final submission page: https://studio.tripo3d.ai/event/gamejam-2027
- Track: Action and Adventure
- Solo entry, captain account submits
- Aim for 3 to 5 minutes, maximum 15 minutes
- New game for the jam, starting point declared, only new work judged
- Must actually use Tripo Studio or Tripo API and provide usage evidence
- Final version on Tripo Studio event page counts, itch.io is supplemental
- Submission period shown as 1 January to 31 January 2027
- Deadline 31 January 2027 23:59 UTC plus 8, which is 16:59 WAT
- Awards announced 15 March 2027
- Peer reviews required for valid submissions

## Required items

- [ ] Sherif signs in to Tripo Studio and registers solo
- [ ] Generate Tripo assets on free plan, confirm no card is requested
- [ ] Save Tripo screenshots and asset links as usage proof
- [ ] Integrate final Tripo asset images or model previews into the game presentation
- [x] Playable HTML game
- [x] HTML ZIP package created, starforge.zip
- [ ] Final gameplay demo video under 100 MB showing actual browser play. Draft simulation video exists at media/gameplay-draft.mp4, 30 seconds, replace with live recording
- [ ] Final Beyond Chapter Zero trailer. Draft exists at media/trailer-draft.mp4, 45 seconds, future concept labelled, replace opening with live gameplay
- [x] Cover image, media/cover.png
- [ ] Devlog social post links
- [ ] Final description with implemented features and security protections
- [ ] Submit on Tripo Studio event page after submissions open
- [ ] Verify submitted entry as a judge
- [ ] Complete assigned peer reviews

## Concept description

Restore a broken sky forge, collect star shards, wake ancient switches and outrun guardians in a bright three minute browser adventure.

## Judge route

Open the live game, choose Pro, press Start Chapter Zero, move with WASD, collect a shard, dash with Shift, wake a switch with E, watch the minimap and HUD update, then complete all objectives to open the portal.

## Implemented features for the entry description

Complete win and lose loop, three sky zones, scrolling camera, minimap, 12 shards, 3 switches, locked portal, guardian patrol and chase AI, health and knockback, dash cooldown, combo scoring, three difficulties, keyboard and touch controls, pause, optional sound, reduced motion support, local best score and no runtime dependencies.

Security, tight by design: strict Content Security Policy, no backend or personal data, no eval or unsafe HTML injection, clamped input, capped frame time, and size capped checksum verified local best score. Honest limit: local checksum is tamper evidence, not server anti cheat.


## Build verification 16 December 2026

- Tests: 25 pass, 0 fail
- Local HTTP check: index, core, game and style all returned 200
- Codex found stale guardian collision distance and lethal hit at open portal winning. Both verified, fixed and covered by regression tests.
- Gemini found sound label desync after audio failure, older browser roundRect risk and pointer capture loss. Verified and fixed.
- Groq review returned empty, not claimed as a completed review.
- Copilot binary was not available in this environment, not claimed.
- GitHub repository creation through the connector returned 403 Resource not accessible by integration. Parent browser should create public repo Sharif899/starforge, then push these files and verify raw README.
- Vercel direct deployment returned 403 for scope sharif899s-projects and asked for team access approval. Parent browser should approve or deploy through the signed in Vercel route, then verify the live game.
