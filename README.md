# DreamBill

Estimate the monthly take-home amount needed for a dream lifestyle. Adjust housing, transport, trips, everyday spending and savings, then export a personalised Story PNG.

## Run locally

From the repository root run `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/. No build step, API keys or database are required.

## Deploy

Serve the repository root with a static HTTPS host. Keep the fonts, licences, scripts and images alongside index.html. HTTPS enables supported browsers to use the system share sheet and clipboard.

## Test

Run these commands with Python 3 and a UTF-8 environment.

    python -m pip install playwright pillow
    python -m playwright install chromium
    python tests/smoke.py

The test starts an isolated local server, exercises the calculator, checks responsive layouts and verifies all three PNG downloads.

## Edit

- app.js contains the illustrative presets, calculation logic and interface.
- story.js draws the Story templates and handles sharing.
- rig.js animates the character.
- style.css and fonts.css define the layout and local typography.

Amounts are illustrative. Income and calculator entries stay in browser memory. Reloading resets the form.
