# PAHAAR | Come for the snow. Plan the way home.

## Winter Hacks submission

I grew up in a hill station. When it snows, a visitor asks, “Where can we see it?” Someone on the bus home asks, “Will I get back tonight?” Around Shimla, queues build, rooms get expensive and one icy stretch can interrupt the journey into upper Himachal. We built PAHAAR to give families a reason to shift their trip before they join the queue.

Travellers can start anywhere in India, browse 175 places across all 12 districts of Himachal Pradesh or get a shortlist based on their budget, dates and interests. Friends chasing snow and photographs get a different plan from a couple looking for quiet villages. Each itinerary includes rest, meals, local activities and a journey home. Missing prices stay visible.

For a family from Delhi, getting back to Shimla after Kufri is only part of the journey. VAAPSI checks both directions on three simulated corridors and protects space for residents. If the return closes, travellers can replace the outing, change dates or spend a day at their stay. They see the costs before they decide. Replacing an outing preserves other days.

In the Christmas demonstration, two families compete for the final return place. Only one round trip is saved. A simulated closure then interrupts the return before Dhalli. The family can compare ₹7,400 on 25 December with ₹5,900 on 26 December for the same local car and one night's stay. Only their confirmation moves both legs. A separate interactive comparison shows who gets home as visitors voluntarily change dates.

We used the AWS SDK for JavaScript and DynamoDB Local to test our Lambda handler. A conditional transaction checks the trip revision and saves both directions together. The recording shows the two actual responses and reads the saved plan back from DynamoDB Local. AWS SAM validates and builds the API Gateway, Lambda and DynamoDB template. The demo runs locally.

Weather estimates from Open-Meteo and unverified community reports prompt travellers to check conditions. The recording uses a weather fixture. No road clearance, bookings, permits or safety guarantees are implied. Routes without sufficient data are marked “Needs confirmation”.

## Credits and disclosure

We used OpenAI ChatGPT and Codex for planning, programming, tests, writing and the recording workflow, and OpenAI image generation for original landscape artwork. The narrator reads our first-person story using the synthetic af_heart voice from [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) with [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx). The original instrumental score is synthesised by score.mjs. Place and map references are in pahaar-himachal.json and GUIDE.md, including © OpenStreetMap contributors (ODbL). Weather data is attributed to [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Fonts are DM Sans and Source Serif 4 from Google Fonts. Playwright controls the browser and FFmpeg encodes the demo.

## YouTube details

**Title**  
PAHAAR | Can we get home after the snow? | AWS Winter Hacks 2026

**Description**  
Two families, one return slot, and a mountain road that closes before evening. See how PAHAAR plans a winter trip across Himachal Pradesh while protecting room for residents. Built with the AWS SDK for JavaScript, DynamoDB Local and AWS SAM.

Winter simulation · Sample prices and road reports. The weather demonstration uses sample data.  
Repository https://github.com/stardream07/pahaar
