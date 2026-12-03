import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { getSetting, setSetting } from './db.js';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const VALID_FORMATS = new Set(['reel', 'short', 'long_video']);
const VALID_STATUSES = new Set(['scheduled', 'queued', 'posted', 'failed']);

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function sendError(res, statusCode, message, details = undefined) {
  sendJson(res, statusCode, details ? { error: message, details } : { error: message });
}

async function readJsonBody(req, maxBytes = 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw Object.assign(new Error('Request body exceeds 1 MB limit'), { statusCode: 413 });
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 });
  }
}

export function sanitizeHttpUrl(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function safeTimingEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function csvCell(val) {
  let str = val === null || val === undefined ? '' : String(val);
  // Neutralize CSV spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replaceAll('"', '""')}"`;
}

function deriveMonthAndWeek(isoStr) {
  const match = /^(\d{4}-\d{2})-(\d{2})/.exec(isoStr);
  if (!match) return null;
  const day = Number(match[2]);
  return {
    monthKey: match[1],
    weekOfMonth: Math.min(5, Math.max(1, Math.ceil(day / 7)))
  };
}

function isReelFormat(format) {
  return format === 'reel' || format === 'short';
}

function buildDashboardPayload(db, queryParams) {
  const orgName = getSetting(db, 'org_name', 'TRH Medical Network');
  const timezone = getSetting(db, 'timezone', 'Asia/Kolkata');

  const monthsRows = db
    .prepare('SELECT DISTINCT month_key FROM content_items ORDER BY month_key DESC')
    .all();
  const availableMonths = monthsRows.map((r) => r.month_key);
  const defaultMonth = availableMonths[0] || '2026-12';
  const month = queryParams.get('month') || defaultMonth;
  const deptFilter = queryParams.get('department') || 'all';
  const formatFilter = queryParams.get('format') || 'all';
  const statusFilter = queryParams.get('status') || 'all';
  const roleFilter = queryParams.get('account_role') || 'all';
  const searchQuery = (queryParams.get('q') || '').trim().toLowerCase();

  const isAdminScope = queryParams.get('scope') === 'admin';
  const sanitizeItemForClient = (item) => {
    if (isAdminScope) return item;
    const { bot_notes: _notes, automation_method: _method, ...safeItem } = item;
    return safeItem;
  };
  const departments = db.prepare('SELECT * FROM departments ORDER BY sort_order ASC').all();
  const accounts = db
    .prepare(
      `SELECT a.*, d.name AS department_name
       FROM accounts a
       JOIN departments d ON d.id = a.department_id
       ORDER BY d.sort_order ASC,
         CASE a.account_role
           WHEN 'youtube_channel' THEN 1
           WHEN 'ig_personal' THEN 2
           WHEN 'ig_department' THEN 3
           WHEN 'facebook_page' THEN 4
           ELSE 5
         END ASC`
    )
    .all();

  const allMonthItems = db
    .prepare(
      `SELECT c.*,
              d.name AS department_name,
              d.accent_color AS department_color,
              a.platform,
              a.account_role,
              a.label AS account_label,
              a.handle AS account_handle,
              a.profile_url AS account_profile_url,
              a.automation_method
       FROM content_items c
       JOIN departments d ON d.id = c.department_id
       JOIN accounts a ON a.id = c.account_id
       WHERE c.month_key = ?
       ORDER BY c.scheduled_at ASC, c.id ASC`
    )
    .all(month);

  // Compute department summaries across the full selected month (independent of item table filters)
  const deptSummaries = departments.map((dept) => {
    const deptItems = allMonthItems.filter((item) => item.department_id === dept.id);
    const reels = deptItems.filter((item) => isReelFormat(item.format));
    const longs = deptItems.filter((item) => item.format === 'long_video');

    const reelsPosted = reels.filter((i) => i.status === 'posted').length;
    const reelsQueued = reels.filter((i) => i.status === 'queued').length;
    const reelsFailed = reels.filter((i) => i.status === 'failed').length;
    const reelsScheduled = reels.filter((i) => i.status === 'scheduled').length;

    const personalIgCount = reels.filter((i) => i.account_role === 'ig_personal' && i.status === 'posted').length;
    const deptIgCount = reels.filter((i) => i.account_role === 'ig_department' && i.status === 'posted').length;
    const ytShortsCount = reels.filter((i) => i.account_role === 'youtube_channel' && i.status === 'posted').length;
    const fbReelsCount = reels.filter((i) => i.account_role === 'facebook_page' && i.status === 'posted').length;

    const longPosted = longs.filter((i) => i.status === 'posted').length;
    const weeklySlots = [1, 2, 3, 4].map((weekNum) => {
      const weekLong = longs.find((i) => i.week_of_month === weekNum);
      if (!weekLong) {
        return { week: weekNum, status: 'unassigned', itemId: null, title: null, postedUrl: null, scheduledAt: null };
      }
      return {
        week: weekNum,
        status: weekLong.status,
        itemId: weekLong.id,
        title: weekLong.title,
        postedUrl: weekLong.posted_url,
        scheduledAt: weekLong.scheduled_at,
        accountLabel: weekLong.account_label
      };
    });

    return {
      ...dept,
      reels: {
        target: dept.monthly_reel_target,
        totalPlanned: reels.length,
        posted: reelsPosted,
        queued: reelsQueued,
        scheduled: reelsScheduled,
        failed: reelsFailed,
        personalIgPosted: personalIgCount,
        deptIgPosted: deptIgCount,
        ytShortsPosted: ytShortsCount,
        fbReelsPosted: fbReelsCount,
        personalIgPlanned: reels.filter((i) => i.account_role === 'ig_personal').length,
        deptIgPlanned: reels.filter((i) => i.account_role === 'ig_department').length,
        ytShortsPlanned: reels.filter((i) => i.account_role === 'youtube_channel').length,
        fbReelsPlanned: reels.filter((i) => i.account_role === 'facebook_page').length
      },
      longVideos: {
        target: dept.monthly_long_target,
        totalPlanned: longs.length,
        posted: longPosted,
        queued: longs.filter((i) => i.status === 'queued').length,
        scheduled: longs.filter((i) => i.status === 'scheduled').length,
        failed: longs.filter((i) => i.status === 'failed').length,
        weeklySlots
      }
    };
  });

  // Account-level matrix (16 accounts)
  const accountMatrix = accounts.map((acc) => {
    const accItems = allMonthItems.filter((i) => i.account_id === acc.id);
    const postedItems = accItems.filter((i) => i.status === 'posted');
    const latestPosted = postedItems.length > 0 ? postedItems[postedItems.length - 1] : null;
    const safeAccount = isAdminScope ? acc : (({ automation_method: _m, ...rest }) => rest)(acc);
    return {
      ...safeAccount,
      reelsPosted: postedItems.filter((i) => isReelFormat(i.format)).length,
      reelsPlanned: accItems.filter((i) => isReelFormat(i.format)).length,
      longPosted: postedItems.filter((i) => i.format === 'long_video').length,
      longPlanned: accItems.filter((i) => i.format === 'long_video').length,
      failedCount: accItems.filter((i) => i.status === 'failed').length,
      latestPosted: latestPosted
        ? {
            id: latestPosted.id,
            title: latestPosted.title,
            posted_url: latestPosted.posted_url,
            posted_at: latestPosted.posted_at
          }
        : null
    };
  });

  // Org-wide summary
  const allReels = allMonthItems.filter((i) => isReelFormat(i.format));
  const allLongs = allMonthItems.filter((i) => i.format === 'long_video');
  const postedAll = allMonthItems.filter((i) => i.status === 'posted');
  const verifiedLinksCount = postedAll.filter((i) => Boolean(i.posted_url) && i.link_verified === 1).length;

  const summary = {
    totalReelsPosted: allReels.filter((i) => i.status === 'posted').length,
    totalReelsPlanned: allReels.length,
    totalReelsTarget: departments.reduce((acc, d) => acc + d.monthly_reel_target, 0),
    totalLongPosted: allLongs.filter((i) => i.status === 'posted').length,
    totalLongPlanned: allLongs.length,
    totalLongTarget: departments.reduce((acc, d) => acc + d.monthly_long_target, 0),
    postedCount: postedAll.length,
    queuedCount: allMonthItems.filter((i) => i.status === 'queued').length,
    scheduledCount: allMonthItems.filter((i) => i.status === 'scheduled').length,
    failedCount: allMonthItems.filter((i) => i.status === 'failed').length,
    verifiedLinksCount,
    accountCount: accounts.length,
    departmentCount: departments.length
  };

  // Apply table/calendar filters
  const filteredItems = allMonthItems.filter((item) => {
    if (deptFilter !== 'all' && item.department_id !== deptFilter) return false;
    if (formatFilter !== 'all') {
      if (formatFilter === 'reels_combined') {
        if (!isReelFormat(item.format)) return false;
      } else if (item.format !== formatFilter) {
        return false;
      }
    }
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (roleFilter !== 'all' && item.account_role !== roleFilter) return false;
    if (searchQuery) {
      const hay = `${item.id} ${item.title} ${item.topic_category} ${item.department_name} ${item.account_label} ${item.account_handle}`.toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    return true;
  });

  return {
    org: isAdminScope
      ? {
          name: orgName,
          timezone,
          webhookPath: '/api/webhooks/grok-bot'
        }
      : {
          name: orgName,
          timezone
        },
    month,
    availableMonths,
    summary,
    departments: deptSummaries,
    accounts: accountMatrix,
    items: filteredItems.map(sanitizeItemForClient),
    opsQueue: allMonthItems.filter((i) => i.status !== 'posted').map(sanitizeItemForClient)
  };
}

export function createServer({ db, publicDir }) {
  const resolvedPublicDir = path.resolve(publicDir);

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = url.pathname;
      const method = (req.method || 'GET').toUpperCase();

      // Health check
      if (method === 'GET' && pathname === '/api/health') {
        const deptCount = db.prepare('SELECT COUNT(*) AS c FROM departments').get().c;
        const accCount = db.prepare('SELECT COUNT(*) AS c FROM accounts').get().c;
        return sendJson(res, 200, { ok: true, departments: deptCount, accounts: accCount });
      }

      // Main dashboard feed
      if (method === 'GET' && pathname === '/api/dashboard') {
        return sendJson(res, 200, buildDashboardPayload(db, url.searchParams));
      }

      // CSV export for client reporting
      if (method === 'GET' && pathname === '/api/export/csv') {
        const payload = buildDashboardPayload(db, url.searchParams);
        const headers = [
          'ID',
          'Month',
          'Week',
          'Department',
          'Account Role',
          'Account Handle',
          'Platform',
          'Format',
          'Title',
          'Topic',
          'Scheduled Time',
          'Status',
          'Posted Time',
          'Live URL',
          'Link Verified'
        ];
        const lines = [headers.map(csvCell).join(',')];
        for (const item of payload.items) {
          lines.push(
            [
              item.id,
              item.month_key,
              `Week ${item.week_of_month}`,
              item.department_name,
              item.account_label,
              item.account_handle,
              item.platform,
              item.format,
              item.title,
              item.topic_category,
              item.scheduled_at,
              item.status,
              item.posted_at || '',
              item.posted_url || '',
              item.link_verified ? 'Yes' : 'No'
            ]
              .map(csvCell)
              .join(',')
          );
        }
        const filename = `trh-content-report-${payload.month}.csv`;
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'X-Content-Type-Options': 'nosniff'
        });
        return res.end(lines.join('\r\n'));
      }

      // Create new scheduled content item
      if (method === 'POST' && pathname === '/api/content') {
        const body = await readJsonBody(req);
        const title = typeof body.title === 'string' ? body.title.trim() : '';
        const accountId = typeof body.account_id === 'string' ? body.account_id.trim() : '';
        const format = typeof body.format === 'string' ? body.format.trim() : '';
        const scheduledAt = typeof body.scheduled_at === 'string' ? body.scheduled_at.trim() : '';
        const topicCategory = typeof body.topic_category === 'string' && body.topic_category.trim()
          ? body.topic_category.trim()
          : 'Treatment Explainer';
        const status = VALID_STATUSES.has(body.status) ? body.status : 'scheduled';
        const botNotes = typeof body.bot_notes === 'string' ? body.bot_notes.trim() : 'Scheduled in dashboard';

        if (!title || title.length > 180) {
          return sendError(res, 400, 'Title is required (max 180 characters).');
        }
        if (!VALID_FORMATS.has(format)) {
          return sendError(res, 400, 'Format must be reel, short, or long_video.');
        }
        const account = db.prepare('SELECT * FROM accounts WHERE id = ?').get(accountId);
        if (!account) {
          return sendError(res, 400, 'Selected account_id does not exist.');
        }
        const derived = deriveMonthAndWeek(scheduledAt);
        if (!derived) {
          return sendError(res, 400, 'scheduled_at must start with YYYY-MM-DD (ISO timestamp).');
        }

        let postedUrl = null;
        let postedAt = null;
        let linkVerified = 0;
        if (status === 'posted') {
          postedUrl = sanitizeHttpUrl(body.posted_url);
          if (!postedUrl) {
            return sendError(res, 400, 'A valid http/https posted_url is required when status is posted.');
          }
          postedAt = typeof body.posted_at === 'string' && body.posted_at.trim() ? body.posted_at.trim() : new Date().toISOString();
          linkVerified = 1;
        }

        const id = `TRH-${derived.monthKey.replace('-', '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
        const now = new Date().toISOString();

        db.prepare(`
          INSERT INTO content_items (
            id, month_key, week_of_month, department_id, account_id, format, title, topic_category,
            scheduled_at, status, posted_url, posted_at, link_verified, bot_notes, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          derived.monthKey,
          Number(body.week_of_month) || derived.weekOfMonth,
          account.department_id,
          account.id,
          format,
          title,
          topicCategory,
          scheduledAt,
          status,
          postedUrl,
          postedAt,
          linkVerified,
          botNotes,
          now,
          now
        );

        const created = db.prepare('SELECT * FROM content_items WHERE id = ?').get(id);
        return sendJson(res, 201, { item: created });
      }

      // Update content item
      const itemPatchMatch = /^\/api\/content\/([^/]+)$/.exec(pathname);
      if (method === 'PATCH' && itemPatchMatch) {
        const id = decodeURIComponent(itemPatchMatch[1]);
        const existing = db.prepare('SELECT * FROM content_items WHERE id = ?').get(id);
        if (!existing) {
          return sendError(res, 404, 'Content item not found.');
        }
        const body = await readJsonBody(req);
        const nextTitle = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : existing.title;
        const nextStatus = body.status !== undefined ? body.status : existing.status;
        if (!VALID_STATUSES.has(nextStatus)) {
          return sendError(res, 400, 'Invalid status value.');
        }

        let nextAccountId = existing.account_id;
        let nextDeptId = existing.department_id;
        if (typeof body.account_id === 'string' && body.account_id !== existing.account_id) {
          const acc = db.prepare('SELECT * FROM accounts WHERE id = ?').get(body.account_id);
          if (!acc) return sendError(res, 400, 'Invalid account_id.');
          nextAccountId = acc.id;
          nextDeptId = acc.department_id;
        }

        const nextFormat = body.format !== undefined ? body.format : existing.format;
        if (!VALID_FORMATS.has(nextFormat)) {
          return sendError(res, 400, 'Invalid format.');
        }

        const nextScheduledAt = typeof body.scheduled_at === 'string' && body.scheduled_at.trim()
          ? body.scheduled_at.trim()
          : existing.scheduled_at;
        const derived = deriveMonthAndWeek(nextScheduledAt);
        if (!derived) {
          return sendError(res, 400, 'Invalid scheduled_at format.');
        }

        let nextPostedUrl = existing.posted_url;
        let nextPostedAt = existing.posted_at;
        let nextLinkVerified = existing.link_verified;

        if (body.posted_url !== undefined) {
          if (body.posted_url === null || body.posted_url === '') {
            nextPostedUrl = null;
            nextLinkVerified = 0;
          } else {
            const safe = sanitizeHttpUrl(body.posted_url);
            if (!safe) return sendError(res, 400, 'posted_url must be a valid http/https URL.');
            nextPostedUrl = safe;
            nextLinkVerified = 1;
          }
        }

        if (nextStatus === 'posted' && !nextPostedUrl) {
          return sendError(res, 400, 'Cannot mark item as posted without a valid posted_url.');
        }
        if (nextStatus === 'posted' && !nextPostedAt) {
          nextPostedAt = new Date().toISOString();
        }
        if (nextStatus !== 'posted' && body.status !== undefined && body.posted_url === undefined) {
          nextPostedAt = null;
          nextPostedUrl = null;
          nextLinkVerified = 0;
        }

        const nextNotes = body.bot_notes !== undefined ? String(body.bot_notes) : existing.bot_notes;
        const now = new Date().toISOString();

        db.prepare(`
          UPDATE content_items
          SET month_key = ?,
              week_of_month = ?,
              department_id = ?,
              account_id = ?,
              format = ?,
              title = ?,
              scheduled_at = ?,
              status = ?,
              posted_url = ?,
              posted_at = ?,
              link_verified = ?,
              bot_notes = ?,
              updated_at = ?
          WHERE id = ?
        `).run(
          derived.monthKey,
          Number(body.week_of_month) || derived.weekOfMonth,
          nextDeptId,
          nextAccountId,
          nextFormat,
          nextTitle,
          nextScheduledAt,
          nextStatus,
          nextPostedUrl,
          nextPostedAt,
          nextLinkVerified,
          nextNotes,
          now,
          id
        );

        const updated = db.prepare('SELECT * FROM content_items WHERE id = ?').get(id);
        return sendJson(res, 200, { item: updated });
      }

      // Delete content item
      if (method === 'DELETE' && itemPatchMatch) {
        const id = decodeURIComponent(itemPatchMatch[1]);
        const result = db.prepare('DELETE FROM content_items WHERE id = ?').run(id);
        if (result.changes === 0) {
          return sendError(res, 404, 'Content item not found.');
        }
        return sendJson(res, 200, { deleted: true, id });
      }

      // Zero-ML deterministic URL check / oEmbed helper
      const verifyMatch = /^\/api\/content\/([^/]+)\/verify-link$/.exec(pathname);
      if (method === 'POST' && verifyMatch) {
        const id = decodeURIComponent(verifyMatch[1]);
        const item = db
          .prepare(
            `SELECT c.*, a.platform
             FROM content_items c
             JOIN accounts a ON a.id = c.account_id
             WHERE c.id = ?`
          )
          .get(id);
        if (!item) return sendError(res, 404, 'Content item not found.');
        if (!item.posted_url) {
          return sendError(res, 400, 'No posted_url saved for this item yet.');
        }

        const safeUrl = sanitizeHttpUrl(item.posted_url);
        if (!safeUrl) {
          return sendError(res, 400, 'Stored posted_url is invalid.');
        }

        const parsed = new URL(safeUrl);
        const host = parsed.hostname.toLowerCase();
        const domainMatches =
          (item.platform === 'youtube' && (host.includes('youtube.com') || host.includes('youtu.be'))) ||
          (item.platform === 'instagram' && host.includes('instagram.com')) ||
          (item.platform === 'facebook' && (host.includes('facebook.com') || host.includes('fb.watch')));

        let liveStatus = 'format_verified_only';
        let httpStatus = null;
        let oembedTitle = null;

        if (item.platform === 'youtube' && domainMatches) {
          try {
            const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(safeUrl)}&format=json`;
            const resp = await fetch(oembedUrl, { signal: AbortSignal.timeout(3000) });
            httpStatus = resp.status;
            if (resp.ok) {
              const data = await resp.json();
              oembedTitle = data.title || null;
              liveStatus = 'live_oembed_confirmed';
            } else {
              liveStatus = 'platform_not_found_or_private';
            }
          } catch {
            liveStatus = 'network_check_unavailable';
          }
        } else {
          try {
            const resp = await fetch(safeUrl, {
              method: 'HEAD',
              redirect: 'follow',
              signal: AbortSignal.timeout(3000)
            });
            httpStatus = resp.status;
            liveStatus = resp.ok ? 'http_reachable' : 'http_non_2xx';
          } catch {
            liveStatus = 'network_check_unavailable';
          }
        }

        const verifiedFlag = domainMatches ? 1 : 0;
        db.prepare('UPDATE content_items SET link_verified = ?, updated_at = ? WHERE id = ?').run(
          verifiedFlag,
          new Date().toISOString(),
          id
        );

        return sendJson(res, 200, {
          id,
          platform: item.platform,
          posted_url: safeUrl,
          domain_matches_platform: domainMatches,
          live_status: liveStatus,
          http_status: httpStatus,
          oembed_title: oembedTitle,
          ml_tokens_used: 0
        });
      }

      // Update department targets / doctor label
      const deptMatch = /^\/api\/departments\/([^/]+)$/.exec(pathname);
      if (method === 'PATCH' && deptMatch) {
        const id = decodeURIComponent(deptMatch[1]);
        const existing = db.prepare('SELECT * FROM departments WHERE id = ?').get(id);
        if (!existing) return sendError(res, 404, 'Department not found.');
        const body = await readJsonBody(req);
        const leadDoctor =
          typeof body.lead_doctor === 'string' && body.lead_doctor.trim()
            ? body.lead_doctor.trim()
            : existing.lead_doctor;
        const reelTarget = Number.isInteger(Number(body.monthly_reel_target)) && Number(body.monthly_reel_target) > 0
          ? Number(body.monthly_reel_target)
          : existing.monthly_reel_target;
        const longTarget = Number.isInteger(Number(body.monthly_long_target)) && Number(body.monthly_long_target) > 0
          ? Number(body.monthly_long_target)
          : existing.monthly_long_target;

        db.prepare(
          'UPDATE departments SET lead_doctor = ?, monthly_reel_target = ?, monthly_long_target = ? WHERE id = ?'
        ).run(leadDoctor, reelTarget, longTarget, id);

        return sendJson(res, 200, { department: db.prepare('SELECT * FROM departments WHERE id = ?').get(id) });
      }

      // Update any of the 16 accounts (handles, profile URLs, automation method)
      const accMatch = /^\/api\/accounts\/([^/]+)$/.exec(pathname);
      if (method === 'PATCH' && accMatch) {
        const id = decodeURIComponent(accMatch[1]);
        const existing = db.prepare('SELECT * FROM accounts WHERE id = ?').get(id);
        if (!existing) return sendError(res, 404, 'Account not found.');
        const body = await readJsonBody(req);
        const handle =
          typeof body.handle === 'string' && body.handle.trim() ? body.handle.trim() : existing.handle;
        let profileUrl = existing.profile_url;
        if (typeof body.profile_url === 'string' && body.profile_url.trim()) {
          const safe = sanitizeHttpUrl(body.profile_url);
          if (!safe) return sendError(res, 400, 'profile_url must be a valid http/https URL.');
          profileUrl = safe;
        }
        const automationMethod =
          typeof body.automation_method === 'string' && body.automation_method.trim()
            ? body.automation_method.trim()
            : existing.automation_method;

        db.prepare('UPDATE accounts SET handle = ?, profile_url = ?, automation_method = ? WHERE id = ?').run(
          handle,
          profileUrl,
          automationMethod,
          id
        );

        return sendJson(res, 200, { account: db.prepare('SELECT * FROM accounts WHERE id = ?').get(id) });
      }

      // Agency Ops config & webhook audit log
      if (method === 'GET' && pathname === '/api/agency/config') {
        const webhookSecret = getSetting(db, 'webhook_secret', '');
        const logs = db
          .prepare('SELECT * FROM webhook_logs ORDER BY id DESC LIMIT 30')
          .all();
        return sendJson(res, 200, {
          webhook_endpoint: '/api/webhooks/grok-bot',
          webhook_secret: webhookSecret,
          org_name: getSetting(db, 'org_name', 'TRH Medical Network'),
          timezone: getSetting(db, 'timezone', 'Asia/Kolkata'),
          logs
        });
      }

      if (method === 'POST' && pathname === '/api/agency/rotate-secret') {
        const nextSecret = `trh_wh_${crypto.randomBytes(12).toString('hex')}`;
        setSetting(db, 'webhook_secret', nextSecret);
        return sendJson(res, 200, { webhook_secret: nextSecret });
      }

      // Zero-ML Grok Bot Post-Publish Webhook
      if (method === 'POST' && pathname === '/api/webhooks/grok-bot') {
        const expectedSecret = getSetting(db, 'webhook_secret', '');
        const headerSecret = req.headers['x-webhook-secret'];
        const authHeader = req.headers.authorization;
        const bearerSecret =
          typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
            ? authHeader.slice(7).trim()
            : '';
        const providedSecret = typeof headerSecret === 'string' ? headerSecret.trim() : bearerSecret;

        const body = await readJsonBody(req);
        const now = new Date().toISOString();

        if (!safeTimingEqual(providedSecret, expectedSecret)) {
          db.prepare(
            `INSERT INTO webhook_logs (received_at, content_id, account_id, platform, status, posted_url, payload_json, message)
             VALUES (?, ?, ?, ?, 'rejected_auth', NULL, ?, ?)`
          ).run(
            now,
            body?.content_id || null,
            body?.account_id || null,
            body?.platform || null,
            JSON.stringify(body),
            'Rejected: missing or invalid x-webhook-secret'
          );
          return sendError(res, 401, 'Unauthorized webhook secret.');
        }

        // Locate target content item either by explicit content_id or account_id + scheduled_date
        let target = null;
        if (typeof body.content_id === 'string' && body.content_id.trim()) {
          target = db
            .prepare(
              `SELECT c.*, a.platform
               FROM content_items c
               JOIN accounts a ON a.id = c.account_id
               WHERE c.id = ?`
            )
            .get(body.content_id.trim());
        } else if (typeof body.account_id === 'string' && body.account_id.trim()) {
          if (typeof body.scheduled_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.scheduled_date)) {
            target = db
              .prepare(
                `SELECT c.*, a.platform
                 FROM content_items c
                 JOIN accounts a ON a.id = c.account_id
                 WHERE c.account_id = ? AND substr(c.scheduled_at, 1, 10) = ?
                 ORDER BY CASE c.status WHEN 'queued' THEN 1 WHEN 'scheduled' THEN 2 ELSE 3 END ASC
                 LIMIT 1`
              )
              .get(body.account_id.trim(), body.scheduled_date);
          } else {
            target = db
              .prepare(
                `SELECT c.*, a.platform
                 FROM content_items c
                 JOIN accounts a ON a.id = c.account_id
                 WHERE c.account_id = ? AND c.status IN ('queued', 'scheduled', 'failed')
                 ORDER BY c.scheduled_at ASC
                 LIMIT 1`
              )
              .get(body.account_id.trim());
          }
        }

        if (!target) {
          db.prepare(
            `INSERT INTO webhook_logs (received_at, content_id, account_id, platform, status, posted_url, payload_json, message)
             VALUES (?, ?, ?, ?, 'not_found', ?, ?, ?)`
          ).run(
            now,
            body?.content_id || null,
            body?.account_id || null,
            body?.platform || null,
            body?.posted_url || null,
            JSON.stringify(body),
            'No matching content item found for webhook payload'
          );
          return sendError(res, 404, 'Matching content item not found.');
        }

        const desiredStatus = VALID_STATUSES.has(body.status) ? body.status : 'posted';
        let finalUrl = target.posted_url;

        if (desiredStatus === 'posted') {
          let candidateUrl = body.posted_url;
          // Deterministic video_id expansion if Grok Bot / YouTube API sends only video_id (0 ML needed)
          if (!candidateUrl && typeof body.video_id === 'string' && /^[A-Za-z0-9_-]{6,20}$/.test(body.video_id.trim())) {
            const vid = body.video_id.trim();
            if (target.platform === 'youtube') {
              candidateUrl =
                target.format === 'short'
                  ? `https://www.youtube.com/shorts/${vid}`
                  : `https://www.youtube.com/watch?v=${vid}`;
            }
          }

          finalUrl = sanitizeHttpUrl(candidateUrl);
          if (!finalUrl) {
            db.prepare(
              `INSERT INTO webhook_logs (received_at, content_id, account_id, platform, status, posted_url, payload_json, message)
               VALUES (?, ?, ?, ?, 'validation_error', NULL, ?, ?)`
            ).run(
              now,
              target.id,
              target.account_id,
              target.platform,
              JSON.stringify(body),
              'Missing valid http/https posted_url (or YouTube video_id)'
            );
            return sendError(res, 400, 'posted_url (valid http/https) or YouTube video_id is required when status is posted.');
          }
        }

        const postedAt =
          desiredStatus === 'posted'
            ? typeof body.posted_at === 'string' && body.posted_at.trim()
              ? body.posted_at.trim()
              : now
            : null;
        const notes =
          typeof body.notes === 'string' && body.notes.trim()
            ? body.notes.trim()
            : desiredStatus === 'posted'
              ? 'Published on schedule'
              : target.bot_notes;

        db.prepare(`
          UPDATE content_items
          SET status = ?,
              posted_url = ?,
              posted_at = ?,
              link_verified = ?,
              bot_notes = ?,
              updated_at = ?
          WHERE id = ?
        `).run(
          desiredStatus,
          desiredStatus === 'posted' ? finalUrl : null,
          postedAt,
          desiredStatus === 'posted' ? 1 : 0,
          notes,
          now,
          target.id
        );

        db.prepare(
          `INSERT INTO webhook_logs (received_at, content_id, account_id, platform, status, posted_url, payload_json, message)
           VALUES (?, ?, ?, ?, 'matched_updated', ?, ?, ?)`
        ).run(
          now,
          target.id,
          target.account_id,
          target.platform,
          desiredStatus === 'posted' ? finalUrl : null,
          JSON.stringify(body),
          `Updated ${target.id} to ${desiredStatus}`
        );

        const updated = db.prepare('SELECT * FROM content_items WHERE id = ?').get(target.id);
        return sendJson(res, 200, { ok: true, item: updated, ml_tokens_used: 0 });
      }

      // Unknown /api route
      if (pathname.startsWith('/api/')) {
        return sendError(res, 404, 'API endpoint not found.');
      }

      // Avoid noisy browser 404s for favicon.ico when SVG favicon is served
      if (method === 'GET' && pathname === '/favicon.ico') {
        res.writeHead(204, { 'X-Content-Type-Options': 'nosniff' });
        return res.end();
      }

      // Static asset delivery from publicDir
      let reqPath = pathname;
      if (reqPath === '/') reqPath = '/index.html';
      else if (reqPath === '/admin' || reqPath === '/admin/') reqPath = '/admin.html';
      try {
        reqPath = decodeURIComponent(reqPath);
      } catch {
        return sendError(res, 400, 'Malformed path.');
      }
      const relative = reqPath.replace(/^\/+/, '');
      const fullPath = path.resolve(resolvedPublicDir, relative);
      if (fullPath !== resolvedPublicDir && !fullPath.startsWith(resolvedPublicDir + path.sep)) {
        return sendError(res, 403, 'Forbidden.');
      }

      try {
        const stat = await fs.stat(fullPath);
        if (!stat.isFile()) {
          return sendError(res, 404, 'Not found.');
        }
        const ext = path.extname(fullPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const data = await fs.readFile(fullPath);
        res.writeHead(200, {
          'Content-Type': contentType,
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin'
        });
        return res.end(data);
      } catch {
        // Fallback to index.html for unknown client routes without file extensions
        if (!path.extname(fullPath)) {
          const indexData = await fs.readFile(path.join(resolvedPublicDir, 'index.html'));
          res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'strict-origin-when-cross-origin'
          });
          return res.end(indexData);
        }
        return sendError(res, 404, 'Asset not found.');
      }
    } catch (err) {
      const code = err.statusCode || 500;
      return sendError(res, code, err.message || 'Internal server error');
    }
  });
}
