# Portfolio analytics

The portfolio and the dashboard have separate entry points. The existing GitHub Pages deployment publishes the static files in `dist/`. The analytics service needs Node.js 24+ and persistent storage for its SQLite database.

## Local preview

Run from the repository root in a terminal:

```sh
ANALYTICS_KEY="$(openssl rand -hex 24)"
printf '%s\n' "$ANALYTICS_KEY"
export ANALYTICS_KEY
ANALYTICS_DB=/tmp/ralitsageroeva-analytics.sqlite node analytics/server.mjs
```

Open [the dashboard](http://127.0.0.1:8787/stats/) with the key shown in your terminal. Open [the test portfolio](http://127.0.0.1:8787/) to test the opening counter.

## Production

1. Run `node analytics/server.mjs` on a Node.js host with HTTPS and a persistent volume. Set `PORTFOLIO_URL=https://ralitsageroeva.com/`, `SERVE_PORTFOLIO=0`, `ANALYTICS_DB` to a database path on that volume, and `ANALYTICS_KEY` to a long randomly generated secret in the hosting environment. Set `HOST` and `PORT` to the values required by the host or reverse proxy.
2. Before the analytics script in the `<head>` of both `dist/index.html` and `dist/projects/index.html`, add a `<meta name="portfolio-analytics" content="https://YOUR-ANALYTICS-HOST/events">` with the deployed HTTPS endpoint. Deploy those files through the existing GitHub Pages workflow.
3. Open `https://YOUR-ANALYTICS-HOST/stats/`. Use the owner-exclusion link on each browser profile you use to view the public portfolio.

The application stores only the hourly counter for openings. It does not collect identifiers, IP addresses, referrers, click history, or time on site in the database. Reloads and ordinary navigation between portfolio pages are excluded. The owner exclusion is stored in the browser profile where it is enabled. Counts are kept for 90 days. The production host may maintain its own request logs.
