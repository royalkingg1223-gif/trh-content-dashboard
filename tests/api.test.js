import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDatabase, getSetting } from '../src/db.js';
import { seedIfEmpty } from '../src/seed.js';
import { createServer, sanitizeHttpUrl } from '../src/server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '..', 'public');

async function startTestApp() {
  const db = createDatabase(':memory:');
  seedIfEmpty(db);
  const server = createServer({ db, publicDir });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    db,
    baseUrl,
    close: () =>
      new Promise((resolve) => {
        server.close(() => {
          db.close();
          resolve();
        });
      })
  };
}

test('seed models 4 departments, 16 accounts, 100 reels & 16 long videos per month', async () => {
  const app = await startTestApp();
  try {
    const res = await fetch(`${app.baseUrl}/api/dashboard?month=2026-11`);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.departments.length, 4);
    assert.equal(data.accounts.length, 16);
    assert.equal('webhookPath' in data.org, false);
    assert.ok(data.accounts.every((a) => !('automation_method' in a)));
    assert.ok(data.items.every((i) => !('bot_notes' in i) && !('automation_method' in i)));

    // Verify zero internal agency/ML terms leak in public dashboard JSON values
    const publicJsonText = JSON.stringify(data);
    assert.equal(/\b(grok|bot|webhook|api|ml|automation|scraper|sample|preview)\b/i.test(publicJsonText), false);

    const adminData = await (await fetch(`${app.baseUrl}/api/dashboard?scope=admin&month=2026-11`)).json();
    assert.equal(adminData.org.webhookPath, '/api/webhooks/grok-bot');
    assert.ok(adminData.accounts.every((a) => Boolean(a.automation_method)));
    assert.equal(data.summary.totalReelsTarget, 100);
    assert.equal(data.summary.totalReelsPosted, 100);
    assert.equal(data.summary.totalLongTarget, 16);
    assert.equal(data.summary.totalLongPosted, 16);

    for (const dept of data.departments) {
      assert.equal(dept.reels.posted, 25);
      assert.equal(dept.longVideos.posted, 4);
      assert.equal(dept.longVideos.weeklySlots.length, 4);
      assert.ok(dept.longVideos.weeklySlots.every((s) => s.status === 'posted' && s.postedUrl));
    }
  } finally {
    await app.close();
  }
});

test('Grok Bot webhook enforces auth, reflects real link with 0 ML tokens, and logs event', async () => {
  const app = await startTestApp();
  try {
    const secret = getSetting(app.db, 'webhook_secret');
    assert.ok(secret);

    // Pick a queued item from Dec 2026
    const dashBefore = await (await fetch(`${app.baseUrl}/api/dashboard?month=2026-12`)).json();
    const target = dashBefore.opsQueue.find((i) => i.status === 'queued' || i.status === 'scheduled');
    assert.ok(target);

    // Reject unauthorized webhook
    const badRes = await fetch(`${app.baseUrl}/api/webhooks/grok-bot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-webhook-secret': 'wrong-secret' },
      body: JSON.stringify({ content_id: target.id, status: 'posted', posted_url: 'https://www.instagram.com/reel/abc/' })
    });
    assert.equal(badRes.status, 401);

    // Reject unsafe javascript: URL
    const xssRes = await fetch(`${app.baseUrl}/api/webhooks/grok-bot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-webhook-secret': secret },
      body: JSON.stringify({ content_id: target.id, status: 'posted', posted_url: 'javascript:alert(1)' })
    });
    assert.equal(xssRes.status, 400);

    // Valid post update
    const realUrl = 'https://www.instagram.com/reel/TRH_REAL_9981/';
    const okRes = await fetch(`${app.baseUrl}/api/webhooks/grok-bot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-webhook-secret': secret },
      body: JSON.stringify({ content_id: target.id, status: 'posted', posted_url: realUrl })
    });
    assert.equal(okRes.status, 200);
    const updated = await okRes.json();
    assert.equal(updated.ok, true);
    assert.equal(updated.ml_tokens_used, 0);
    assert.equal(updated.item.status, 'posted');
    assert.equal(updated.item.posted_url, realUrl);

    // Verify audit log updated
    const cfg = await (await fetch(`${app.baseUrl}/api/agency/config`)).json();
    assert.ok(cfg.logs.some((l) => l.content_id === target.id && l.posted_url === realUrl));
  } finally {
    await app.close();
  }
});

test('Grok Bot webhook supports account_id + scheduled_date matching and YouTube video_id expansion', async () => {
  const app = await startTestApp();
  try {
    const secret = getSetting(app.db, 'webhook_secret');
    const dash = await (await fetch(`${app.baseUrl}/api/dashboard?month=2026-12`)).json();
    const ytLong = dash.opsQueue.find((i) => i.platform === 'youtube' && i.format === 'long_video');
    assert.ok(ytLong);

    const scheduledDate = ytLong.scheduled_at.slice(0, 10);
    const res = await fetch(`${app.baseUrl}/api/webhooks/grok-bot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-webhook-secret': secret },
      body: JSON.stringify({
        account_id: ytLong.account_id,
        scheduled_date: scheduledDate,
        status: 'posted',
        video_id: 'dQw4w9WgXcQ'
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.item.id, ytLong.id);
    assert.equal(data.item.posted_url, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  } finally {
    await app.close();
  }
});

test('CRUD, CSV export formula neutralization, and static asset serving work properly', async () => {
  const app = await startTestApp();
  try {
    // Create item with formula-like prefix to verify CSV neutralization
    const createRes = await fetch(`${app.baseUrl}/api/content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: '=HYPERLINK("http://evil") Test Topic',
        account_id: 'orthopedic-ig-dept',
        format: 'reel',
        scheduled_at: '2026-12-15T18:30:00+05:30',
        status: 'scheduled'
      })
    });
    assert.equal(createRes.status, 201);
    const { item } = await createRes.json();

    const csvRes = await fetch(`${app.baseUrl}/api/export/csv?month=2026-12&department=orthopedic`);
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.ok(csvText.includes(`"'=HYPERLINK(""http://evil"") Test Topic"`));

    // Delete item
    const delRes = await fetch(`${app.baseUrl}/api/content/${encodeURIComponent(item.id)}`, {
      method: 'DELETE'
    });
    assert.equal(delRes.status, 200);

    // Static HTML/CSS/JS served safely, path traversal blocked
    const htmlRes = await fetch(`${app.baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const htmlText = await htmlRes.text();
    assert.match(htmlText, /TRH Content Calendar/);
    assert.match(htmlText, /\/waves-bg\.js/);
    assert.match(htmlText, /id="delivery-overview"/);
    assert.match(htmlText, /id="theme-toggle-btn"/);

    // Strip /api/ route href before checking for white-label internal terms on /
    const visibleHtml = htmlText.replace(/\/api\/[a-z0-9/_-]+/gi, '');
    assert.equal(/\b(grok|bot|webhook|api|ml|automation|scraper|sample|preview)\b/i.test(visibleHtml), false);

    const stylesRes = await fetch(`${app.baseUrl}/styles.css`);
    assert.equal(stylesRes.status, 200);

    const wavesRes = await fetch(`${app.baseUrl}/waves-bg.js`);
    assert.equal(wavesRes.status, 200);
    assert.match(wavesRes.headers.get('content-type') || '', /text\/javascript/);
    const wavesText = await wavesRes.text();
    assert.match(wavesText, /mountWavesBackground/);

    const appJsRes = await fetch(`${app.baseUrl}/app.js`);
    assert.equal(appJsRes.status, 200);

    const adminRes = await fetch(`${app.baseUrl}/admin`);
    assert.equal(adminRes.status, 200);
    assert.match(await adminRes.text(), /TRH Operations Console/);

    const adminCssRes = await fetch(`${app.baseUrl}/admin.css`);
    assert.equal(adminCssRes.status, 200);

    const adminJsRes = await fetch(`${app.baseUrl}/admin.js`);
    assert.equal(adminJsRes.status, 200);

    const travRes = await fetch(`${app.baseUrl}/package.json`);
    assert.equal(travRes.status, 404);
    const rawTravRes = await fetch(`${app.baseUrl}/%2e%2e%2fpackage.json`);
    assert.equal(rawTravRes.status, 403);
    assert.equal(sanitizeHttpUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeHttpUrl('https://instagram.com/reel/123'), 'https://instagram.com/reel/123');
  } finally {
    await app.close();
  }
});

test('department quotas, account handles, secret rotation, and zero-ML link check work', async () => {
  const app = await startTestApp();
  try {
    const deptPatch = await fetch(`${app.baseUrl}/api/departments/sexology`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lead_doctor: 'Dr. K. Sharma', monthly_reel_target: 30, monthly_long_target: 4 })
    });
    assert.equal(deptPatch.status, 200);
    const deptJson = await deptPatch.json();
    assert.equal(deptJson.department.lead_doctor, 'Dr. K. Sharma');
    assert.equal(deptJson.department.monthly_reel_target, 30);

    const accPatch = await fetch(`${app.baseUrl}/api/accounts/sexology-ig-personal`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle: '@dr.ksharma.official', profile_url: 'https://www.instagram.com/dr.ksharma.official/' })
    });
    assert.equal(accPatch.status, 200);
    const accJson = await accPatch.json();
    assert.equal(accJson.account.handle, '@dr.ksharma.official');

    const rotRes = await fetch(`${app.baseUrl}/api/agency/rotate-secret`, { method: 'POST' });
    assert.equal(rotRes.status, 200);
    const rotJson = await rotRes.json();
    assert.ok(rotJson.webhook_secret.startsWith('trh_wh_'));

    const verifyRes = await fetch(`${app.baseUrl}/api/content/TRH-202612-SEX-R01/verify-link`, { method: 'POST' });
    assert.equal(verifyRes.status, 200);
    const verifyJson = await verifyRes.json();
    assert.equal(verifyJson.domain_matches_platform, true);
    assert.equal(verifyJson.ml_tokens_used, 0);
  } finally {
    await app.close();
  }
});
