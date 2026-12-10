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
