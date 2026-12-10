#!/usr/bin/env node
// Japanese demo data: sends 29 events of 5 Japanese types through the public API
// (POST /v1/events), waits until the consumer has stored them, and prints the
// summary. Used for docs/dashboard.ja.png.
//
//   閲覧 12, カート追加 7, 購入 5, 会員登録 3, レビュー投稿 2
//
// For a screenshot with Japanese data only, start from an empty database:
//   docker compose down -v && docker compose up -d
//   node scripts/seed-japanese-demo.mjs
//
// Options: API_URL (default http://localhost:8080), --dry-run (print, do not send).
// Node, not bash or PowerShell: Git Bash and Windows PowerShell 5.1 re-encode
// Japanese command-line text, so the events would arrive as "??".
// Needs Node.js 20 or newer (built-in fetch), no packages.

import { randomUUID } from 'node:crypto';

const API_URL = process.env.API_URL || 'http://localhost:8080';
const DRY_RUN = process.argv.includes('--dry-run');

const stores = ['渋谷', '新宿', '梅田', '京都', '博多'];
const items = [['抹茶ラテ', 580], ['ほうじ茶ラテ', 560], ['桜餅', 320], ['抹茶パフェ', 1280], ['どら焼き', 240]];
const pick = (list, i) => list[i % list.length];

// Payload for the i-th event of each type.
const payloads = {
  閲覧: (i) => ({ ページ: pick(['/メニュー', '/季節限定', '/店舗一覧'], i), 店舗: pick(stores, i) }),
  カート追加: (i) => ({ 商品: pick(items, i)[0], 数量: 1 + (i % 2) }),
  購入: (i) => ({ 商品: pick(items, i)[0], 店舗: pick(stores, i + 1), 金額: pick(items, i)[1] }),
  会員登録: (i) => ({ 経路: pick(['LINE', 'メール', 'Apple ID'], i), 地域: pick(['東京都', '大阪府', '福岡県'], i) }),
  レビュー投稿: (i) => ({ 商品: pick(items, i)[0], 評価: 5 - (i % 2), コメント: pick(['とてもおいしいです', 'また来ます'], i) }),
};
const counts = { 閲覧: 12, カート追加: 7, 購入: 5, 会員登録: 3, レビュー投稿: 2 };

/** All events, with the types interleaved the way real traffic arrives. */
function buildEvents() {
  const events = [];
  const rounds = Math.max(...Object.values(counts));
  for (let round = 0; round < rounds; round++) {
    for (const [type, n] of Object.entries(counts)) {
      if (round < n) events.push({ event_id: randomUUID(), event_type: type, payload: payloads[type](round) });
    }
  }
  return events;
}

async function getJSON(path) {
  const res = await fetch(API_URL + path);
  if (!res.ok) throw new Error(`GET ${path}: HTTP ${res.status}`);
  return res.json();
}

async function send(event) {
  const res = await fetch(`${API_URL}/v1/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(event),
  });
  if (res.status !== 202) throw new Error(`${event.event_type}: HTTP ${res.status} ${await res.text()}`);
}

/** Poll the summary until `want` events are stored (the consumer is asynchronous). */
async function waitForTotal(want, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const summary = await getJSON('/v1/analytics/summary');
    if (summary.total_events >= want) return summary;
    if (Date.now() > deadline) throw new Error(`only ${summary.total_events} of ${want} events stored after ${timeoutMs / 1000} s`);
    await new Promise((r) => setTimeout(r, 1000));
  }
}

async function main() {
  const events = buildEvents();
  if (DRY_RUN) {
    for (const e of events) console.log(e.event_type, JSON.stringify(e.payload));
    console.log(`dry run: ${events.length} events, nothing sent`);
    return;
  }
  const before = (await getJSON('/v1/analytics/summary')).total_events;
  if (before > 0) console.log(`note: the database already has ${before} events; the charts will mix them in`);

  for (const e of events) {
    await send(e);
    await new Promise((r) => setTimeout(r, 120)); // distinct received_at, in send order
  }
  console.log(`accepted ${events.length} of ${events.length} (202)`);

  const summary = await waitForTotal(before + events.length);
  console.log(`stored: total ${summary.total_events}, today ${summary.today_events} (${summary.timezone}), types ${summary.top_types.join(', ')}`);
  console.log('PASS: open http://localhost:3000 and choose 日本語');
}

main().catch((err) => {
  console.error(`FAIL: ${err.message} (is the stack running at ${API_URL}? docker compose up -d)`);
  process.exit(1);
});
