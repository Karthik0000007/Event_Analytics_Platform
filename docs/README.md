# docs: images used by the main README

The READMEs show the images below. Capture them after running the stack with `docker compose up --build`.

| File | Status | What to capture |
|---|---|---|
| `dashboard.png` | in use (README.md) | http://localhost:3000 Dashboard page after sending a few test events (stats cards and charts visible) |
| `dlq.png` | in use | http://localhost:3000/dlq after pressing "Send bad event" on the Events page, with one row expanded |
| `outage-demo.gif` | not recorded yet | A terminal recording of `scripts/demo-db-outage.ps1` (or `.sh`) from start to the `PASS` line |
| `dashboard.ja.png` | in use (README.ja.md) | The Dashboard with the UI switched to 日本語, with Japanese data only: `docker compose down -v && docker compose up -d`, then `node scripts/seed-japanese-demo.mjs`. Viewport 1440 x 1340, time zone Asia/Tokyo |

After recording a file that is not in use yet, add it to the READMEs:

- `outage-demo.gif`: add `![Database outage demo](docs/outage-demo.gif)` under the screenshots in `README.md`, and `![データベース障害のデモ](docs/outage-demo.gif)` in `README.ja.md`.

Tips: keep the GIF under about 10 MB (ScreenToGif on Windows works well), and crop the browser to the page content.
