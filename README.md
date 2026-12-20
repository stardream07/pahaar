# PAHAAR

*Come for the snow. Plan the way home.*

PAHAAR helps people plan a winter holiday in Himachal Pradesh, from choosing a destination to getting home. **Find my perfect getaway** matches a group's interests, pace and budget to up to three regional trips. **Plan my own trip** and **Explore popular itineraries** lead to the same editable day-by-day plan.

**Winter simulation · Sample prices and road reports.** VAAPSI checks the return journey and protects local travel in three modelled corridors. Check actual road access, prices and connections independently. See [planning assumptions and sources](GUIDE.md).

## One road home

[Read the implementation plan](WINTER-PLAN.md) and [follow the narrated demonstration](DEMO.md). The film uses a synthetic voice, English captions and a locally generated score. The AWS SDK demonstration uses a real conditional transaction in DynamoDB Local. Nothing is sent to a speech service.

## Public demo

[Launch PAHAAR](https://stardream07.github.io/pahaar/). This GitHub Pages version runs the same winter engine in the browser. IndexedDB transactions coordinate tabs in the same browser profile. Road notes and simulated saves stay on that device. The weather model requires internet access. The AWS edition below handles shared rooms and conditional writes through DynamoDB.

Run `node build-pages.mjs` to generate the static site, then serve `public-site/` on localhost. The Pages workflow checks the rendered build with Playwright before publishing.

## Run locally

Use Node.js 22. The local server and engine tests need no packages.

```sh
node index.mjs --test
node index.mjs --local
```

Open http://127.0.0.1:3030/ and enter an Indian departure town and a Himachal destination, then choose **Plan my own trip**. To share the simulation across two tabs, copy the full address including the generated hash. Each room keeps its plans in memory until the server stops. A new hash starts a separate room.

## Plan across Himachal Pradesh

Choose **Browse all 175 places** or **Explore popular itineraries** for multi-stop plans. Search by alias and district, select stops, then personalise the route. Open a day's editor to lock, reorder or regenerate stops and fill missing expense categories. My draft uses local browser storage. It is separate from the shared demo room.

The supplied `pahaar-himachal.json` catalogue drives the journal. Place source links identify destinations only. Tags guide suggestions. Manual-only and custom stops require explicit selection. A route drawing is schematic. Check all access, timing, prices and transfers independently.

Simulation coverage is limited to the three pilot round trips by car or shared shuttle, on 25 and 26 December 2026. Other days and routes can be drafted without invented travel times or rates. The Christmas demo uses an isolated room, submits two competing saves, triggers a disruption and waits for confirmation before moving the winner.

## Try the return check

1. Open **Simulation Lab**. Choose Shimla → Dhalli → Kufri. Save 25 December for Family A and select Family B. The final return place is taken even though the morning has room.
2. Switch back to Family A. In Simulation, close the return road. The 16:00 return is affected. Compare 26 December, then confirm the new itinerary.
3. Try Manali → Palchan → Solang or Dalhousie → Lakkar Mandi → Khajjiar. Each has independent traffic, road reports and costs. Reset clears the whole room.

Room rates cover four travellers per room. Local transport covers one car. Meals and the journey to the starting town are excluded. The separate demand replay counts households that could not shift dates.

In Simulation, **Who gets home today?** compares first-come traffic with protected local capacity. Move the slider to test how many of five displaced visitor cars can move to the second day. This example does not edit the shared room.

## Live updates

**Alert me for 2 hours** requests browser permission for the selected pilot route. A fresh snow or low-visibility estimate or a recent community report can trigger an immediate notification. Further alerts follow new reports or a returning weather warning. Stop alerts from the same route. Closing or reloading the tab clears all subscriptions. Background throttling and browser support affect delivery. There is no push service.


Open **Live updates** from the welcome screen or the trip planner. The browser requests current model estimates directly from [Open-Meteo](https://open-meteo.com/) using approximate destination coordinates. This sends the destination and the browser's network address to the provider. Weather refreshes every ten minutes while visible. Missing or stale results are marked. The one-kilometre visibility threshold is a prompt to review conditions, not a driving rule.

The server shares recent first-hand reports across all rooms on a route. Only the selected segment, observation category and server time are recorded in the bulletin. Identical reports are suppressed for ten minutes. Readers refresh every 30 seconds. Report visibility expires after an hour. The bounded record is pruned on the next submission. Restarting the local server clears it. Simulation resets cannot change real reports.

There is no official closure, traffic speed or hotel feed. Observations are unverified and do not authorize travel. The visible itinerary and simulation also monitor matching pilot routes. Weather and unverified reports prompt a review. Only a simulated closure changes simulated capacity. There is no background delivery when the page is closed or hidden. Add authentication, moderation, rate limits and appropriate provider agreements before public operation. Browser tests use a weather fixture and a local-only report.

## Planning the whole journey

Origins accept arbitrary town names across India. The offline suggestions include all 28 states and 8 union territories. The departure town, transfer, individual ticket prices and connection times stay in the local journal. Opening a pilot itinerary checks its destination weather and community reports. Saving a simulation plan shares the budget, aggregate additional expenses and any stay or local transport overrides with the room. Opening a route link shares the relevant locations with the map provider. There is no automatic location tracking.

The group budget combines outward and return quotes, optional station transfers and local costs. Enter fares per person for public transport and per group for taxis. Driving uses either a group total or round-trip kilometres, mileage, fuel price and tolls. Blank costs remain unknown. Connection calculations use IST, even if your device is in a different time zone. The departure you enter is from the Himachal base. Include connections to and from your station or airport.

Reference times and distances come from [Shimla district](https://hpshimla.nic.in/how-to-reach/) and selected [Himachal Tourism](https://himachaltourism.gov.in/) destination tables. Each applicable estimate links to the corresponding page. They are approximate town-to-town figures, applied symmetrically for planning, and can be overridden. No road status, timetable or fare is inferred from them.

In the simulation, one of the vehicles already in each traffic count is a six-seat shuttle. The same conditional save checks both seat pools and protects local vehicle space. A closure or stale report blocks new saves even when seats remain. An unpriced shuttle fare is excluded from the subtotal. The separate Christmas replay never spends the visitor's own simulation capacity.

For a matching Family A plan, the journal compares its route, date, group, transport and both times. Accepting a new date updates both simulated legs in one revision-checked write and then saves the draft locally. An unrelated plan stays separate. A rejected write keeps the original draft date.

## Browser tests

With the local server running, use a second terminal.

```sh
npm install --no-save playwright@1.56.1
npx playwright install chromium
node passage.test.mjs
node visual-audit.mjs
node journal-audit.mjs
node holiday-audit.mjs
node journey-audit.mjs
node audit.mjs
```

The audits capture four widths in screenshots/ and check route changes, reloads, closures, budget limits and offline mode. The journey audit also exercises every catalogue destination at 360 px, tests a missed connection and checks that a full shuttle cannot be oversold.

## AWS

See [the recording guide](DEMO.md) for the submission walkthrough. GitHub Actions runs SAM validation and build, then invokes the handler against DynamoDB Local on port 8000. The persistence job tests concurrent saves, retry behaviour and a closure followed by a confirmed date switch. It uses no cloud credentials and deploys nothing.

The SAM template serves the UI and JSON state endpoint through API Gateway and Lambda. DynamoDB stores one item per room. A conditional transaction checks its revision before replacing both travel legs together. Stale saves return HTTP 409.

Use an isolated demo account with AWS SAM CLI configured. Deployment creates a public endpoint and can incur charges. Anyone with a room link can change its simulation. Use sample data only. Add authentication and limits before sharing beyond a controlled demo.

```sh
sam build
sam deploy --guided
```

Open the Address output. Check a saved room in DynamoDB and its revision in Lambda logs. Remove the test stack with `sam delete` when the records are no longer needed.

## Credits

Built with OpenAI ChatGPT and Codex and original OpenAI-generated winter illustrations. The narration uses [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) with kokoro-onnx. See [submission credits](SUBMISSION.md). DM Sans and Source Serif 4 are loaded through Google Fonts with system fallbacks. Playwright powers the optional browser checks.
