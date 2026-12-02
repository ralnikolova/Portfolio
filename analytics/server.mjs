import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const port = Number(process.env.PORT ?? 8787);
const host = process.env.HOST ?? '127.0.0.1';
const portfolio = new URL(process.env.PORTFOLIO_URL ?? `http://${host}:${port}/`);
const key = process.env.ANALYTICS_KEY;
if (!key || key.length < 24) throw new Error('Set ANALYTICS_KEY to a secret of at least 24 characters.');
const assets = await realpath(new URL('../dist/', import.meta.url));
const dashboard = await readFile(new URL('./dashboard.html', import.meta.url));
const db = new DatabaseSync(process.env.ANALYTICS_DB ?? 'portfolio-analytics.sqlite');
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS opening_totals (
    hour INTEGER PRIMARY KEY,
    total INTEGER NOT NULL
  );
`);
const hourMs = 3_600_000;
const retentionMs = 90 * 24 * hourMs;
const increment = db.prepare(`
  INSERT INTO opening_totals VALUES (?, 1)
  ON CONFLICT(hour) DO UPDATE SET total = total + 1
`);
const prune = db.prepare('DELETE FROM opening_totals WHERE hour < ?');

function reply(res, status, value, headers = {}) {
  res.writeHead(status, { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(value);
}

function authorized(req) {
  const claimed = Buffer.from(req.headers.authorization ?? '');
  const expected = Buffer.from(`Bearer ${key}`);
  return claimed.length === expected.length && timingSafeEqual(claimed, expected);
}

const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.ttf': 'font/ttf', '.pdf': 'application/pdf',
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/events') {
      const cors = req.headers.origin === portfolio.origin;
      if (!cors || !['POST', 'OPTIONS'].includes(req.method)) return reply(res, 403);
      const headers = {
        'Access-Control-Allow-Origin': portfolio.origin, Vary: 'Origin',
        'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type',
      };
      if (req.method === 'OPTIONS') return reply(res, 204, undefined, headers);
      if (req.headers['content-length'] && req.headers['content-length'] !== '0') return reply(res, 400, undefined, headers);
      increment.run(Math.floor(Date.now() / hourMs) * hourMs);
      return reply(res, 204, undefined, headers);
    }
    if (!['GET', 'HEAD'].includes(req.method)) return reply(res, 405);
    if (url.pathname === '/history') {
      if (!authorized(req)) return reply(res, 401);
      prune.run(Date.now() - retentionMs);
      const buckets = db.prepare('SELECT hour, total FROM opening_totals ORDER BY hour DESC').all();
      return reply(res, 200, JSON.stringify({
        total: buckets.reduce((sum, bucket) => sum + bucket.total, 0), buckets,
      }), { 'Content-Type': 'application/json' });
    }
    if (url.pathname === '/stats/' || url.pathname === '/stats') {
      const content = dashboard.toString().replace('<!-- PORTFOLIO_URL -->',
        `<meta name="portfolio-url" content="${portfolio.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}">`);
      return reply(res, 200, req.method === 'HEAD' ? undefined : content, {
        'Content-Type': mime['.html'], 'X-Robots-Tag': 'noindex, nofollow',
        'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      });
    }
    if (process.env.SERVE_PORTFOLIO === '0') return reply(res, 404);
    const path = resolve(assets, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    if (!path.startsWith(assets + sep) || !mime[extname(path)]) return reply(res, 404);
    const file = await realpath(path).catch(() => null);
    if (!file?.startsWith(assets + sep)) return reply(res, 404);
    const content = await readFile(file).catch(() => null);
    return content ? reply(res, 200, req.method === 'HEAD' ? undefined : content, { 'Content-Type': mime[extname(file)] }) : reply(res, 404);
  } catch {
    if (!res.headersSent) reply(res, 500);
  }
}).listen(port, host, () => process.stdout.write(`Analytics listening on http://${host}:${port}/stats/\n`));

prune.run(Date.now() - retentionMs);
setInterval(() => prune.run(Date.now() - retentionMs), 24 * hourMs).unref();
