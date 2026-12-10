# Tower Wars — SJCLearn

Version 1.0 classroom pilot. Whole-class castle-building strategy where optional revision questions earn gold.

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

- Up to 32 players in one room, no bots in live games. Solo demo uses three simulated rivals.
- 5–45 minutes, including a 30-minute preset and Christmas battlefield.
- Questions never interrupt gameplay; correct answers earn gold and streak gems.
- Five castle stages, resource production, construction queue, marketplace, repairs, shields, five attacks, final frenzy.
- Any rival can be targeted, with preparation time, cooldowns, a maximum of two incoming attacks, automatic protection after heavy damage, and an indestructible main castle.
- Teacher lobby, pause/resume/extend/end, spectator link, learning metrics, awards and CSV export.
- Browser-local room credentials enable reconnecting; one saved session per browser. Use separate browsers/profiles for multiple players.
- Starter bank: 30 OCR CS, 30 shared GCSE Business (Eduqas/Edexcel), 30 WJEC AS Business. These are not the full existing SJCLearn banks or validated exam-board-specific sets. Expand public/questions.js.

## Data and operations

Use teacher-approved aliases, not emails or full names. Rooms and data are stored in a SQLite-backed Durable Object and scheduled for deletion six hours after creation. The host can export CSV before expiry. Keep room/spectator credentials private. The public repository exposes starter answers, so this is formative revision, not secure assessment. No school Google sign-in in this pilot.

Snapshots are polled approximately every 2.2 seconds. A 32-player 30-minute game generates roughly 26,000 polling requests before extra actions. Monitor Cloudflare usage and conduct load testing before large-scale use. Configure rate limits as appropriate. Deploy updates outside active matches.

Castle artwork is lightweight original SVG; incoming attacks are indicated on the map rather than fully animated projectiles. Economic values and scoring in public/engine.js are initial playtest settings.

## Initial deployment

Cloudflare Git integration connected to the `main` branch; the Worker name is `tower-wars`.
