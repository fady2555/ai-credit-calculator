# Render Budget | FM Studio

A small, offline-first tool for estimating what a usable AI-video shot actually costs, including retries. Built with plain HTML, CSS and JavaScript; no API key, build command or backend required.

## Run it

Open **index.html** in a modern browser, or run `python3 -m http.server 8000` in this folder and visit `http://localhost:8000`. The sample is fictional and does not represent vendor pricing.

1. Add each shot's usable duration, total attempts and per-second generation cost.
2. Choose a currency label, then enter post-production and contingency.
3. Read the generation spend, project total, and price per usable second. Download a CSV for the production sheet.

**Example:** A 5-second render with 3 attempts at USD 0.20 per second costs USD 3.00 before post-production and contingency. The app assumes all attempts render the full shot duration; use separate estimates if your provider bills retries differently.

Inputs are kept in local browser storage where supported. No analytics, network requests or account access. Currency selection does not convert amounts.

## Tests

Run `node app.test.js` to check the demo totals, zero-duration handling, input validation and CSV escaping.

## Files

- `index.html`: accessible form and result layout
- `style.css`: responsive interface
- `app.js`: calculations, browser storage and CSV export
- `app.test.js`: dependency-free regression checks
