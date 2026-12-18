# PAHAAR

*Come for the snow. Plan the way home.*

PAHAAR checks a family's outbound and return windows together. The model protects at least three of ten places per direction for local journeys. A holiday rush, extra local traffic or a road closure can change the result before departure.

**Winter simulation · Sample prices and road reports.** This is a two-day model for 25–26 December 2026. It does not provide bookings, permits, live advisories or road safety predictions.

## Run locally

Use Node.js 22. The local server and engine tests need no packages.

```sh
node index.mjs --test
node index.mjs --local
```

Open http://127.0.0.1:3030/ and select **Plan my trip**. To share the simulation across two tabs, copy the full address including the generated hash. Each room keeps its plans in memory until the server stops. A new hash starts a separate room.

## Plan across Himachal Pradesh

Choose **Build my own trip** or **Explore popular itineraries**. Search by alias and district, select stops, then personalise the route. Open a day's editor to lock, reorder or regenerate stops and fill missing expense categories. My draft uses local browser storage. It is separate from the shared demo room.

The supplied `pahaar-himachal.json` catalogue drives the journal. Place source links identify destinations only. Tags guide suggestions. Manual-only and custom stops require explicit selection. A route drawing is schematic. Check all access, timing, prices and transfers independently.

Simulation coverage is limited to the three pilot round trips by car, on 25 and 26 December 2026. Other days and routes can be drafted without invented travel times or rates. The Christmas demo uses an isolated room, submits two competing saves, triggers a disruption and waits for confirmation before moving the winner.

## Try the return check

1. Choose Shimla → Dhalli → Kufri. Save 25 December for Family A and select Family B. The final return place is taken even though the morning has room.
2. Switch back to Family A. In Simulation, close the return road. The 16:00 return is affected. Compare 26 December, then confirm the new itinerary.
3. Try Manali → Palchan → Solang or Dalhousie → Lakkar Mandi → Khajjiar. Each has independent traffic, road reports and costs. Reset clears the whole room.

Room rates cover four travellers per room. Local transport covers one car. Meals and the journey to the starting town are excluded. The separate demand replay counts households that could not shift dates.

## Live updates

Open **Live updates** from the welcome screen or the trip planner. The browser requests current model estimates directly from [Open-Meteo](https://open-meteo.com/) using approximate destination coordinates. This sends the destination and the browser's network address to the provider. Weather refreshes every ten minutes while visible. Missing or stale results are marked. The one-kilometre visibility threshold is a prompt to review conditions, not a driving rule.

The server shares recent first-hand reports across all rooms on a route. Only the selected segment, observation category and server time are recorded in the bulletin. Identical reports are suppressed for ten minutes. Readers refresh every 30 seconds. Report visibility expires after an hour. The bounded record is pruned on the next submission. Restarting the local server clears it. Simulation resets cannot change real reports.

There is no official closure, traffic speed or hotel feed. Observations are unverified and do not authorize travel. The alerts work in the open live view. Add authentication, moderation, rate limits and appropriate provider agreements before public operation. Browser tests use a weather fixture and a local-only report.

## Browser tests

With the local server running, use a second terminal.

```sh
npm install --no-save playwright@1.56.1
npx playwright install chromium
node journal-audit.mjs
node audit.mjs
```

The audit captures four widths in screenshots/ and checks route changes, reloads, closures, budget limits and offline mode.

## AWS

The SAM template serves the UI and JSON state endpoint through API Gateway and Lambda. DynamoDB stores one item per room. A conditional transaction checks its revision before replacing both travel legs together. Stale saves return HTTP 409.

Use an isolated demo account with AWS SAM CLI configured. Deployment creates a public endpoint and can incur charges. Anyone with a room link can change its simulation. Use sample data only. Add authentication and limits before sharing beyond a controlled demo.

```sh
sam build
sam deploy --guided
```

Open the Address output. Check a saved room in DynamoDB and its revision in Lambda logs. Remove the test stack with `sam delete` when the records are no longer needed.

## Credits

Built with OpenAI Codex and original OpenAI-generated winter illustrations. DM Sans and Source Serif 4 are loaded through Google Fonts with system fallbacks. Playwright powers the optional browser checks.
