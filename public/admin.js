const state = {
  month: '2026-12',
  deptFilter: 'all',
  statusFilter: 'all',
  search: '',
  data: null,
  config: null
};

const STATUS_LABELS = {
  posted: 'Live / Posted',
  queued: 'Publishing today',
  scheduled: 'Scheduled',
  failed: 'Rescheduling'
};

const THEME_STORAGE_KEY = 'trh-theme';

function createThemeIcon(isDark) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '15');
  svg.setAttribute('height', '15');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  if (isDark) {
    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '4');
    svg.appendChild(circle);
    for (const [x1, y1, x2, y2] of [
      ['12', '2', '12', '4'],
      ['12', '20', '12', '22'],
      ['4.93', '4.93', '6.34', '6.34'],
      ['17.66', '17.66', '19.07', '19.07'],
      ['2', '12', '4', '12'],
      ['20', '12', '22', '12'],
      ['6.34', '17.66', '4.93', '19.07'],
      ['19.07', '4.93', '17.66', '6.34']
    ]) {
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', x1);
      line.setAttribute('y1', y1);
      line.setAttribute('x2', x2);
      line.setAttribute('y2', y2);
      svg.appendChild(line);
    }
  } else {
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z');
    svg.appendChild(path);
  }
  return svg;
}

function getCurrentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

let themeSwitchTimer = 0;

function applyTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  const root = document.documentElement;
  if (themeSwitchTimer) {
    window.clearTimeout(themeSwitchTimer);
    themeSwitchTimer = 0;
  }
  root.classList.add('is-theme-switching');
  root.setAttribute('data-theme', normalized);
  void root.offsetHeight;
  themeSwitchTimer = window.setTimeout(() => {
    root.classList.remove('is-theme-switching');
    themeSwitchTimer = 0;
  }, 50);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // Ignore storage restriction
  }
  const btn = document.getElementById('theme-toggle-btn');
  if (!btn) return;
  const isDark = normalized === 'dark';
  const iconWrap = btn.querySelector('.theme-toggle-icon');
  const labelWrap = btn.querySelector('.theme-toggle-label');
  if (iconWrap) iconWrap.replaceChildren(createThemeIcon(isDark));
  if (labelWrap) labelWrap.textContent = isDark ? 'Light' : 'Dark';
  btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  btn.setAttribute('title', isDark ? 'Switch to Clinical Light theme' : 'Switch to Ocean Dark theme');
  btn.setAttribute('aria-pressed', isDark ? 'false' : 'true');
}

const FORMAT_LABELS = {
  reel: 'Reel',
  short: 'YT Short',
  long_video: 'Long video'
};

function safeHref(url) {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'textContent') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'dataset') {
      for (const [dk, dv] of Object.entries(v)) node.dataset[dk] = String(dv);
    } else node.setAttribute(k, v === true ? '' : String(v));
  }
  const list = Array.isArray(children) ? children : [children];
  for (const c of list) {
    if (c === null || c === undefined || c === false) continue;
    node.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  return node;
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function formatDate(iso, tz = 'Asia/Kolkata') {
  if (!iso) return 'Not set';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(dt);
}

async function loadAll() {
  const errEl = document.getElementById('admin-error');
  errEl.hidden = true;
  try {
    const [dash, cfg] = await Promise.all([
      apiJson(`/api/dashboard?scope=admin&month=${encodeURIComponent(state.month)}`),
      apiJson('/api/agency/config')
    ]);
    state.data = dash;
    state.month = dash.month;
    state.config = cfg;
    renderAll();
  } catch (err) {
    document.getElementById('admin-error-msg').textContent = err.message;
    errEl.hidden = false;
  }
}

function renderAll() {
  const { availableMonths, departments } = state.data;
  const monthSel = document.getElementById('admin-month-select');
  monthSel.replaceChildren(
    ...availableMonths.map((m) => el('option', { value: m, textContent: m, selected: m === state.month }))
  );
  monthSel.value = state.month;

  const deptSel = document.getElementById('admin-filter-dept');
  deptSel.replaceChildren(
    el('option', { value: 'all', textContent: 'All 4 departments' }),
    ...departments.map((d) => el('option', { value: d.id, textContent: d.name, selected: state.deptFilter === d.id }))
  );
  deptSel.value = state.deptFilter;

  renderItemsTable();
  renderWebhooks();
  renderAccountsSettings();
}

function renderItemsTable() {
  const tbody = document.getElementById('admin-items-tbody');
  const q = state.search.trim().toLowerCase();
  const tz = state.data.org.timezone || 'Asia/Kolkata';

  const filtered = state.data.items.filter((i) => {
    if (state.deptFilter !== 'all' && i.department_id !== state.deptFilter) return false;
    if (state.statusFilter !== 'all' && i.status !== state.statusFilter) return false;
    if (q) {
      const hay = `${i.id} ${i.title} ${i.account_handle} ${i.department_name}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    tbody.replaceChildren(el('tr', {}, el('td', { colSpan: 7, textContent: 'No matching videos.' })));
    return;
  }

  tbody.replaceChildren(
    ...filtered.map((item) => {
      const href = safeHref(item.posted_url);
      return el('tr', {}, [
        el('th', { scope: 'row' }, [
          el('div', { textContent: item.title }),
          el('span', { className: 'cell-sub', textContent: item.id })
        ]),
        el('td', { textContent: item.department_name }),
        el('td', {}, [
          el('div', { textContent: item.account_label }),
          el('span', { className: 'cell-sub', textContent: item.account_handle })
        ]),
        el('td', { className: 'tabular', textContent: `${FORMAT_LABELS[item.format] || item.format}, W${item.week_of_month}` }),
        el('td', { className: 'tabular', textContent: formatDate(item.scheduled_at, tz) }),
        el('td', {}, [
          el('span', { className: 'status-label', dataset: { status: item.status } }, [
            el('span', { className: 'status-dot' }),
            el('span', { textContent: STATUS_LABELS[item.status] || item.status })
          ])
        ]),
        el('td', {}, [
          el('div', { style: 'display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;' }, [
            href ? el('a', { href, target: '_blank', rel: 'noopener noreferrer', textContent: 'Open Link' }) : null,
            el('button', {
              type: 'button',
              className: 'btn btn-ghost',
              textContent: 'Edit',
              onClick: () => openEditDialog(item)
            })
          ])
        ])
      ]);
    })
  );
}

function renderWebhooks() {
  const origin = window.location.origin;
  document.getElementById('wh-endpoint').textContent = `POST ${origin}/api/webhooks/grok-bot`;
  document.getElementById('wh-secret').textContent = state.config.webhook_secret;

  const queue = state.data.opsQueue.length > 0 ? state.data.opsQueue : state.data.items;
  const simSel = document.getElementById('sim-item');
  simSel.replaceChildren(
    ...queue.map((i) =>
      el('option', { value: i.id, textContent: `[${i.status}] ${i.id} (${i.department_name}, ${i.account_label}) ${i.title}` })
    )
  );

  const sampleId = queue[0]?.id || 'TRH-202612-SEX-R03';
  document.getElementById('wh-curl').textContent =
`curl -X POST "${origin}/api/webhooks/grok-bot" \\
  -H "Content-Type: application/json" \\
  -H "x-webhook-secret: ${state.config.webhook_secret}" \\
  -d '{
    "content_id": "${sampleId}",
    "status": "posted",
    "posted_url": "https://www.instagram.com/reel/REAL_CODE/"
  }'`;

  const logsBody = document.getElementById('wh-logs-tbody');
  if (state.config.logs.length === 0) {
    logsBody.replaceChildren(el('tr', {}, el('td', { colSpan: 6, textContent: 'No webhook events logged.' })));
  } else {
    logsBody.replaceChildren(
      ...state.config.logs.map((log) => {
        const href = safeHref(log.posted_url);
        return el('tr', {}, [
          el('td', { className: 'tabular', textContent: formatDate(log.received_at, state.data.org.timezone) }),
          el('td', { textContent: log.content_id || 'None' }),
          el('td', { textContent: log.account_id || 'None' }),
          el('td', { textContent: log.status }),
          el('td', {}, [href ? el('a', { href, target: '_blank', rel: 'noopener noreferrer', textContent: 'Open' }) : 'None']),
          el('td', { textContent: log.message })
        ]);
      })
    );
  }
}

function renderAccountsSettings() {
  const grid = document.getElementById('admin-settings-grid');
  grid.replaceChildren(
    ...state.data.departments.map((dept) => {
      const deptAccs = state.data.accounts.filter((a) => a.department_id === dept.id);
      const leadInput = el('input', { type: 'text', value: dept.lead_doctor });
      const reelInput = el('input', { type: 'number', min: '1', max: '200', value: dept.monthly_reel_target });
      const longInput = el('input', { type: 'number', min: '1', max: '31', value: dept.monthly_long_target });
      const feedback = el('p', { className: 'form-feedback' });

      const accRows = deptAccs.map((acc) => {
        const hInput = el('input', {
          type: 'text',
          value: acc.handle,
          'aria-label': `${dept.name} ${acc.label} handle`
        });
        const uInput = el('input', {
          type: 'url',
          value: acc.profile_url,
          'aria-label': `${dept.name} ${acc.label} profile URL`
        });
        const saveAcc = el('button', {
          type: 'button',
          className: 'btn btn-ghost',
          textContent: 'Save',
          onClick: async () => {
            saveAcc.disabled = true;
            try {
              await apiJson(`/api/accounts/${encodeURIComponent(acc.id)}`, {
                method: 'PATCH',
                body: JSON.stringify({ handle: hInput.value, profile_url: uInput.value })
              });
              feedback.classList.remove('is-error');
              feedback.textContent = `Saved ${acc.label}`;
              await loadAll();
            } catch (err) {
              feedback.classList.add('is-error');
              feedback.textContent = err.message;
            } finally {
              saveAcc.disabled = false;
            }
          }
        });
        return el('div', { className: 'handle-row' }, [el('span', { textContent: acc.label }), hInput, uInput, saveAcc]);
      });

      return el('div', { className: 'admin-card' }, [
        el('div', { className: 'sidebar-row-head' }, [
          el('h3', { textContent: dept.name }),
          el('button', {
            type: 'button',
            className: 'btn btn-primary',
            textContent: 'Save Quotas',
            onClick: async () => {
              try {
                await apiJson(`/api/departments/${encodeURIComponent(dept.id)}`, {
                  method: 'PATCH',
                  body: JSON.stringify({
                    lead_doctor: leadInput.value,
                    monthly_reel_target: Number(reelInput.value),
                    monthly_long_target: Number(longInput.value)
                  })
                });
                feedback.classList.remove('is-error');
                feedback.textContent = 'Saved department quotas';
                await loadAll();
              } catch (err) {
                feedback.classList.add('is-error');
                feedback.textContent = err.message;
              }
            }
          })
        ]),
        el('div', { className: 'form-grid-2' }, [
          el('label', { className: 'form-field' }, [el('span', { textContent: 'Department lead' }), leadInput]),
          el('div', { className: 'form-grid-2' }, [
            el('label', { className: 'form-field' }, [el('span', { textContent: 'Reels target' }), reelInput]),
            el('label', { className: 'form-field' }, [el('span', { textContent: 'Long target' }), longInput])
          ])
        ]),
        ...accRows,
        feedback
      ]);
    })
  );
}

function openEditDialog(item) {
  const dlg = document.getElementById('admin-edit-dialog');
  const body = document.getElementById('admin-edit-body');
  document.getElementById('edit-dlg-title').textContent = item.title;

  const statusSel = el('select', {}, [
    el('option', { value: 'scheduled', textContent: 'Scheduled', selected: item.status === 'scheduled' }),
    el('option', { value: 'queued', textContent: 'Publishing today', selected: item.status === 'queued' }),
    el('option', { value: 'posted', textContent: 'Posted', selected: item.status === 'posted' }),
    el('option', { value: 'failed', textContent: 'Rescheduling', selected: item.status === 'failed' })
  ]);
  const urlInput = el('input', { type: 'url', value: item.posted_url || '', placeholder: 'https://...' });
  const notesInput = el('input', { type: 'text', value: item.bot_notes || '' });
  const feedback = el('p', { className: 'form-feedback' });

  const form = el(
    'form',
    {
      className: 'form-stack',
      onSubmit: async (e) => {
        e.preventDefault();
        try {
          await apiJson(`/api/content/${encodeURIComponent(item.id)}`, {
            method: 'PATCH',
            body: JSON.stringify({
              status: statusSel.value,
              posted_url: urlInput.value.trim() || null,
              bot_notes: notesInput.value.trim()
            })
          });
          dlg.close();
          await loadAll();
        } catch (err) {
          feedback.classList.add('is-error');
          feedback.textContent = err.message;
        }
      }
    },
    [
      el('div', { className: 'form-grid-2' }, [
        el('label', { className: 'form-field' }, [el('span', { textContent: 'Status' }), statusSel]),
        el('label', { className: 'form-field' }, [el('span', { textContent: 'Live post URL' }), urlInput])
      ]),
      el('label', { className: 'form-field' }, [el('span', { textContent: 'Notes' }), notesInput]),
      feedback,
      el('div', { className: 'dialog-actions' }, [
        el('button', {
          type: 'button',
          className: 'btn btn-ghost',
          textContent: 'Delete',
          onClick: async () => {
            await apiJson(`/api/content/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
            dlg.close();
            await loadAll();
          }
        }),
        item.posted_url
          ? el('button', {
              type: 'button',
              className: 'btn btn-ghost',
              textContent: 'Verify Link',
              onClick: async () => {
                const res = await apiJson(`/api/content/${encodeURIComponent(item.id)}/verify-link`, { method: 'POST' });
                feedback.classList.remove('is-error');
                feedback.textContent = `Check: ${res.live_status} (ML tokens: ${res.ml_tokens_used})`;
              }
            })
          : null,
        el('button', { type: 'submit', className: 'btn btn-primary', textContent: 'Save Changes' })
      ])
    ]
  );

  body.replaceChildren(form);
  dlg.showModal();
}

function setupAdminTabs() {
  const tablist = document.getElementById('admin-tablist');
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const activateTab = (tab) => {
    for (const t of tabs) {
      const active = t === tab;
      t.setAttribute('aria-selected', active ? 'true' : 'false');
      t.tabIndex = active ? 0 : -1;
      document.getElementById(t.dataset.panel).hidden = !active;
    }
  };
  tablist.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) activateTab(tab);
  });
  tablist.addEventListener('keydown', (e) => {
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    let next = null;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next !== null) {
      e.preventDefault();
      activateTab(tabs[next]);
      tabs[next].focus();
    }
  });
}

function setupEvents() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      applyTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark');
    });
  }

  for (const dialog of document.querySelectorAll('dialog')) {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      });
    }
  }
  document.addEventListener('click', (e) => {
    const closeTarget = e.target.closest('[data-close-dialog]');
    if (closeTarget) document.getElementById(closeTarget.dataset.closeDialog)?.close();
  });

  document.getElementById('admin-month-select').addEventListener('change', (e) => {
    state.month = e.target.value;
    loadAll();
  });
  document.getElementById('admin-filter-dept').addEventListener('change', (e) => {
    state.deptFilter = e.target.value;
    renderItemsTable();
  });
  document.getElementById('admin-filter-status').addEventListener('change', (e) => {
    state.statusFilter = e.target.value;
    renderItemsTable();
  });
  document.getElementById('admin-search').addEventListener('input', (e) => {
    state.search = e.target.value;
    renderItemsTable();
  });
  document.getElementById('admin-retry-btn').addEventListener('click', loadAll);
  document.getElementById('refresh-logs-btn').addEventListener('click', loadAll);

  document.getElementById('copy-secret-btn').addEventListener('click', async () => {
    await navigator.clipboard.writeText(state.config?.webhook_secret || '').catch(() => {});
    const btn = document.getElementById('copy-secret-btn');
    btn.textContent = 'Copied';
    setTimeout(() => (btn.textContent = 'Copy'), 1200);
  });

  document.getElementById('rotate-secret-btn').addEventListener('click', async () => {
    const res = await apiJson('/api/agency/rotate-secret', { method: 'POST' });
    state.config.webhook_secret = res.webhook_secret;
    renderWebhooks();
  });

  document.getElementById('sim-autofill-btn').addEventListener('click', () => {
    const id = document.getElementById('sim-item').value;
    const item = state.data?.opsQueue?.find((i) => i.id === id) || state.data?.items?.find((i) => i.id === id);
    const slug = id.replace(/[^A-Za-z0-9]/g, '').slice(-7).toLowerCase();
    let sample = `https://www.instagram.com/reel/LIVE_${slug}/`;
    if (item?.platform === 'youtube') {
      sample = item.format === 'short' ? `https://www.youtube.com/shorts/live${slug}` : `https://www.youtube.com/watch?v=live${slug}`;
    } else if (item?.platform === 'facebook') {
      sample = `https://www.facebook.com/watch/?v=88${slug}`;
    }
    document.getElementById('sim-url').value = sample;
  });

  document.getElementById('sim-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = document.getElementById('sim-feedback');
    const id = document.getElementById('sim-item').value;
    const status = document.getElementById('sim-status').value;
    const url = document.getElementById('sim-url').value.trim();
    try {
      const res = await apiJson('/api/webhooks/grok-bot', {
        method: 'POST',
        headers: { 'x-webhook-secret': state.config.webhook_secret },
        body: JSON.stringify({
          content_id: id,
          status,
          posted_url: status === 'posted' ? url : undefined
        })
      });
      feedback.classList.remove('is-error');
      feedback.textContent = `Updated ${res.item.id} to ${res.item.status} (ML tokens: ${res.ml_tokens_used})`;
      await loadAll();
    } catch (err) {
      feedback.classList.add('is-error');
      feedback.textContent = err.message;
    }
  });

  document.getElementById('open-create-btn').addEventListener('click', () => {
    if (!state.data) return;
    const form = document.getElementById('admin-create-form');
    const sel = document.getElementById('create-acc-select');
    form.reset();
    sel.replaceChildren(
      ...state.data.departments.map((d) =>
        el(
          'optgroup',
          { label: d.name },
          state.data.accounts.filter((a) => a.department_id === d.id).map((a) => el('option', { value: a.id, textContent: `${a.label} (${a.handle})` }))
        )
      )
    );
    document.getElementById('create-dt').value = `${state.month}-10T18:30`;
    document.getElementById('create-url-box').hidden = true;
    document.getElementById('create-url').required = false;
    document.getElementById('create-feedback').textContent = '';
    document.getElementById('admin-create-dialog').showModal();
  });

  document.getElementById('create-status').addEventListener('change', (e) => {
    const needsUrl = e.target.value === 'posted';
    document.getElementById('create-url-box').hidden = !needsUrl;
    document.getElementById('create-url').required = needsUrl;
  });

  document.getElementById('admin-create-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const localDt = String(fd.get('scheduled_local') || '');
    const scheduledAt = localDt.length === 16 ? `${localDt}:00+05:30` : localDt;
    const feedback = document.getElementById('create-feedback');
    try {
      await apiJson('/api/content', {
        method: 'POST',
        body: JSON.stringify({
          title: fd.get('title'),
          account_id: fd.get('account_id'),
          format: fd.get('format'),
          topic_category: fd.get('topic_category'),
          scheduled_at: scheduledAt,
          status: fd.get('status'),
          posted_url: fd.get('posted_url') || undefined
        })
      });
      document.getElementById('admin-create-dialog').close();
      await loadAll();
    } catch (err) {
      feedback.classList.add('is-error');
      feedback.textContent = err.message;
    }
  });
}

applyTheme(getCurrentTheme());
setupAdminTabs();
setupEvents();
loadAll();
