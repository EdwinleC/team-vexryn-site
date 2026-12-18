# Team Vexryn 

Added:
- Real browser-based match countdown
- Highlight Vault
- Player leaderboard
- Interactive player setups
- Random subtle lightning pulse
- Custom Vexryn cursor
- Piesang replaces Woke

## Important edits

### Next match date
Open `script.js` and change:

`const NEXT_MATCH = "2026-10-01T20:00:00+02:00";`

### Player setups
Open `script.js` and edit the `playerSetups` object.

### Leaderboard
Open `index.html`, search for `PLAYER LEADERBOARD`, and replace the `—` values.

### Highlight Vault
The three cards are currently placeholders. Replace them with your chosen Twitch/YouTube clips when ready.

Upload all files/folders to the root of your GitHub Pages repo.

## Player stats relay
The site uses a Cloudflare Worker for Leetify because the upstream API now requires a key. Deploy `worker.mjs` as a module Worker on the Free plan. Add encrypted secret `LEETIFY_API_KEY` in its settings, not in code. Set `STATS_ENDPOINT` in script.js to its public HTTPS /stats route. Never commit API responses or credentials. The fixed roster cache expires after 30 minutes (one minute on errors). Run `node --test worker.test.mjs` for mocked tests. No permanent stats storage.
