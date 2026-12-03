const DEPT_COLORS = {
  sexology: 'var(--dept-sexology)',
  gynecology: 'var(--dept-gynecology)',
  general: 'var(--dept-general)',
  orthopedic: 'var(--dept-orthopedic)'
};

const FORMAT_LABELS = {
  reel: 'Reel',
  short: 'YT Short',
  long_video: 'Long Video'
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
  selectedDate: initialToday,
  todayIso: initialToday,
  activeDept: 'all',
  filters: {
    format: 'all',
    account_role: 'all',
    status: 'all',
    q: ''
  },
  data: null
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

function formatMonthTitle(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 15));
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dt);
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

function getActiveDepartments() {
  if (!state.data) return [];
  if (state.activeDept === 'all') return state.data.departments;
  return state.data.departments.filter((d) => d.id === state.activeDept);
}

function getFilteredItems() {
  if (!state.data) return [];
  const q = state.filters.q.trim().toLowerCase();
  return state.data.items.filter((item) => {
    if (state.activeDept !== 'all' && item.department_id !== state.activeDept) return false;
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
  return (
    state.activeDept !== 'all' ||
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
  if (state.activeDept !== 'all') {
    params.set('department', state.activeDept);
  }
  if (state.filters.format !== 'all') params.set('format', state.filters.format);
  if (state.filters.account_role !== 'all') params.set('account_role', state.filters.account_role);
  if (state.filters.status !== 'all') params.set('status', state.filters.status);
  document.getElementById('export-csv-link').href = `/api/export/csv?${params.toString()}`;
}

function renderAll() {
  if (!state.data) return;
  const monthTitle = formatMonthTitle(state.month);
  document.getElementById('org-title').textContent = 'TRH Content Calendar';
  document.getElementById('page-heading').textContent = `${monthTitle} Content Calendar`;
  document.getElementById('period-title').textContent = monthTitle;
  document.title = `${state.data.org.name} Content Calendar`;

  updateExportLink();
  renderDeliveryOverview();
  renderDeptPills();
  document.getElementById('clear-filters-btn').hidden = !hasAnyActiveFilter();
  renderActiveStage();
}

function renderDeliveryOverview() {
  const container = document.getElementById('delivery-overview');
  if (!container || !state.data) return;

  const activeDepts = getActiveDepartments();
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
      return;
    }
    renderAll();
  };

  const toggleStatusFilter = (statusValue) => {
    state.filters.status = state.filters.status === statusValue ? 'all' : statusValue;
    document.getElementById('filter-status').value = state.filters.status;
    if (state.activeView === 'channels' && state.filters.status !== 'all') {
      setActiveView('schedule');
      return;
    }
    renderAll();
  };

  const reelsSub =
    state.activeDept === 'all'
      ? '25 per dept (100/month across Personal IG, Dept IG & cross-posts)'
      : `25/month for ${activeDepts[0]?.name || 'department'}`;

  const longSub =
    state.activeDept === 'all'
      ? '1 per week per department (16/month)'
      : `1 per week for ${activeDepts[0]?.name || 'department'} (4/month)`;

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
          textContent: 'Reset all filters',
          onClick: resetAllFilters
        })
      ])
    );
  }

  container.replaceChildren(...nodes);
}

function renderDeptPills() {
  const container = document.getElementById('dept-pills');
  if (!container || !state.data) return;

  const pills = [
    el('button', {
      type: 'button',
      className: 'dept-pill-btn',
      'aria-pressed': state.activeDept === 'all' ? 'true' : 'false',
      onClick: () => {
        state.activeDept = 'all';
        renderAll();
      }
    }, [
      el('span', { textContent: 'All' })
    ]),
    ...state.data.departments.map((dept) => {
      const isSelected = state.activeDept === dept.id;
      return el(
        'button',
        {
          type: 'button',
          className: 'dept-pill-btn',
          'aria-pressed': isSelected ? 'true' : 'false',
          onClick: () => {
            state.activeDept = isSelected ? 'all' : dept.id;
            renderAll();
          }
        },
        [
          el('span', {
            className: 'event-dot',
            style: `background: ${DEPT_COLORS[dept.id] || 'var(--accent)'}`
          }),
          el('span', { textContent: dept.name })
        ]
      );
    })
  ];

  container.replaceChildren(...pills);
}

function renderActiveStage() {
  if (state.activeView === 'month') renderMonthGrid();
  else if (state.activeView === 'schedule') renderScheduleList();
  else if (state.activeView === 'channels') renderChannelsView();
}

function buildCalendarCard(item) {
  const tz = state.data.org.timezone || 'Asia/Kolkata';
  const timeText = formatCompactTime(item.scheduled_at, tz);
  const liveHref = safeHref(item.posted_url);
  const cardStatusText = item.status === 'posted' ? 'Live' : (STATUS_LABELS[item.status] || item.status);

  return el('div', { className: 'cal-card', dataset: { dept: item.department_id, status: item.status } }, [
    el(
      'button',
      {
        type: 'button',
        className: 'cal-card-open',
        onClick: () => openEventDialog(item)
      },
      [
        el('span', { className: 'cal-card-title', textContent: item.title }),
        el('span', { className: 'cal-card-meta' }, [
          el('span', { className: 'cal-card-dept-wrap' }, [
            el('span', {
              className: 'event-dot',
              style: `background: ${DEPT_COLORS[item.department_id] || 'var(--accent)'}`
            }),
            el('span', { className: 'cal-card-dept', textContent: item.department_name })
          ]),
          el('span', { textContent: timeText })
        ])
      ]
    ),
    el('div', { className: 'cal-card-foot' }, [
      el('span', { className: 'status-label', dataset: { status: item.status } }, [
        el('span', { className: 'status-dot' }),
        el('span', { textContent: cardStatusText })
      ]),
      liveHref
        ? el(
            'a',
            {
              className: 'cal-card-watch',
              href: liveHref,
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            [el('span', { textContent: 'Watch Live' }), createExternalIcon()]
          )
        : el('span', { className: 'month-day-count', textContent: FORMAT_LABELS[item.format] || item.format })
    ])
  ]);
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
          el('span', { className: 'month-day-num', textContent: dayLabel }),
          dayItems.length > 0
            ? el('span', { className: 'month-day-count', textContent: `${dayItems.length} ${dayItems.length === 1 ? 'post' : 'posts'}` })
            : null
        ]),
        ...visibleItems.map(buildCalendarCard),
        overflowCount > 0
          ? el('button', {
              type: 'button',
              className: 'more-btn',
              textContent: `+${overflowCount} more on ${dayLabel}`,
              onClick: () => openDayDialog(dayIso, dayItems)
            })
          : null
      ])
    );
  }

  grid.replaceChildren(...cells);
}

function renderScheduleList() {
  const shell = document.getElementById('agenda-shell');
  const items = getFilteredItems();
  const tz = state.data.org.timezone || 'Asia/Kolkata';

  if (items.length === 0) {
    shell.replaceChildren(buildEmptyState());
    return;
  }

  const rows = items.map((item) => {
    const liveHref = safeHref(item.posted_url);
    const roleLabel = getRoleLabel(item);
    return el('tr', {}, [
      el('th', { scope: 'row' }, [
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
        )
      ]),
      el('td', { textContent: item.department_name }),
      el('td', {}, [
        el('span', { textContent: roleLabel }),
        el('span', { className: 'table-sub', textContent: item.account_handle })
      ]),
      el('td', { className: 'tabular', textContent: `${FORMAT_LABELS[item.format] || item.format} · W${item.week_of_month}` }),
      el('td', { className: 'tabular', textContent: formatFullTime(item.scheduled_at, tz) }),
      el('td', {}, [
        el('span', { className: 'status-label', dataset: { status: item.status } }, [
          el('span', { className: 'status-dot' }),
          el('span', { textContent: STATUS_LABELS[item.status] || item.status })
        ])
      ]),
      el('td', {}, [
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
      ])
    ]);
  });

  const table = el('table', { className: 'notion-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { scope: 'col', textContent: 'Video Title' }),
        el('th', { scope: 'col', textContent: 'Department' }),
        el('th', { scope: 'col', textContent: 'Channel' }),
        el('th', { scope: 'col', textContent: 'Format' }),
        el('th', { scope: 'col', textContent: 'Scheduled' }),
        el('th', { scope: 'col', textContent: 'Status' }),
        el('th', { scope: 'col', textContent: 'Live Post' })
      ])
    ]),
    el('tbody', {}, rows)
  ]);

  shell.replaceChildren(table);
}

function renderChannelsView() {
  const shell = document.getElementById('channels-shell');
  const activeDepts = getActiveDepartments();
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
    const reelsPct = dept.reels.target > 0 ? Math.min(100, Math.round((dept.reels.posted / dept.reels.target) * 100)) : 0;
    const longPct = dept.longVideos.target > 0 ? Math.min(100, Math.round((dept.longVideos.posted / dept.longVideos.target) * 100)) : 0;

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
        el('div', { className: 'channel-dept-goals' }, [
          el('div', { className: 'dept-goal-meter' }, [
            el('span', { textContent: `Reels & Shorts: ${dept.reels.posted} / ${dept.reels.target}` }),
            el('div', { className: 'progress-track' }, [
              el('div', { className: 'progress-fill', style: `width:${reelsPct}%` })
            ])
          ]),
          el('div', { className: 'dept-goal-meter' }, [
            el('span', { textContent: `Long Videos: ${dept.longVideos.posted} / ${dept.longVideos.target}` }),
            el('div', { className: 'progress-track' }, [
              el('div', { className: 'progress-fill', style: `width:${longPct}%` })
            ])
          ])
        ])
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
    el('p', { textContent: 'Select All Departments or reset your active filters to see the full schedule.' }),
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

  titleEl.textContent = formatDayHeading(dayIso);

  const list = el(
    'div',
    { className: 'day-list' },
    dayItems.map((item) => {
      const card = buildCalendarCard(item);
      const openBtn = card.querySelector('.cal-card-open');
      if (openBtn) {
        openBtn.addEventListener('click', () => {
          dialog.close();
        });
      }
      return card;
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
    renderAll();
  }
}

function resetAllFilters() {
  state.activeDept = 'all';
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

function stepMonth(direction) {
  const nextMonth = addMonthsKey(state.month, direction);
  state.month = nextMonth;
  state.selectedDate = `${nextMonth}-01`;
  fetchMonthData(nextMonth);
}

function bindEvents() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      applyTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark');
    });
  }

  document.getElementById('today-btn').addEventListener('click', () => {
    const todayMonth = state.todayIso.slice(0, 7);
    state.selectedDate = state.todayIso;
    if (todayMonth !== state.month) {
      state.month = todayMonth;
      fetchMonthData(todayMonth);
    } else {
      renderAll();
    }
  });

  document.getElementById('prev-period-btn').addEventListener('click', () => stepMonth(-1));
  document.getElementById('next-period-btn').addEventListener('click', () => stepMonth(1));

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

  document.getElementById('clear-filters-btn').addEventListener('click', resetAllFilters);
  document.getElementById('retry-load-btn').addEventListener('click', () => fetchMonthData(state.month));
}

function init() {
  const params = new URLSearchParams(window.location.search);
  const urlMonth = params.get('month');
  if (urlMonth && /^\d{4}-\d{2}$/.test(urlMonth)) {
    state.month = urlMonth;
    state.selectedDate = `${urlMonth}-01`;
  }

  applyTheme(getCurrentTheme());
  setupDialogs();
  bindEvents();
  setActiveView('month');
  fetchMonthData(state.month);
}

init();
