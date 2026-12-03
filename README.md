# TRH Content Calendar & Operations Portal

End-to-end client delivery calendar and zero-ML posting tracker for **TRH Medical Network** across **4 medical departments** and **16 social channels** (`YouTube Channel`, `Instagram Personal`, `Instagram Department`, and `Facebook Page` per department).

## Client vs. Agency Routes

- **Client Content Calendar (`http://127.0.0.1:3456/`):** White-labeled, read-only dual-theme (Ocean Dark and Clinical Light) Google Calendar workspace with a WebGL1 Waves shader background, above-calendar Monthly Delivery Overview strip, `Month`, `Week`, `Schedule`, and `Channels` views (with Week 1–4 Long Video tracking), interactive mini-calendar, 4 department checkboxes, live monthly quota tracking, CSV export, and one-click `Watch Live Post` links. Contains zero references to internal bots, APIs, webhooks, or ML models.
- **Agency Operations Console (`http://127.0.0.1:3456/admin`):** Separate internal console for creating/editing scheduled slots, verifying live URLs, managing the 16 account handles and monthly quotas, rotating webhook secrets, and testing zero-ML webhooks.

## Scope Modeled

- **4 Departments:** Sexology, Gynecology, General Medicine, Orthopedic
- **16 Accounts (4 per department):**
  - YouTube Channel (`YouTube Data API v3`)
  - Instagram Personal (`Browser Sync / Creator API`)
  - Instagram Department (`Meta Graph API`)
  - Facebook Page (`Meta Graph API`)
- **Monthly Deliverables:**
  - **25 Reels/Shorts per department / month** (`100` total, combining Personal IG, Department IG, and short-form cross-posts)
  - **4 Long Videos per department / month** (`16` total, `1` per week across Weeks 1–4)

## Quick Start (Zero External Dependencies — Requires Node.js >= 24)

```bash
npm start
```

Open:
- **Client Calendar Portal:** `http://127.0.0.1:3456/`
- **Agency Operations Console:** `http://127.0.0.1:3456/admin`

Run automated API & route tests:

```bash
npm test
```

## Zero-ML Post Webhook (`POST /api/webhooks/grok-bot`)

Do **not** spend paid LLM/ML tokens polling or checking whether posts went live. Have your scheduler or upload script fire one deterministic HTTP POST right after publishing:

```bash
curl -X POST "http://127.0.0.1:3456/api/webhooks/grok-bot" \
  -H "Content-Type: application/json" \
  -H "x-webhook-secret: YOUR_SECRET_FROM_ADMIN_CONSOLE" \
  -d '{
    "content_id": "TRH-202612-SEX-R02",
    "status": "posted",
    "posted_url": "https://www.instagram.com/reel/REAL_CODE/"
  }'
```

The endpoint also matches by `account_id` + `scheduled_date` and expands a bare YouTube `video_id` into a canonical `https://www.youtube.com/watch?v=...` URL without calling an external model.
