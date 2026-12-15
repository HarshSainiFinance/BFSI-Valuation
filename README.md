# BFSI Lens

*Valuation and insight across Indian financials.*

Live at https://harshsainifinance.github.io/BFSI-Valuation/

BFSI Lens is an interactive valuation tool for 38 Indian financial stocks in six sectors: private banks, PSU banks, NBFCs, life insurance, capital markets and market infrastructure. Everything (data, charts, logic) is inside one file, `index.html`, with no server and no build step.

## Put it on GitHub Pages
1. Create a new repository on GitHub (it can be public or private with Pages enabled).
2. Upload `index.html` (and this README) to the root of the default branch.
3. Go to **Settings → Pages**, set **Source** to "Deploy from a branch", pick the default branch and `/ (root)`, and save.
4. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

To update, replace `index.html` with a newer version and commit. Pages redeploys automatically.

## Data
- Prices and financials are embedded and refreshed at end of day. The "last updated" line in the footer shows the date.
- Sources: Screener.in (financials, prices), Digrin (monthly price history), NSE (index levels), and published Q2 FY27 results coverage for sector metrics. The Sources section on the page lists them.
- Bear, base and bull assumptions are starting assumptions in BFSI Lens, not brokerage estimates. Every one can be edited in the page, and edits are saved in your browser.

## Automatic end-of-day refresh
`.github/workflows/refresh.yml` runs on weekdays at 5:15 PM IST (and again at 7:45 PM IST). It runs `scripts/refresh.py`, which reads each company's latest price, day change and price date from Screener.in and the NSE daily index file, rebuilds `index.html` with `scripts/build.py`, and commits the result. You can also run it by hand from the **Actions** tab ("Run workflow"). If a source can't be read, the previous values are kept.

Financials (quarterly results, P&L, balance sheet, sector KPIs) live in `src/` and `src/raw/` and are updated after each results season.

The earnings surprise tracker reads `src/surprise.js`: one entry per company and quarter with the actual figure, the published pre-result estimate and a source link. After each results season, add the new quarter label to `ESQ` and the new entries, then run `python scripts/build.py`.

The concall summary section and the "Results PPT" button read `src/concall.js`: one entry per company with the latest call's tone, highlights, guidance, analyst Q&A, risks, and links to the results presentation, transcript and recording. Update it after each results season and run `python scripts/build.py`.

## Layout
- `index.html`: the built page that GitHub Pages serves
- `src/`: page parts (`head3.html`, `body3.html`, `app3.js`) and data (`data1.js`, `data2.js`, `px.js`, `src/raw/*.txt`)
- `scripts/build.py`: rebuilds `index.html` from `src/`
- `scripts/refresh.py`: the end-of-day data refresh

## About live prices
A static page on GitHub Pages can't pull live NSE prices by itself: NSE, BSE and Screener don't allow other websites to read their data from a browser (CORS), and free quote APIs that do allow it need an API key that would be visible to every visitor. That's why this repository uses the scheduled end-of-day refresh above instead.

Not investment advice.
