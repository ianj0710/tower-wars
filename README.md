# Tower Wars — SJCLearn

Version 2.0 classroom edition. Whole-class castle-building strategy where optional revision questions earn gold.

## Deploy to Cloudflare

This project is a **Cloudflare Worker with static assets and a SQLite-backed Durable Object**, not a Pages-only site. No Firebase, D1 database, service account or API key is required.

1. Cloudflare Dashboard → Workers & Pages → Create application → connect GitHub.
2. Choose `ianj0710/tower-wars`, production branch `main`, Worker name `tower-wars`, repository root, no build command, deploy command `npx wrangler deploy`.
3. Deploy and open the generated workers.dev address. Test host and join in separate browsers or a private window.
4. Add a custom domain under the Worker's Settings → Domains & Routes → Add → Custom domain: `towerwars.sjclearn.com`.
5. Recommended before inviting pupils: add an encrypted **runtime** secret `HOST_KEY` (teacher-selected private passphrase). The host form then requires it to create rooms; joining and solo demos remain open. Never commit this key.

The Git integration redeploys after main-branch pushes. Existing SJCLearn applications are unaffected.

## Local development

Node 22+ recommended. Run `npm install`, `npm test`, `npm run dev`. Tests cover the pure game engine. Cloudflare and browser integration still require a deployed smoke test.

## Pilot features

- Up to 32 players in one room, no bots in live games. Solo practice uses one gentle simulated rival, with a briefing before the timer starts.
- 5–45 minutes, including a 30-minute preset and Christmas battlefield.
- Questions never interrupt gameplay; correct answers earn gold and streak gems.
- Five castle stages, resource production, construction queue, marketplace, repairs, shields, five attacks, final frenzy.
- Any rival can be targeted, with preparation time, cooldowns, a maximum of two incoming attacks, automatic protection after heavy damage, and an indestructible main castle.
- Teacher lobby, pause/resume/extend/end, spectator link, learning metrics, awards and CSV export.
- Browser-local room credentials enable reconnecting; one saved session per browser. Use separate browsers/profiles for multiple players.
- Starter bank: 30 OCR CS, 30 shared GCSE Business (Eduqas/Edexcel), 30 WJEC AS Business. These are not the full existing SJCLearn banks or validated exam-board-specific sets. Expand public/questions.js.

## Data and operations

Use teacher-approved aliases, not emails or full names. Rooms and data are stored in a SQLite-backed Durable Object and scheduled for deletion six hours after creation. The host can export CSV before expiry. Keep room/spectator credentials private. The public repository exposes starter answers, so this is formative revision, not secure assessment. No school Google sign-in in this pilot.

Version 2 uses authenticated, read-only hibernatable WebSockets for shared room snapshots every four seconds while a game is active, plus immediate notifications for attacks and key teacher actions. Purchases, answers and other commands remain on the validated HTTP API. In a 30-minute game with 32 players, this replaces roughly 26,000 per-player background polling requests with about 450 shared room alarm invocations, plus connections and game actions. This is a theoretical background-request estimate, not a measured billing reduction. HTTP fallback polls at a reduced rate when WebSockets are unavailable; hidden tabs stop background polling and reconnect when visible. Lobby, paused and finished rooms do not run periodic ticks. Monitor Cloudflare usage and load-test before large-scale use; deploy updates outside active matches.

Version 2 adds original lightweight SVG castle, terrain and building artwork, separate Join Game and Create Game screens, student instructions, a contextual next-step guide, clickable building plots, incoming-attack animation and reward feedback. The visual and network changes still need live-browser/Cloudflare testing. Economic values and scoring in public/engine.js are initial playtest settings.

## Initial deployment

Cloudflare Git integration connected to the `main` branch; the Worker name is `tower-wars`.

## Version 2.1 — World Map

The World Map now uses a continuous illustrated landscape rather than individual tile cards. Castle locations are shared across viewers and remain stable regardless of leaderboard order. Health bars sit above castles; names and castle levels appear below. Players can select rivals on the map, fit the map to the viewport, or locate their own castle. Larger classrooms use a scrollable landscape. Waving flags, moving river water, attack trajectories, projectile animations and impact feedback are rendered locally; the existing multiplayer networking and combat rules are unchanged. Reduced-motion preferences are respected. Geometry tests cover all room sizes from 1 to 32. Live visual and multiplayer browser testing remains necessary.

## Version 2.2 — Living Kingdom

Adds resource production rates and per-upgrade forecasts calculated using the same formula as the authoritative engine; resource shortage and unlock explanations; animated lumber, quarry and mine workers, waterwheel, smoke, clouds, wizard effects; floating gold/streak/gem rewards; construction scaffolding, progress and completion feedback; locally illustrated projectiles for all five attack types; castle upgrade, impact and protection effects; a final frenzy clock and staged awards. Sound is optional, muted on first visit, saved on the browser, synthesized using Web Audio and contains no downloaded audio files. All effects are client-side and reduced-motion preferences are honoured; hidden tabs pause visual effects. Existing economy, scoring, cooldowns and WebSocket update intervals are unchanged. New jobs carry a start timestamp for the UI; existing jobs without it still show countdowns. Engine, map and presentation helper tests plus generated-markup smoke checks passed. Live browser appearance, real audio playback and classroom multiplayer/load tests are still needed.

## Version 2.3 — Royal Diplomacy

An SJC-inspired maroon (#641e36) and gold theme replaces the previous green UI chrome; terrain and functional health/resource colours are retained. Six starter quests lead to seven advanced quests, including alliance milestones. Rewards are claimed manually and at most once per player per match. Shared objectives use post-alliance answer counts and both partners' castle levels; completed objectives are preserved even if an alliance ends. Live players need mutual consent, with one active ally or pending request at a time, 60-second invitation expiry and a 30-second bilateral truce after ending an alliance. Gifts transfer (not mint) gold, wood or stone: max 100 per action, 15-second cooldown, and lifetime match caps of 400 gold, 300 wood and 300 stone. No gem transfers. Alliances block mutual attacks on the server and cannot form while attacks between the proposed partners remain in flight. Solo Oakguard can accept alliances and occasionally gift gold. Scores remain individual; Quest Master and Royal Diplomat (resources gifted) awards are added. Late castle upgrades cost 30% (level 4) and 65% (level 5) more; early costs and production rates are unchanged. New costs and quest rewards are pilot balancing decisions and need classroom playtests. Existing WebSocket cadence retained, with immediate broadcasts for diplomacy actions. 21 engine/map/presentation/diplomacy test cases and generated UI smoke checks passed in a simulated environment; live-browser deployment and multiplayer performance are not yet verified.

## Version 2.4 — Expanded Knowledge

The existing Code Fleet and Classroom Tycoon question banks have been imported, combined with the Tower Wars starter questions and deduplicated within each course. The bank now contains 1,370 course-specific entries: OCR Computer Science 525, Eduqas GCSE Business 341, Edexcel GCSE Business 342, WJEC AS Business 90, KS3 Computing (R13) 72. There are 195 original new prompts (253 course entries because 58 GCSE Business questions are mapped to both boards). New prompts include contextual scenarios and independently generated calculation practice. The first question is fresh when a new question exists for the selected topics; subsequent draws preferentially choose unseen fresh questions (70% chance to use the new-only pool while available), with no repeated prompt until the selected bank has been exhausted. Course setup shows question counts for each course and topic. Cached topic pools avoid repeated filtering of the complete bank. The former starter-only AS Business bank is expanded to 90; it is not an imported complete external WJEC bank or a guarantee of full specification coverage. The existing source answers and new questions need teacher subject-review; structural checks are not independent verification of every answer. Start a new room after deployment because saved room question indices and Edexcel topic labels have changed. Existing gameplay, scoring, alliances and WebSocket cadence are unchanged. Regression tests and simulated full-topic question draws passed.

## Version 2.5 — Fairer Warfare

Purchased shields cost 300 gold, absorb one incoming attack, expire after 60 seconds and cannot stack. Royal Protection is separate: a player may launch at the same rival at most once per 60 seconds; at most two attacks may be in flight to any kingdom; at most three launches may target a kingdom in a rolling 60-second window. The third launch activates protection for at least 30 seconds, or until the rolling window permits another attack, whichever is later. Accepted attacks already in flight resolve normally unless a teacher intervenes or the target rebuilds. At zero health the castle drops one level (minimum level 1), returns to full health, retains completed buildings and receives 45 seconds of recovery protection. Castle upgrades and newly inaccessible queued building projects are cancelled and refunded; locked advanced facilities cannot be upgraded or used for attacks until the castle regains the required level. Teacher-only monitoring shows recent and total accepted attacks, attacker breakdowns and rebuilds, and allows 60-second protection with cancellation/refund of incoming attacks. Recovery and teacher protection also disable new offensive attacks by the protected kingdom. Monitoring is not included in pupil or spectator state. Existing award criteria and questions are unchanged. New protection and combat values are pilot balance settings; they do not replace classroom supervision. All 30 regression cases (16,375 assertions) passed in simulated engine tests; live browser and classroom load testing remain outstanding. Start a new room after deployment.
