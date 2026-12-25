# GhostCost

[Open the app](https://misterantoniochow-gif.github.io/ghostcost/) · [Example price tag](tag.png)

Would you delay your trip by four months for a new phone? GhostCost turns a sticker price into a receipt for your time. Compare buying now, choosing an alternative and waiting until you have funded a savings goal.

## One-minute walkthrough

1. Try the sample phone. At $20 per hour, $900 plus $10 a month in extras costs 51 hours of work in year one.
2. Select **Alternative**. The $480 option cuts the delay from four months to two.
3. Select **Wait**. The trip is funded in four months. The original phone comes afterward.
4. Move **Set a limit** to two months. The most you can spend up front is $580 under these assumptions. Try adding one cent.
5. Choose **Scan price tag** to try the example or a photo. Confirm a number before using it.

## Motion controls

The ghost and coins are procedural meshes rendered with a locally bundled copy of Three.js. Tap the ghost or change the sample to spin it. Browsers without WebGL show an illustrated ghost. The price tag follows the selected purchase. Use the pause button in the header to stop motion. The app follows your system’s reduced-motion setting and suspends the scene when it leaves the viewport.

## Model

Use after-tax prices in one currency. Switching currency changes the display unit only. Inputs are converted to integer cents. Both items have the same monthly extras. The full first-year cost is reserved upfront, with no credit, interest, taxes beyond the supplied prices or resale value. Savings contributions arrive monthly starting next month.

- First-year reserve = sticker price + 12 × monthly extras.
- Work hours = reserve ÷ net hourly pay.
- Base months = max(0, ceiling((goal − saved) ÷ monthly savings)).
- Months to fund both = max(0, ceiling((goal + reserve − saved) ÷ monthly savings)).
- Sticker ceiling = saved + (base months + allowed delay) × monthly savings − goal − 12 × monthly extras.

A negative ceiling means that even the extras exceed the available budget. If the reserve exceeds today's savings, the receipt shows the funding gap. Waiting changes which goal is funded first. These are illustrations, not financial advice.

## Development

Serve with `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/. Run `node --test test.mjs` on Node 20+. No build step, account, bank connection or API key.

GitHub Pages serves static files. Input amounts and images stay in browser memory. A local Tesseract.js worker reads the image. OCR can confuse model numbers and prices, especially with comma decimals, so confirm the value manually. No currency conversion or live pricing.

## Credits

Created for the Global FinTech Innovation Challenge 2026. OpenAI Codex assisted with the concept, implementation, tests, deployment and presentation. The calculator, interface and sample data were created for GhostCost. The browser OCR dependency files are also used in ScamLens. See [third-party notices](vendor/NOTICE.md). No ScamLens classifier or chat analysis is used.
