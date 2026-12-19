# One road home · PAHAAR implementation plan

## Why we chose this

Growing up in a hill station, I saw two versions of the same snow day. A family travelling up wanted an affordable chance to see the snow. Someone living there needed the road to get home. Around Shimla the queue, the room rate and the condition of the return road can change the entire decision. By the time a family joins that queue, it is hard to change their plan.

**The decision we want to improve is whether to go today, shift to tomorrow, change how we travel or wait for confirmation.** Make the trade-off visible while the family still has a choice.

## Build and acceptance criteria

| Phase | Work | What proves it works |
| --- | --- | --- |
| 1 · Protect the return | Keep one revision for both travel legs. Check capacity per route, direction and time. Hold at least three of ten places for local journeys in the demonstration. | Submit conflicting saves from the same revision. Expect one success, one conflict, one record and an unchanged revision on retry. Check a stale report blocks a new save. |
| 2 · Start at home | Keep departure free-text across India, with suggestions. Use the Himachal catalogue, aliases, editable presets, access preferences and custom stops. Separate the cost of reaching the base from the local day. | Exercise all 175 destinations, an unlisted village, multi-day edits and a missed connection. Restore the same draft after a reload. An unknown quote never becomes a zero fare. |
| 3 · Lead with VAAPSI | Put the group estimate beside the return window. Trace both directions through Dhalli. Show the time, source, local reserve and missing evidence. | At 1440, 1024, 390 and 360 pixels, the route labels remain legible. A closure breaks the line, adds a stop symbol and names the affected stretch. An expired report changes the answer to unconfirmed. |
| 4 · Make alternatives voluntary | Keep 25 December on file while comparing 26 December. Recheck the budget, room revision, return and onward connection. | With sample prices of ₹7,400 and ₹5,900, the saving is ₹1,500. Reject a concurrent switch and verify the original draft remains. After explicit confirmation, both legs move to the 26th. |
| 5 · Show the local impact | Compare first arrival order with a resident reserve. Distinguish local vehicles, visitors and vacant places by shape and text. Keep this experiment separate from the individual trip. | With 12 visitor and 3 local cars, a ten-place window first admits 10 visitors. With a reserve it admits 7 visitors and 3 locals. Shift zero to five visitors to the next day and verify unresolved demand falls from 5 to 0. |
| 6 · Record evidence | Narrate the founder's perspective. Record actual browser interactions, the two HTTP responses and a consistent DynamoDB Local read. Identify the weather sample. Time captions and the music mix to the recorded actions. | Decode the MP4 and verify stereo audio, intelligible names, running time under three minutes, no clipped text and a visible AWS demonstration. Include captions, source, credits and writeup in the private package. |

## Rehearsal order

1. **The first snow.** Start with the summit. Move to the bus. Give each traveller one question. Let the audience see the same road from both perspectives.
2. **The family's choice.** Enter Delhi and Kufri, four travellers and ₹8,000. Show the unknown expenses and how arrival at the base changes the start time.
3. **The return.** Compare two places going up with one coming back. A weather estimate can prompt a recheck. Only a simulated road report interrupts a segment.
4. **The race.** Two requests compete for the same last place. Show the observed HTTP results and stored journey from the isolated table.
5. **The change.** Close the return stretch. Pause at the two prices. Confirm the date and watch the line reconnect.
6. **The people who live here.** Move five visitor cars one by one. End on the lights in the hillside homes.

## What to test with real travellers next

- Ask a family to explain which costs are still missing, whether they can return, and what they would do if the report were stale. Observe the first action they take without prompting.
- Ask residents and local operators whether a fixed reserve captures their peak travel needs. The demonstration's three places are a modelling assumption. Avoid asserting any reduction in real congestion.
- Before a live pilot, obtain authorised road reports, publishing rights, timestamps and expiry rules. Authenticate reporters, moderate observations and measure false alarms. Require explicit source attribution for every real closure.
- Track the fraction of flexible travellers who voluntarily change a date, the share who correctly identify an uncertain return, and how many local journeys remain unresolved in each simulated window. Label the denominators and keep modelled and field results separate.

## Private release gate

The AWS SDK runs against DynamoDB Local. SAM validates and builds the cloud template. No hosted deployment, public access, hotel inventory, travel permit or road clearance is claimed. Keep the repo and recording private until the owner explicitly authorises publication.
