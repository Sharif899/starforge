# Starforge submission checklist

Stage: registered solo, built, tested, pushed to GitHub and deployed live. Not yet submitted. Final submission opens 1 January 2027, deadline 31 January 2027 at 16:59 WAT. Peer reviews are required after a valid submission.

Live game: https://starforgechapterzero.vercel.app
GitHub: https://github.com/Sharif899/starforge
Registration: solo, team name Starforge, free plan, no card, confirmed submitted 16 December 2026. Applied for 25000 Studio credits in the registration, outcome not yet shown.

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

- [x] Sherif signed in to Tripo Studio and registered solo, free, no card
- [x] Generated four Tripo assets on free plan, 160 credits total, no card requested
- [x] Saved Tripo asset links and registration proof, see assets/tripo/README.md
- [x] Integrated floating island Tripo preview, attribution and four asset links into the game page
- [x] Playable HTML game
- [x] HTML ZIP package created, starforge.zip
- [x] Final gameplay demo video under 100 MB showing actual browser play, media/gameplay.mp4, 23 seconds, recorded 16 December 2026 from the production build with live file hashes verified, route collects 6 shards and wakes 3 switches
- [x] Final Beyond Chapter Zero trailer, media/trailer.mp4, 45 seconds, opening is current gameplay labelled on screen, future concept shots labelled on screen
- [x] Cover image, media/cover.png
- [x] Devlog social post published on X: https://x.com/0xNinofi/status/2133050988470603923
- [x] Final description draft with implemented features and security protections below
- [ ] Submit on Tripo Studio event page after submissions open
- [ ] Verify submitted entry as a judge
- [ ] Complete assigned peer reviews

## Concept description

Restore a broken sky forge, collect star shards, wake ancient switches and outrun guardians in a bright three minute browser adventure.

## Judge route

Open the live game, choose Pro, press Start Chapter Zero, move with WASD, collect a shard, dash with Shift, wake a switch with E, watch the minimap and HUD update, then complete all objectives to open the portal.

## Implemented features for the entry description

Complete win and lose loop, three sky zones, scrolling camera, minimap, 12 shards, 3 switches, locked portal, guardian patrol and chase AI, health and knockback, dash cooldown, combo scoring, three difficulties, keyboard and touch controls, pause, optional sound, reduced motion support, local best score and no runtime dependencies.

Tripo proof and attribution: 3D asset concepts generated with Tripo Studio (Tripo AI) on the free plan, public assets, attribution retained here and in the game page.
1. Hero keeper: https://studio.tripo3d.ai/workspace/generate/339b7ff2-7bce-4b5d-ab4f-c7ebb05a836c
2. Stone guardian: https://studio.tripo3d.ai/workspace/generate/c0f99279-0d02-49b0-8089-b06db5cec360
3. Golden star shard: https://studio.tripo3d.ai/workspace/generate/85bb6419-c75b-47f6-9104-7f1bf69b7bfb
4. Floating island sky forge: https://studio.tripo3d.ai/workspace/generate/88c92f0b-079b-4a01-8f21-bba506303d39

Security, tight by design: strict Content Security Policy, no backend or personal data, no eval or unsafe HTML injection, clamped input, capped frame time, and size capped checksum verified local best score. Honest limit: local checksum is tamper evidence, not server anti cheat.


## Build verification 16 December 2026

- Tests: 25 pass, 0 fail
- Local HTTP check: index, core, game and style all returned 200
- Codex found stale guardian collision distance and lethal hit at open portal winning. Both verified, fixed and covered by regression tests.
- Gemini found sound label desync after audio failure, older browser roundRect risk and pointer capture loss. Verified and fixed.
- Groq review returned empty, not claimed as a completed review.
- Copilot binary was not available in this environment, not claimed.
- GitHub public repo Sharif899/starforge created and pushed, raw files verified.
- Vercel project starforgechapterzero deployed to production and verified live at https://starforgechapterzero.vercel.app
- Tripo integration second check 16 December 2026: Gemini verified the preview image path and external asset links work under the page Content Security Policy, no real bug found. Codex review timed out with no output and is not claimed.
