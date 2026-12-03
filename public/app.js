const DEPT_COLORS = {
  sexology: 'var(--dept-sexology)',
  gynecology: 'var(--dept-gynecology)',
  general: 'var(--dept-general)',
  orthopedic: 'var(--dept-orthopedic)'
};

const FORMAT_LABELS = {
  reel: 'Reel',
  short: 'YT Short',
  long_video: 'Long video'
};

const STATUS_LABELS = {
  posted: 'Live / Posted',
  queued: 'Publishing today',
  scheduled: 'Scheduled',
  failed: 'Rescheduling',
  unassigned: 'Open slot'
};

const ROLE_DISPLAY_LABELS = {
  youtube_channel: 'YouTube Channel',
  ig_personal: 'Instagram (Doctor Personal)',
  ig_department: 'Instagram (Department Clinic)',
  facebook_page: 'Facebook Page'
};

const ROLE_DESCRIPTIONS = {
  youtube_channel: 'Weekly long videos and Shorts',
  ig_personal: 'Doctor-led short reels',
  ig_department: 'Department clinic reels',
  facebook_page: 'Cross-posted reels and updates'
};

const PLATFORM_LABELS = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  facebook: 'Facebook'
};

const CLIENT_DELIVERY_NOTES = {
  posted: 'Published live and ready to watch via the channel link below',
  queued: 'Scheduled in today’s publishing window',
  scheduled: 'Confirmed on the monthly publishing calendar',
  failed: 'Rescheduling to the next available publishing slot'
};

const THEME_STORAGE_KEY = 'trh-theme';

function getTodayIso(timeZone = 'Asia/Kolkata') {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

const initialToday = getTodayIso('Asia/Kolkata');

const state = {
  activeView: 'month',
  month: initialToday.slice(0, 7),
  miniMonth: initialToday.slice(0, 7),
  selectedDate: initialToday,
  todayIso: initialToday,
  checkedDepts: new Set(['sexology', 'gynecology', 'general', 'orthopedic']),
  filters: {
    format: 'all',
    account_role: 'all',
    status: 'all',
    q: ''
  },
  data: null,
  sidebarOpen: window.innerWidth > 900
};

function safeHref(url) {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'className') {
      node.className = v;
    } else if (k === 'textContent') {
      node.textContent = v;
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === 'dataset' && typeof v === 'object') {
      for (const [dk, dv] of Object.entries(v)) {
        node.dataset[dk] = String(dv);
      }
    } else {
      node.setAttribute(k, v === true ? '' : String(v));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

function createCheckIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.5');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const poly = document.createElementNS(ns, 'polyline');
  poly.setAttribute('points', '20 6 9 17 4 12');
  svg.appendChild(poly);
  return svg;
}

function createExternalIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '13');
  svg.setAttribute('height', '13');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6');
  const poly = document.createElementNS(ns, 'polyline');
  poly.setAttribute('points', '15 3 21 3 21 9');
  const line = document.createElementNS(ns, 'line');
  line.setAttribute('x1', '10');
  line.setAttribute('y1', '14');
  line.setAttribute('x2', '21');
  line.setAttribute('y2', '3');
  svg.append(path, poly, line);
  return svg;
}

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
    // Sun icon to switch to Clinical Light
    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '4');
    svg.appendChild(circle);
    const rays = [
      ['12', '2', '12', '4'],
      ['12', '20', '12', '22'],
      ['4.93', '4.93', '6.34', '6.34'],
      ['17.66', '17.66', '19.07', '19.07'],
      ['2', '12', '4', '12'],
      ['20', '12', '22', '12'],
      ['6.34', '17.66', '4.93', '19.07'],
      ['19.07', '4.93', '17.66', '6.34']
    ];
    for (const [x1, y1, x2, y2] of rays) {
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', x1);
      line.setAttribute('y1', y1);
      line.setAttribute('x2', x2);
      line.setAttribute('y2', y2);
      svg.appendChild(line);
    }
  } else {
    // Moon icon to switch to Ocean Dark
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z');
    svg.appendChild(path);
  }
  return svg;
}

function getCurrentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function applyTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  const root = document.documentElement;
  root.classList.add('is-theme-switching');
  root.setAttribute('data-theme', normalized);
  // Flush computed styles atomically so transitioned controls never flash inverted contrast
  void root.offsetHeight;
  root.classList.remove('is-theme-switching');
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

function getRoleLabel(obj) {
  return ROLE_DISPLAY_LABELS[obj?.account_role] || obj?.account_label || obj?.label || '';
}

function addDaysIso(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

function addMonthsKey(monthKey, deltaMonths) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + deltaMonths, 1));
  return dt.toISOString().slice(0, 7);
}

function getMondayOfWeek(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const offset = (dt.getUTCDay() + 6) % 7;
  return addDaysIso(isoDate, -offset);
}

function formatMonthTitle(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 15));
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dt);
}

function formatWeekTitle(mondayIso) {
  const sundayIso = addDaysIso(mondayIso, 6);
  const [y1, m1, d1] = mondayIso.split('-').map(Number);
  const [y2, m2, d2] = sundayIso.split('-').map(Number);
  const startDt = new Date(Date.UTC(y1, m1 - 1, d1));
  const endDt = new Date(Date.UTC(y2, m2 - 1, d2));
  const startFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(startDt);
  const endFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(endDt);
  return `${startFmt} to ${endFmt}`;
}

function formatDayHeading(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(dt);
}

function formatShortDate(isoTimestamp, timeZone = 'Asia/Kolkata') {
  if (!isoTimestamp) return 'To be scheduled';
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    month: 'short',
    day: 'numeric'
  }).format(dt);
}

function formatCompactTime(isoTimestamp, timeZone = 'Asia/Kolkata') {
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).formatToParts(dt);
  const hour = parts.find((p) => p.type === 'hour')?.value || '';
  const minute = parts.find((p) => p.type === 'minute')?.value || '00';
  const period = (parts.find((p) => p.type === 'dayPeriod')?.value || '').toLowerCase().startsWith('p') ? 'p' : 'a';
  return minute === '00' ? `${hour}${period}` : `${hour}:${minute}${period}`;
}

function formatFullTime(isoTimestamp, timeZone = 'Asia/Kolkata') {
  if (!isoTimestamp) return 'Pending publish time';
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(dt);
}

function formatClockOnly(isoTimestamp, timeZone = 'Asia/Kolkata') {
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit'
  }).format(dt);
}

function getTimeInMinutes(isoTimestamp, timeZone = 'Asia/Kolkata') {
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return 600;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(dt);
  const h = Number(parts.find((p) => p.type === 'hour')?.value || 10);
  const m = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  return h * 60 + m;
}

function getFilteredItems() {
  if (!state.data) return [];
  const q = state.filters.q.trim().toLowerCase();
  return state.data.items.filter((item) => {
    if (!state.checkedDepts.has(item.department_id)) return false;
    if (state.filters.format !== 'all') {
      if (state.filters.format === 'reels_combined') {
        if (item.format !== 'reel' && item.format !== 'short') return false;
      } else if (item.format !== state.filters.format) {
        return false;
      }
    }
    if (state.filters.account_role !== 'all' && item.account_role !== state.filters.account_role) return false;
    if (state.filters.status !== 'all' && item.status !== state.filters.status) return false;
    if (q) {
      const roleLabel = getRoleLabel(item);
      const hay = `${item.title} ${item.department_name} ${roleLabel} ${item.account_handle} ${item.topic_category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function hasAnyActiveFilter() {
  if (!state.data) return false;
  return (
    state.checkedDepts.size < state.data.departments.length ||
    state.filters.format !== 'all' ||
    state.filters.account_role !== 'all' ||
    state.filters.status !== 'all' ||
    state.filters.q.trim() !== ''
  );
}

async function fetchMonthData(monthKey) {
  const loadingBar = document.getElementById('loading-bar');
  const errBanner = document.getElementById('error-banner');
  loadingBar.hidden = false;
  errBanner.hidden = true;

  try {
    const res = await fetch(`/api/dashboard?month=${encodeURIComponent(monthKey)}`);
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(payload.error || `Unable to load calendar (${res.status})`);
    state.data = payload;
    state.todayIso = getTodayIso(payload.org.timezone || 'Asia/Kolkata');
    renderAll();
  } catch (err) {
    document.getElementById('error-banner-msg').textContent = err.message;
    errBanner.hidden = false;
  } finally {
    loadingBar.hidden = true;
  }
}

function updateExportLink() {
  const params = new URLSearchParams({ month: state.month });
  if (state.checkedDepts.size === 1) {
    params.set('department', Array.from(state.checkedDepts)[0]);
  }
  if (state.filters.format !== 'all') params.set('format', state.filters.format);
  if (state.filters.account_role !== 'all') params.set('account_role', state.filters.account_role);
  if (state.filters.status !== 'all') params.set('status', state.filters.status);
  document.getElementById('export-csv-link').href = `/api/export/csv?${params.toString()}`;
}

function renderAll() {
  if (!state.data) return;
  document.getElementById('org-title').textContent = 'TRH Content Calendar';
  document.title = `${state.data.org.name} Content Calendar`;
  updateHeaderPeriodTitle();
  updateExportLink();
  renderSidebar();
  renderDeliveryOverview();
  renderActiveStage();
}

function updateHeaderPeriodTitle() {
  const elTitle = document.getElementById('period-title');
  if (state.activeView === 'week') {
    const mon = getMondayOfWeek(state.selectedDate);
    elTitle.textContent = formatWeekTitle(mon);
  } else {
    elTitle.textContent = formatMonthTitle(state.month);
  }
}

function renderDeliveryOverview() {
  const container = document.getElementById('delivery-overview');
  if (!container || !state.data) return;

  const activeDepts = state.data.departments.filter((d) => state.checkedDepts.has(d.id));
  const reelsPosted = activeDepts.reduce((sum, d) => sum + d.reels.posted, 0);
  const reelsTarget = activeDepts.reduce((sum, d) => sum + d.reels.target, 0);
  const longPosted = activeDepts.reduce((sum, d) => sum + d.longVideos.posted, 0);
  const longTarget = activeDepts.reduce((sum, d) => sum + d.longVideos.target, 0);
  const queuedCount = activeDepts.reduce(
    (sum, d) => sum + (d.reels?.queued || 0) + (d.longVideos?.queued || 0),
    0
  );
  const failedCount = activeDepts.reduce(
    (sum, d) => sum + (d.reels?.failed || 0) + (d.longVideos?.failed || 0),
    0
  );

  const toggleFormatFilter = (formatValue) => {
    state.filters.format = state.filters.format === formatValue ? 'all' : formatValue;
    document.getElementById('filter-format').value = state.filters.format;
    if (state.activeView === 'channels' && state.filters.format !== 'all') {
      setActiveView('month');
      renderSidebar();
      renderDeliveryOverview();
      return;
    }
    renderAll();
  };

  const toggleStatusFilter = (statusValue) => {
    state.filters.status = state.filters.status === statusValue ? 'all' : statusValue;
    document.getElementById('filter-status').value = state.filters.status;
    if (state.activeView === 'channels' && state.filters.status !== 'all') {
      setActiveView('schedule');
      renderSidebar();
      renderDeliveryOverview();
      return;
    }
    renderAll();
  };

  const reelsSub =
    activeDepts.length === 4
      ? '25 per dept (100/month across Personal IG, Dept IG & cross-posts)'
      : `25 per dept (${reelsTarget}/month across selected departments)`;

  const longSub =
    activeDepts.length === 4
      ? '1 per week per department (16/month)'
      : `1 per week per department (${longTarget}/month)`;

  const queuedWord = queuedCount === 1 ? 'item' : 'items';
  const failedWord = failedCount === 1 ? 'item' : 'items';

  const items = [
    el(
      'button',
      {
        type: 'button',
        className: 'overview-item',
        'aria-pressed': state.filters.format === 'reels_combined' ? 'true' : 'false',
        onClick: () => toggleFormatFilter('reels_combined')
      },
      [
        el('div', { className: 'overview-head' }, [
          el('span', { className: 'overview-label', textContent: 'Reels & Shorts' }),
          el('span', { className: 'overview-metric', textContent: `${reelsPosted} / ${reelsTarget} live` })
        ]),
        el('span', { className: 'overview-sub', textContent: reelsSub })
      ]
    ),
    el(
      'button',
      {
        type: 'button',
        className: 'overview-item',
        'aria-pressed': state.filters.format === 'long_video' ? 'true' : 'false',
        onClick: () => toggleFormatFilter('long_video')
      },
      [
        el('div', { className: 'overview-head' }, [
          el('span', { className: 'overview-label', textContent: 'Weekly Long Videos' }),
          el('span', { className: 'overview-metric', textContent: `${longPosted} / ${longTarget} live` })
        ]),
        el('span', { className: 'overview-sub', textContent: longSub })
      ]
    ),
    el(
      'button',
      {
        type: 'button',
        className: 'overview-item',
        dataset: { tone: 'queued' },
        'aria-pressed': state.filters.status === 'queued' ? 'true' : 'false',
        onClick: () => toggleStatusFilter('queued')
      },
      [
        el('div', { className: 'overview-head' }, [
          el('span', { className: 'overview-label' }, [
            el('span', { className: 'status-dot', style: 'background: var(--status-queued)' }),
            el('span', { textContent: 'Publishing Today' })
          ]),
          el('span', { className: 'overview-metric', textContent: `${queuedCount} ${queuedWord}` })
        ]),
        el('span', {
          className: 'overview-sub',
          textContent: `${queuedCount} ${queuedWord} scheduled in today's window`
        })
      ]
    )
  ];

  if (failedCount > 0) {
    items.push(
      el(
        'button',
        {
          type: 'button',
          className: 'overview-item',
          dataset: { tone: 'failed' },
          'aria-pressed': state.filters.status === 'failed' ? 'true' : 'false',
          onClick: () => toggleStatusFilter('failed')
        },
        [
          el('div', { className: 'overview-head' }, [
            el('span', { className: 'overview-label' }, [
              el('span', { className: 'status-dot', style: 'background: var(--status-failed)' }),
              el('span', { textContent: 'Pending / Rescheduling' })
            ]),
            el('span', { className: 'overview-metric', textContent: `${failedCount} ${failedWord}` })
          ]),
          el('span', { className: 'overview-sub', textContent: 'Moving to next available slot' })
        ]
      )
    );
  }

  const bar = el(
    'div',
    {
      className: 'delivery-overview-bar',
      dataset: { columns: String(items.length) }
    },
    items
  );

  const nodes = [bar];
  if (hasAnyActiveFilter()) {
    const filteredCount = getFilteredItems().length;
    nodes.push(
      el('div', { className: 'overview-filter-bar' }, [
        el('span', {
          textContent: `Filtered view: ${filteredCount} ${filteredCount === 1 ? 'post' : 'posts'} shown`
        }),
        el('button', {
          type: 'button',
          className: 'text-action',
          textContent: 'Reset filters',
          onClick: resetAllFilters
        })
      ])
    );
  }

  container.replaceChildren(...nodes);
}

function renderSidebar() {
  renderMiniCalendar();
  renderDepartmentChecklist();
  renderQuotaSummary();
  const hasFilter =
    state.filters.format !== 'all' ||
    state.filters.account_role !== 'all' ||
    state.filters.status !== 'all' ||
    state.filters.q.trim() !== '';
  document.getElementById('clear-filters-btn').hidden = !hasFilter;
  document.getElementById('select-all-depts-btn').hidden = state.checkedDepts.size === state.data.departments.length;
}

function renderMiniCalendar() {
  const heading = document.getElementById('mini-cal-heading');
  const grid = document.getElementById('mini-grid');
  heading.textContent = formatMonthTitle(state.miniMonth);

  const [y, m] = state.miniMonth.split('-').map(Number);
  const firstDay = new Date(Date.UTC(y, m - 1, 1));
  const startOffset = (firstDay.getUTCDay() + 6) % 7;
  const gridStartIso = addDaysIso(`${state.miniMonth}-01`, -startOffset);

  const activeDaySet = new Set(
    getFilteredItems().map((item) => item.scheduled_at.slice(0, 10))
  );

  const nodes = [];
  for (let i = 0; i < 42; i++) {
    const dayIso = addDaysIso(gridStartIso, i);
    const dayNum = Number(dayIso.slice(8, 10));
    const isOutside = dayIso.slice(0, 7) !== state.miniMonth;
    const isToday = dayIso === state.todayIso;
    const isSelected = dayIso === state.selectedDate;
    const hasItems = activeDaySet.has(dayIso);

    const classes = ['mini-day'];
    if (isOutside) classes.push('is-outside');
    if (isToday) classes.push('is-today');
    if (isSelected) classes.push('is-selected');
    if (hasItems) classes.push('has-items');

    nodes.push(
      el('button', {
        type: 'button',
        className: classes.join(' '),
        textContent: String(dayNum),
        'aria-label': formatDayHeading(dayIso),
        onClick: () => {
          state.selectedDate = dayIso;
          const clickedMonth = dayIso.slice(0, 7);
          state.miniMonth = clickedMonth;
          if (clickedMonth !== state.month) {
            state.month = clickedMonth;
            fetchMonthData(clickedMonth);
          } else {
            renderAll();
          }
          if (window.innerWidth <= 900) {
            setSidebarOpen(false);
          }
        }
      })
    );
  }
  grid.replaceChildren(...nodes);
}

function renderDepartmentChecklist() {
  const container = document.getElementById('dept-checklist');
  const rows = state.data.departments.map((dept) => {
    const checked = state.checkedDepts.has(dept.id);
    const checkbox = el('input', {
      type: 'checkbox',
      checked,
      style: `accent-color: ${DEPT_COLORS[dept.id] || 'var(--accent)'}`,
      onChange: () => {
        if (checkbox.checked) {
          state.checkedDepts.add(dept.id);
        } else {
          state.checkedDepts.delete(dept.id);
        }
        renderAll();
      }
    });

    return el('label', { className: 'dept-check' }, [
      el('span', { className: 'dept-check-left' }, [
        checkbox,
        el('span', { className: 'dept-check-name', textContent: dept.name })
      ]),
      el('span', {
        className: 'dept-check-meta',
        textContent: `${dept.reels.posted}/${dept.reels.target}R  ${dept.longVideos.posted}/${dept.longVideos.target}L`
      })
    ]);
  });
  container.replaceChildren(...rows);
}

function renderQuotaSummary() {
  const container = document.getElementById('quota-summary');
  const activeDepts = state.data.departments.filter((d) => state.checkedDepts.has(d.id));
  const reelsPosted = activeDepts.reduce((sum, d) => sum + d.reels.posted, 0);
  const reelsTarget = activeDepts.reduce((sum, d) => sum + d.reels.target, 0);
  const longPosted = activeDepts.reduce((sum, d) => sum + d.longVideos.posted, 0);
  const longTarget = activeDepts.reduce((sum, d) => sum + d.longVideos.target, 0);

  const reelsPct = reelsTarget > 0 ? Math.min(100, Math.round((reelsPosted / reelsTarget) * 100)) : 0;
  const longPct = longTarget > 0 ? Math.min(100, Math.round((longPosted / longTarget) * 100)) : 0;

  const filtered = getFilteredItems();
  const postedLinksCount = filtered.filter((i) => i.status === 'posted' && safeHref(i.posted_url)).length;

  container.replaceChildren(
    el('div', { className: 'quota-row' }, [
      el('div', { className: 'quota-row-top' }, [
        el('span', { className: 'quota-label', textContent: 'Reels and Shorts' }),
        el('span', { className: 'quota-ratio', textContent: `${reelsPosted} / ${reelsTarget}` })
      ]),
      el('div', { className: 'progress-track' }, [
        el('div', { className: 'progress-fill', style: `width:${reelsPct}%` })
      ]),
      el('div', { className: 'quota-sub', textContent: '25 per department each month' })
    ]),
    el('div', { className: 'quota-row' }, [
      el('div', { className: 'quota-row-top' }, [
        el('span', { className: 'quota-label', textContent: 'Weekly Long Videos' }),
        el('span', { className: 'quota-ratio', textContent: `${longPosted} / ${longTarget}` })
      ]),
      el('div', { className: 'progress-track' }, [
        el('div', { className: 'progress-fill', style: `width:${longPct}%` })
      ]),
      el('div', { className: 'quota-sub', textContent: `${postedLinksCount} live links ready to watch` })
    ])
  );
}

function renderActiveStage() {
  if (state.activeView === 'month') renderMonthGrid();
  else if (state.activeView === 'week') renderWeekGrid();
  else if (state.activeView === 'schedule') renderScheduleAgenda();
  else if (state.activeView === 'channels') renderChannelsView();
}

function buildEventPill(item) {
  const tz = state.data.org.timezone || 'Asia/Kolkata';
  const timeText = formatCompactTime(item.scheduled_at, tz);
  return el(
    'button',
    {
      type: 'button',
      className: 'event-pill',
      dataset: { dept: item.department_id, status: item.status },
      title: `${item.department_name}: ${item.title} (${STATUS_LABELS[item.status] || item.status})`,
      onClick: () => openEventDialog(item)
    },
    [
      el('span', { className: 'event-dot', 'aria-hidden': 'true' }),
      el('span', { className: 'event-time', textContent: timeText }),
      el('span', { className: 'event-text', textContent: item.title }),
      item.status === 'posted' ? el('span', { className: 'event-state-icon' }, createCheckIcon()) : null
    ]
  );
}

function renderMonthGrid() {
  const grid = document.getElementById('month-grid');
  const [y, m] = state.month.split('-').map(Number);
  const firstDay = new Date(Date.UTC(y, m - 1, 1));
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const startOffset = (firstDay.getUTCDay() + 6) % 7;
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const gridStartIso = addDaysIso(`${state.month}-01`, -startOffset);

  const items = getFilteredItems();
  const byDay = new Map();
  for (const item of items) {
    const key = item.scheduled_at.slice(0, 10);
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(item);
  }

  const MAX_VISIBLE = 3;
  const cells = [];

  for (let i = 0; i < totalCells; i++) {
    const dayIso = addDaysIso(gridStartIso, i);
    const dayNum = Number(dayIso.slice(8, 10));
    const isOutside = dayIso.slice(0, 7) !== state.month;
    const isToday = dayIso === state.todayIso;
    const isSelected = dayIso === state.selectedDate;
    const dayItems = byDay.get(dayIso) || [];

    const visibleItems = dayItems.slice(0, MAX_VISIBLE);
    const overflowCount = dayItems.length - visibleItems.length;

    const cellClasses = ['month-cell'];
    if (isOutside) cellClasses.push('is-outside');
    if (isToday) cellClasses.push('is-today');
    if (isSelected) cellClasses.push('is-selected');

    const dayLabel =
      dayNum === 1 && !isOutside
        ? `${formatMonthTitle(state.month).slice(0, 3)} 1`
        : String(dayNum);

    cells.push(
      el('div', { className: cellClasses.join(' ') }, [
        el('div', { className: 'month-day-head' }, [
          el('span', { className: 'month-day-num', textContent: dayLabel })
        ]),
        ...visibleItems.map(buildEventPill),
        overflowCount > 0
          ? el('button', {
              type: 'button',
              className: 'more-btn',
              textContent: `+${overflowCount} more`,
              onClick: () => openDayDialog(dayIso, dayItems)
            })
          : null
      ])
    );
  }

  grid.replaceChildren(...cells);
}

function renderWeekGrid() {
  const head = document.getElementById('week-head');
  const body = document.getElementById('week-body');
  const tz = state.data.org.timezone || 'Asia/Kolkata';
  const mondayIso = getMondayOfWeek(state.selectedDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDaysIso(mondayIso, i));

  const headNodes = [
    el('div', { className: 'week-gutter-head', textContent: 'IST' }),
    ...weekDays.map((dayIso) => {
      const [y, m, d] = dayIso.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(dt);
      const isToday = dayIso === state.todayIso;
      return el('div', { className: `week-day-col-head ${isToday ? 'is-today' : ''}` }, [
        el('span', { className: 'week-day-name', textContent: weekday }),
        el('span', { className: 'week-day-num', textContent: String(d) })
      ]);
    })
  ];
  head.replaceChildren(...headNodes);

  const START_HOUR = 9;
  const END_HOUR = 21;
  const PX_PER_HOUR = 60;
  const gutterLabels = [];
  for (let h = START_HOUR; h <= END_HOUR; h++) {
    const label = h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`;
    gutterLabels.push(el('div', { className: 'week-hour-label', textContent: label }));
  }

  const items = getFilteredItems();
  const dayLanes = weekDays.map((dayIso) => {
    const dayItems = items
      .filter((item) => item.scheduled_at.slice(0, 10) === dayIso)
      .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at));

    const slots = new Map();
    for (const item of dayItems) {
      const mins = getTimeInMinutes(item.scheduled_at, tz);
      const bucket = Math.floor(mins / 45);
      if (!slots.has(bucket)) slots.set(bucket, []);
      slots.get(bucket).push(item);
    }

    const eventNodes = [];
    for (const group of slots.values()) {
      const count = group.length;
      group.forEach((item, idx) => {
        const mins = Math.max(START_HOUR * 60, Math.min(END_HOUR * 60, getTimeInMinutes(item.scheduled_at, tz)));
        const topPx = ((mins - START_HOUR * 60) / 60) * PX_PER_HOUR;
        const heightPx = 46;
        const widthPct = 100 / count;
        const leftPct = idx * widthPct;

        eventNodes.push(
          el(
            'button',
            {
              type: 'button',
              className: 'week-event',
              dataset: { dept: item.department_id, status: item.status },
              style: `top:${topPx}px; height:${heightPx}px; left:calc(${leftPct}% + 2px); width:calc(${widthPct}% - 4px);`,
              title: `${item.department_name}: ${item.title}`,
              onClick: () => openEventDialog(item)
            },
            [
              el('div', { className: 'week-event-title', textContent: item.title }),
              el('div', { className: 'week-event-meta' }, [
                el('span', { textContent: formatCompactTime(item.scheduled_at, tz) }),
                el('span', { textContent: item.department_name }),
                item.status === 'posted' ? createCheckIcon() : null
              ])
            ]
          )
        );
      });
    }

    return el('div', { className: dayIso === state.todayIso ? 'week-day-lane is-today' : 'week-day-lane' }, eventNodes);
  });

  const hourRows = Array.from({ length: END_HOUR - START_HOUR + 1 }, () =>
    el('div', { className: 'week-hour-row' })
  );

  body.replaceChildren(
    el('div', { className: 'week-hour-grid', 'aria-hidden': 'true' }, hourRows),
    el('div', { className: 'week-time-gutter' }, gutterLabels),
    ...dayLanes
  );
}

function renderScheduleAgenda() {
  const shell = document.getElementById('agenda-shell');
  const items = getFilteredItems();
  const tz = state.data.org.timezone || 'Asia/Kolkata';

  if (items.length === 0) {
    shell.replaceChildren(buildEmptyState());
    return;
  }

  const byDate = new Map();
  for (const item of items) {
    const dayIso = item.scheduled_at.slice(0, 10);
    if (!byDate.has(dayIso)) byDate.set(dayIso, []);
    byDate.get(dayIso).push(item);
  }

  const groups = Array.from(byDate.entries()).map(([dayIso, dayItems]) => {
    const [y, m, d] = dayIso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const dayLabel = new Intl.DateTimeFormat('en-US', { month: 'short', weekday: 'short', timeZone: 'UTC' }).format(dt);
    const isToday = dayIso === state.todayIso;

    const rows = dayItems.map((item) => {
      const liveHref = safeHref(item.posted_url);
      const roleLabel = getRoleLabel(item);
      return el('div', { className: 'agenda-row' }, [
        el('div', { className: 'agenda-time', textContent: formatClockOnly(item.scheduled_at, tz) }),
        el('div', { className: 'agenda-main' }, [
          el(
            'button',
            {
              type: 'button',
              className: 'agenda-title-btn',
              onClick: () => openEventDialog(item)
            },
            [
              el('span', {
                className: 'event-dot',
                style: `background: ${DEPT_COLORS[item.department_id] || 'var(--accent)'}`
              }),
              el('span', { textContent: item.title })
            ]
          ),
          el('div', {
            className: 'agenda-sub',
            textContent: `${item.department_name}, ${roleLabel} (${item.account_handle}), ${FORMAT_LABELS[item.format] || item.format}`
          })
        ]),
        el('span', { className: 'status-label', dataset: { status: item.status } }, [
          el('span', { className: 'status-dot' }),
          el('span', { textContent: STATUS_LABELS[item.status] || item.status })
        ]),
        liveHref
          ? el(
              'a',
              {
                className: 'watch-link',
                href: liveHref,
                target: '_blank',
                rel: 'noopener noreferrer'
              },
              [el('span', { textContent: 'Watch Live Post' }), createExternalIcon()]
            )
          : el('button', {
              type: 'button',
              className: 'text-action',
              textContent: 'Details',
              onClick: () => openEventDialog(item)
            })
      ]);
    });

    return el('div', { className: 'agenda-day-group' }, [
      el('div', { className: `agenda-date-col ${isToday ? 'is-today' : ''}` }, [
        el('span', { className: 'agenda-date-num', textContent: String(d) }),
        el('span', { className: 'agenda-date-label', textContent: dayLabel })
      ]),
      el('div', { className: 'agenda-items' }, rows)
    ]);
  });

  shell.replaceChildren(...groups);
}

function renderChannelsView() {
  const shell = document.getElementById('channels-shell');
  const activeDepts = state.data.departments.filter((d) => state.checkedDepts.has(d.id));
  const tz = state.data.org.timezone || 'Asia/Kolkata';

  if (activeDepts.length === 0) {
    shell.replaceChildren(buildEmptyState());
    return;
  }

  const itemById = new Map(state.data.items.map((item) => [item.id, item]));

  const summaryBanner = el('p', {
    className: 'channels-summary-note',
    textContent:
      '4 medical departments across 16 dedicated channels (YouTube Channel, Instagram Doctor Personal, Instagram Department Clinic, and Facebook Page per department). Monthly goal per department: 25 Reels/Shorts and 4 Weekly Long Videos.'
  });

  const sections = activeDepts.map((dept) => {
    const deptAccounts = state.data.accounts.filter((a) => a.department_id === dept.id);
    const weeklySlots = Array.isArray(dept.longVideos?.weeklySlots) ? dept.longVideos.weeklySlots : [];

    const weekNodes = weeklySlots.map((slot) => {
      const slotHref = safeHref(slot.postedUrl);
      const matchedItem = slot.itemId ? itemById.get(slot.itemId) : null;
      const statusText = STATUS_LABELS[slot.status] || slot.status;

      return el('div', { className: 'weekly-slot-cell' }, [
        el('div', { className: 'weekly-slot-top' }, [
          el('span', { className: 'weekly-slot-week', textContent: `Week ${slot.week}` }),
          el('span', { className: 'status-label', dataset: { status: slot.status } }, [
            el('span', { className: 'status-dot' }),
            el('span', { textContent: statusText })
          ])
        ]),
        slot.title && matchedItem
          ? el('button', {
              type: 'button',
              className: 'weekly-slot-title-btn',
              textContent: slot.title,
              onClick: () => openEventDialog(matchedItem)
            })
          : el('span', {
              className: 'weekly-slot-date',
              textContent: slot.title || 'Slot open for scheduling'
            }),
        el('div', { className: 'weekly-slot-foot' }, [
          el('span', {
            className: 'weekly-slot-date',
            textContent: slot.scheduledAt ? formatShortDate(slot.scheduledAt, tz) : 'Pending date'
          }),
          slotHref
            ? el(
                'a',
                {
                  className: 'watch-link-subtle',
                  href: slotHref,
                  target: '_blank',
                  rel: 'noopener noreferrer'
                },
                [el('span', { textContent: 'Watch Live Post' }), createExternalIcon()]
              )
            : null
        ])
      ]);
    });

    const cells = deptAccounts.map((acc) => {
      const profileHref = safeHref(acc.profile_url);
      const latestHref = acc.latestPosted ? safeHref(acc.latestPosted.posted_url) : null;
      const roleLabel = getRoleLabel(acc);
      const roleDesc = ROLE_DESCRIPTIONS[acc.account_role] || PLATFORM_LABELS[acc.platform] || '';
      const countText =
        acc.account_role === 'youtube_channel'
          ? `Shorts: ${acc.reelsPosted} / ${acc.reelsPlanned}  ·  Long videos: ${acc.longPosted} / ${acc.longPlanned}`
          : `Reels: ${acc.reelsPosted} / ${acc.reelsPlanned} live this month`;

      return el('div', { className: 'channel-cell' }, [
        el('div', { className: 'channel-type', textContent: roleLabel }),
        el('div', { className: 'channel-role-desc', textContent: roleDesc }),
        profileHref
          ? el(
              'a',
              {
                className: 'channel-handle',
                href: profileHref,
                target: '_blank',
                rel: 'noopener noreferrer'
              },
              [el('span', { textContent: acc.handle }), createExternalIcon()]
            )
          : el('div', { className: 'channel-handle', textContent: acc.handle }),
        el('div', {
          className: 'channel-counts',
          textContent: countText
        }),
        el('div', { className: 'channel-latest' }, [
          latestHref
            ? [
                el('span', { className: 'channel-latest-title', textContent: acc.latestPosted.title }),
                el(
                  'a',
                  {
                    className: 'watch-link-subtle',
                    href: latestHref,
                    target: '_blank',
                    rel: 'noopener noreferrer'
                  },
                  [el('span', { textContent: 'Watch Live Post' }), createExternalIcon()]
                )
              ]
            : el('span', { textContent: 'Upcoming slots scheduled this month' })
        ].flat())
      ]);
    });

    return el('section', { className: 'channel-dept-section' }, [
      el('div', { className: 'channel-dept-head' }, [
        el('div', { className: 'channel-dept-identity' }, [
          el('h3', { className: 'channel-dept-title' }, [
            el('span', {
              className: 'event-dot',
              style: `background:${DEPT_COLORS[dept.id] || 'var(--accent)'}`
            }),
            el('span', { textContent: dept.name })
          ]),
          el('span', { className: 'channel-dept-lead', textContent: dept.lead_doctor })
        ]),
        el('span', {
          className: 'channel-dept-quota',
          textContent: `Goal: ${dept.reels.posted} / ${dept.reels.target} Reels & Shorts  ·  ${dept.longVideos.posted} / ${dept.longVideos.target} Weekly Long Videos`
        })
      ]),
      weeklySlots.length > 0
        ? el('div', { className: 'weekly-band-label', textContent: 'Weekly Long Videos (Weeks 1 to 4)' })
        : null,
      weeklySlots.length > 0 ? el('div', { className: 'weekly-slots-band' }, weekNodes) : null,
      el('div', { className: 'channel-row-grid' }, cells)
    ]);
  });

  shell.replaceChildren(summaryBanner, ...sections);
}

function buildEmptyState() {
  return el('div', { className: 'empty-state' }, [
    el('h3', { textContent: 'No scheduled videos match these filters' }),
    el('p', { textContent: 'Turn on all departments in the left panel or reset your active filters.' }),
    el('button', {
      type: 'button',
      className: 'btn btn-ghost',
      textContent: 'Show all scheduled videos',
      onClick: resetAllFilters
    })
  ]);
}

function openEventDialog(item) {
  const dialog = document.getElementById('event-dialog');
  const titleEl = document.getElementById('event-dialog-title');
  const body = document.getElementById('event-dialog-body');
  const tz = state.data.org.timezone || 'Asia/Kolkata';
  const liveHref = safeHref(item.posted_url);
  const profileHref = safeHref(item.account_profile_url);
  const roleLabel = getRoleLabel(item);

  titleEl.textContent = item.title;

  const liveCallout = liveHref
    ? el('div', { className: 'dialog-live-callout' }, [
        el('span', {
          className: 'dialog-live-copy',
          textContent: `Live post published on ${PLATFORM_LABELS[item.platform] || roleLabel}`
        }),
        el(
          'a',
          {
            className: 'btn btn-primary',
            href: liveHref,
            target: '_blank',
            rel: 'noopener noreferrer'
          },
          [el('span', { textContent: 'Watch Live Post' }), createExternalIcon()]
        )
      ])
    : null;

  const channelNode = profileHref
    ? el(
        'a',
        {
          href: profileHref,
          target: '_blank',
          rel: 'noopener noreferrer'
        },
        `${roleLabel} (${item.account_handle})`
      )
    : `${roleLabel} (${item.account_handle})`;

  const dl = el('dl', { className: 'detail-dl' }, [
    el('dt', { textContent: 'Department' }),
    el('dd', { textContent: item.department_name }),
    el('dt', { textContent: 'Channel' }),
    el('dd', {}, channelNode),
    el('dt', { textContent: 'Format' }),
    el('dd', { textContent: `${FORMAT_LABELS[item.format] || item.format}, Week ${item.week_of_month}` }),
    el('dt', { textContent: 'Scheduled slot' }),
    el('dd', { textContent: formatFullTime(item.scheduled_at, tz) }),
    el('dt', { textContent: 'Status' }),
    el('dd', {}, [
      el('span', { className: 'status-label', dataset: { status: item.status } }, [
        el('span', { className: 'status-dot' }),
        el('span', { textContent: STATUS_LABELS[item.status] || item.status })
      ])
    ]),
    el('dt', { textContent: 'Published at' }),
    el('dd', { textContent: item.posted_at ? formatFullTime(item.posted_at, tz) : 'Pending scheduled time' }),
    el('dt', { textContent: 'Delivery update' }),
    el('dd', { textContent: CLIENT_DELIVERY_NOTES[item.status] || 'On schedule' })
  ]);

  const actions = el('div', { className: 'dialog-actions' }, [
    el('button', {
      type: 'button',
      className: 'btn btn-ghost',
      textContent: 'Close',
      onClick: () => dialog.close()
    })
  ]);

  body.replaceChildren(...[liveCallout, dl, actions].filter(Boolean));
  if (!dialog.open) dialog.showModal();
}

function openDayDialog(dayIso, dayItems) {
  const dialog = document.getElementById('day-dialog');
  const titleEl = document.getElementById('day-dialog-title');
  const body = document.getElementById('day-dialog-body');
  const tz = state.data.org.timezone || 'Asia/Kolkata';

  titleEl.textContent = formatDayHeading(dayIso);

  const list = el(
    'div',
    { className: 'day-list' },
    dayItems.map((item) => {
      const pill = buildEventPill(item);
      pill.addEventListener('click', () => {
        dialog.close();
      });
      return el('div', { className: 'day-list-item' }, [
        pill,
        el('div', {
          className: 'agenda-sub',
          style: 'padding: 0.25rem 0.4375rem 0;',
          textContent: `${item.department_name}, ${getRoleLabel(item)} (${formatClockOnly(item.scheduled_at, tz)})`
        })
      ]);
    })
  );

  body.replaceChildren(list);
  if (!dialog.open) dialog.showModal();
}

function setActiveView(viewName) {
  state.activeView = viewName;
  for (const tab of document.querySelectorAll('#view-tablist [role="tab"]')) {
    const selected = tab.dataset.view === viewName;
    tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    tab.tabIndex = selected ? 0 : -1;
    const panel = document.querySelector(`[aria-labelledby="${tab.id}"]`);
    if (panel) {
      panel.hidden = !selected;
    }
  }
  if (state.data) {
    updateHeaderPeriodTitle();
    renderActiveStage();
  }
}

function setSidebarOpen(open) {
  state.sidebarOpen = open;
  const shell = document.getElementById('cal-shell');
  const sidebar = document.getElementById('cal-sidebar');
  const btn = document.getElementById('sidebar-toggle-btn');
  const backdrop = document.getElementById('drawer-backdrop');
  const isMobile = window.innerWidth <= 900;
  shell.classList.toggle('is-sidebar-collapsed', !open);
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  backdrop.hidden = !(open && isMobile);
  if (sidebar) sidebar.inert = isMobile && !open;
}

function resetAllFilters() {
  state.checkedDepts = new Set(['sexology', 'gynecology', 'general', 'orthopedic']);
  state.filters = { format: 'all', account_role: 'all', status: 'all', q: '' };
  document.getElementById('search-input').value = '';
  document.getElementById('filter-format').value = 'all';
  document.getElementById('filter-role').value = 'all';
  document.getElementById('filter-status').value = 'all';
  renderAll();
}

function setupDialogs() {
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
  document.addEventListener('click', (event) => {
    const closeBtn = event.target.closest('[data-close-dialog]');
    if (closeBtn) {
      const dlg = document.getElementById(closeBtn.getAttribute('data-close-dialog'));
      if (dlg) dlg.close();
    }
  });
}

function stepMainPeriod(direction) {
  if (state.activeView === 'week') {
    const nextSelected = addDaysIso(state.selectedDate, direction * 7);
    state.selectedDate = nextSelected;
    const nextMonth = nextSelected.slice(0, 7);
    state.miniMonth = nextMonth;
    if (nextMonth !== state.month) {
      state.month = nextMonth;
      fetchMonthData(nextMonth);
      return;
    }
    renderAll();
  } else {
    const nextMonth = addMonthsKey(state.month, direction);
    state.month = nextMonth;
    state.miniMonth = nextMonth;
    state.selectedDate = `${nextMonth}-01`;
    fetchMonthData(nextMonth);
  }
}

function bindEvents() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      applyTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark');
    });
  }

  document.getElementById('sidebar-toggle-btn').addEventListener('click', () => {
    setSidebarOpen(!state.sidebarOpen);
  });
  document.getElementById('drawer-backdrop').addEventListener('click', () => {
    setSidebarOpen(false);
    document.getElementById('sidebar-toggle-btn').focus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.sidebarOpen && window.innerWidth <= 900) {
      setSidebarOpen(false);
      document.getElementById('sidebar-toggle-btn').focus();
    }
  });
  let wasMobile = window.innerWidth <= 900;
  window.addEventListener('resize', () => {
    const isNowMobile = window.innerWidth <= 900;
    if (isNowMobile !== wasMobile) {
      wasMobile = isNowMobile;
      setSidebarOpen(!isNowMobile);
    } else {
      setSidebarOpen(state.sidebarOpen);
    }
  });

  document.getElementById('today-btn').addEventListener('click', () => {
    const todayMonth = state.todayIso.slice(0, 7);
    state.selectedDate = state.todayIso;
    state.miniMonth = todayMonth;
    if (todayMonth !== state.month) {
      state.month = todayMonth;
      fetchMonthData(todayMonth);
    } else {
      renderAll();
    }
  });

  document.getElementById('prev-period-btn').addEventListener('click', () => stepMainPeriod(-1));
  document.getElementById('next-period-btn').addEventListener('click', () => stepMainPeriod(1));

  document.getElementById('mini-prev-btn').addEventListener('click', () => {
    state.miniMonth = addMonthsKey(state.miniMonth, -1);
    renderMiniCalendar();
  });
  document.getElementById('mini-next-btn').addEventListener('click', () => {
    state.miniMonth = addMonthsKey(state.miniMonth, 1);
    renderMiniCalendar();
  });

  const tablist = document.getElementById('view-tablist');
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  tablist.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) setActiveView(tab.dataset.view);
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
      setActiveView(tabs[next].dataset.view);
      tabs[next].focus();
    }
  });

  const debounceSearch = (() => {
    let timer;
    return (val) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        state.filters.q = val;
        renderAll();
      }, 150);
    };
  })();

  document.getElementById('search-input').addEventListener('input', (e) => debounceSearch(e.target.value));
  document.getElementById('filter-format').addEventListener('change', (e) => {
    state.filters.format = e.target.value;
    renderAll();
  });
  document.getElementById('filter-role').addEventListener('change', (e) => {
    state.filters.account_role = e.target.value;
    renderAll();
  });
  document.getElementById('filter-status').addEventListener('change', (e) => {
    state.filters.status = e.target.value;
    renderAll();
  });

  document.getElementById('select-all-depts-btn').addEventListener('click', () => {
    state.checkedDepts = new Set(['sexology', 'gynecology', 'general', 'orthopedic']);
    renderAll();
  });
  document.getElementById('clear-filters-btn').addEventListener('click', resetAllFilters);
  document.getElementById('retry-load-btn').addEventListener('click', () => fetchMonthData(state.month));
}

function init() {
  const params = new URLSearchParams(window.location.search);
  const urlMonth = params.get('month');
  if (urlMonth && /^\d{4}-\d{2}$/.test(urlMonth)) {
    state.month = urlMonth;
    state.miniMonth = urlMonth;
    state.selectedDate = `${urlMonth}-01`;
  }

  applyTheme(getCurrentTheme());
  setupDialogs();
  setSidebarOpen(state.sidebarOpen);
  bindEvents();
  setActiveView('month');
  fetchMonthData(state.month);
}

init();
