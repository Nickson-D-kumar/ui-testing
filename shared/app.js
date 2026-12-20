(function () {
  'use strict';
  var K = window.KIT, NOW = new Date();
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var key = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var fmt = function (d, o) { return new Intl.DateTimeFormat('en-GB', o).format(d); };
  var D = function (n) { return new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + n, 9); };
  var dd = function (d) { return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(NOW.getFullYear(), NOW.getMonth(), NOW.getDate())) / 864e5); };
  var TK = key(NOW);
  var COL = { teal: '#0d9488', violet: '#6d3fd1', green: '#16a34a', orange: '#ea7a1a' };
  var CH = [['Global', 'GL'], ['Chennai', 'CH'], ['Singapore', 'SG'], ['Bangalore', 'BL'], ['Dubai', 'DX']];
  var EV = [
    { id: 1, title: 'Walk & Talk 2026', s: 'Walk & Talk', ch: 'Chennai', type: 'Community', venue: 'Cubbon Trail, Chennai', date: D(0), cap: 150, reg: 138, chk: 64, img: 'walk', tone: 'teal' },
    { id: 2, title: 'Singapore Annual Gala Dinner', s: 'Gala Dinner', ch: 'Singapore', type: 'Social', venue: 'Marina Bay Sands, Singapore', date: D(4), cap: 130, reg: 102, chk: 0, img: 'gala', tone: 'violet' },
    { id: 3, title: 'Bangalore Tech Summit', s: 'Tech Summit', ch: 'Bangalore', type: 'Technology', venue: 'Bangalore International Centre', date: D(9), cap: 220, reg: 170, chk: 0, img: 'summit', tone: 'green' },
    { id: 4, title: 'Dubai Global Meetup', s: 'Global Meetup', ch: 'Dubai', type: 'Community', venue: 'Dubai World Trade Centre', date: D(15), cap: 100, reg: 76, chk: 0, img: '', tone: 'orange' }
  ];
  var left = function (e) { return e.cap - e.reg; }, pct = function (e) { return Math.round(e.reg / e.cap * 100); };
  var S = { page: location.hash === '#calendar' ? 'calendar' : 'dashboard', chapter: 'Global', month: new Date(NOW.getFullYear(), NOW.getMonth(), 1), sel: TK, type: '', q: '', modal: null, mobMenu: false };
  var root = document.getElementById('app');

  function scope() {
    var q = S.q.trim().toLowerCase();
    return EV.filter(function (e) {
      return (S.chapter === 'Global' || e.ch === S.chapter) && (!S.type || e.type === S.type) && (e.title + e.venue + e.ch).toLowerCase().indexOf(q) > -1;
    });
  }
  var sum = function (l, k) { return l.reduce(function (s, e) { return s + e[k]; }, 0); };
  var tint = function (e) { return '--c:' + COL[e.tone] + ';'; };
  var img = function (e) { return e.img ? "background-image:url('images/" + e.img + ".webp');" : ''; };

  function monthDates(m) {
    var first = new Date(m.getFullYear(), m.getMonth(), 1), lead = (first.getDay() + 6) % 7;
    var total = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), out = [];
    for (var i = 0; i < Math.ceil((lead + total) / 7) * 7; i++) out.push(new Date(first.getFullYear(), first.getMonth(), 1 + i - lead));
    return out;
  }

  /* ---------- shell ---------- */
  function shell(main) {
    var frameworks = [['tailwind', 'Tailwind CSS'], ['bootstrap', 'Bootstrap'], ['fomantic', 'Fomantic UI']];
    var nav = [['dashboard', 'Dashboard', 'dash'], ['calendar', 'Calendar', 'cal']];
    var mobItems = nav.map(function (n) { return '<button type="button" role="menuitem" class="mob-menu-item ' + (S.page === n[0] ? 'on' : '') + '" data-act="page" data-v="' + n[0] + '">' + K.icon(n[2]) + n[1] + '</button>'; }).join('') +
      '<button type="button" role="menuitem" class="mob-menu-item" data-act="soon">' + K.icon('check') + 'My Check-ins</button>';
    return '<div class="compare"><span>UI base:</span>' + frameworks.map(function (f) { return '<a href="' + f[0] + '.html' + location.hash + '" class="' + (K.name === f[0] ? 'on' : '') + '">' + f[1] + '</a>'; }).join('') + '</div>' +
      '<header class="topbar"><div class="mob-nav"><button type="button" class="mob-menu-btn" data-act="mobmenu" aria-label="Toggle navigation menu" aria-expanded="' + (S.mobMenu ? 'true' : 'false') + '" aria-controls="mob-menu-popup">' + K.icon('menu') + '</button><div id="mob-menu-popup" class="mob-menu-popup' + (S.mobMenu ? ' open' : '') + '" role="menu" aria-label="Mobile navigation" aria-hidden="' + (S.mobMenu ? 'false' : 'true') + '">' + mobItems + '</div></div>' +
      '<div class="brand"><span class="logo">' + K.icon('event') + '</span><div><b>NEC AA Events</b><small>Alumni Association</small></div></div>' +
      '<div class="searchwrap">' + K.search('q', "Search events or chapters\u2026", S.q) + '</div>' +
      '<div class="right"><span>' + K.icon('bell') + '</span><span class="avatar">AM</span><div class="userbox"><b>Ananya M.</b><br><small class="muted">Organizer</small></div></div></header>' +
      '<div class="shell"><aside class="side"><h6>Workspace</h6>' +
      nav.map(function (n) { return '<button class="navi ' + (S.page === n[0] ? 'on' : '') + '" data-act="page" data-v="' + n[0] + '">' + K.icon(n[2]) + n[1] + '</button>'; }).join('') +
      '<button class="navi" data-act="soon">' + K.icon('check') + 'My Check-ins</button><button class="navi" data-act="soon">' + K.icon('gear') + 'Settings</button><h6>Chapters</h6>' +
      CH.map(function (c) { return '<button class="navi ' + (S.chapter === c[0] ? 'on' : '') + '" data-act="chapter" data-v="' + c[0] + '"><span class="cc ' + c[1] + '">' + (c[1] === 'GL' ? K.icon('globe') : c[1]) + '</span>' + c[0] + '</button>'; }).join('') +
      '</aside><main class="page">' + main + '</main></div>' + (S.modal ? modal() : '');
  }

  /* ---------- dashboard ---------- */
  var illus = '<svg viewBox="0 0 240 190" aria-hidden="true"><ellipse cx="120" cy="100" rx="110" ry="60" fill="none" stroke="#c9ccf3" stroke-dasharray="3 5" transform="rotate(-18 120 100)"/><g transform="rotate(-8 120 95)"><rect x="55" y="38" width="130" height="110" rx="14" fill="#fff" stroke="#c7c9f5" stroke-width="2"/><rect x="55" y="38" width="130" height="28" rx="14" fill="#e0e1fb"/><rect x="82" y="28" width="6" height="18" rx="3" fill="#8b8fe0"/><rect x="152" y="28" width="6" height="18" rx="3" fill="#8b8fe0"/>' +
    [0, 1, 2, 3, 4].map(function (c) { return [0, 1, 2].map(function (r) { return '<rect x="' + (70 + c * 22) + '" y="' + (78 + r * 22) + '" width="14" height="14" rx="4" fill="' + (c === 3 && r === 1 ? '#14b8a6' : '#e5e7f5') + '"/>'; }).join(''); }).join('') + '</g><circle cx="200" cy="40" r="3" fill="#6d3fd1"/><circle cx="38" cy="140" r="3" fill="#14b8a6"/></svg>';

  function miniCal() {
    var l = scope();
    var cells = monthDates(S.month).map(function (d) {
      var k = key(d), e = l.filter(function (x) { return key(x.date) === k; })[0];
      return '<button class="' + [d.getMonth() !== S.month.getMonth() ? 'out' : '', k === TK ? 'now' : '', e ? 'has' : ''].join(' ') + '" style="' + (e ? tint(e) : '') + '" data-act="day" data-v="' + k + '" aria-label="' + fmt(d, { dateStyle: 'full' }) + '">' + d.getDate() + '</button>';
    }).join('');
    return K.card('<div class="between" style="margin-bottom:.6rem"><b>' + fmt(S.month, { month: 'long', year: 'numeric' }) + '</b><span style="display:flex;gap:.3rem">' + K.btn('', 'icon', 'data-act="prev" aria-label="Previous month"', 'left') + K.btn('', 'icon', 'data-act="next" aria-label="Next month"', 'right') + '</span></div><div class="mini">' + 'MTWTFSS'.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('') + cells + '</div>', 'pad');
  }

  function evCard(e) {
    return K.card('<div class="photo" style="' + tint(e) + img(e) + '"></div><div class="pad"><div class="between">' + K.tag(e.ch, e.tone) + '<span class="muted" style="font-size:.78rem">' + fmt(e.date, { day: 'numeric', month: 'short' }) + '</span></div><h3>' + e.title + '</h3><div class="muted">' + K.icon('pin') + ' ' + e.venue + '</div><div style="margin:.8rem 0 .4rem">' + K.progress(pct(e), e.tone) + '</div><div class="between"><span class="muted" style="font-size:.8rem">' + left(e) + ' seats left</span><button class="linkbtn" data-act="event" data-v="' + e.id + '">Details ' + K.icon('right') + '</button></div></div>', 'evcard p0');
  }

  function dashboard() {
    var l = scope(), up = l.filter(function (e) { return key(e.date) >= TK; }), todayL = l.filter(function (e) { return key(e.date) === TK; });
    var chk = sum(todayL, 'chk'), cap = sum(todayL, 'cap'), p = cap ? Math.round(chk / cap * 100) : 0;
    var stats = [['t1', 'event', up.length, 'Upcoming Events', 'Across all chapters'], ['t2', 'users', sum(l, 'reg'), 'Registrations', 'Total registrations'], ['t3', 'qr', sum(l, 'chk'), 'Live Check-ins', 'Checked in today'], ['t4', 'ticket', l.reduce(function (s, e) { return s + left(e); }, 0), 'Open Slots', 'Seats remaining']];
    return '<div class="grid-2"><div class="col">' +
      K.card('<div><span class="eyebrow">' + K.icon('star') + ' ' + S.chapter.toUpperCase() + ' WORKSPACE</span><h1>Today<i>.</i></h1><p class="muted" style="margin:0 0 1rem">' + fmt(NOW, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '</p>' + K.btn('Create / Quick Check-in', 'primary', 'data-act="quick"', 'plus') + '</div>' + illus + '<span class="live">Live overview</span>', 'hero') +
      '<h2 style="font-size:1.1rem">At a glance</h2><div class="stats">' + stats.map(function (s) { return K.card('<span class="sico ' + s[0] + '">' + K.icon(s[1]) + '</span><div><b>' + s[2] + '</b><h4>' + s[3] + '</h4><p>' + s[4] + '</p></div>', 'stat'); }).join('') + '</div>' +
      '<div class="between"><div><h2 style="font-size:1.1rem">Active events</h2><span class="muted" style="font-size:.85rem">Happening now and coming up next.</span></div><button class="linkbtn" data-act="page" data-v="calendar">View calendar ' + K.icon('right') + '</button></div>' +
      (up.length ? '<div class="cards">' + up.slice(0, 3).map(evCard).join('') + '</div>' : K.card('<p class="muted" style="margin:0">No upcoming events match.</p>', 'pad')) +
      '</div><aside class="col">' + miniCal() +
      K.card('<div class="between" style="margin-bottom:.6rem"><b>' + K.icon('chart') + " Today's turnout</b>" + K.tag(p + '%', 'teal') + '</div>' + K.progress(p, 'teal') + '<p class="muted" style="margin:.6rem 0 0;font-size:.85rem"><b style="color:var(--ink)">' + chk + ' / ' + cap + '</b> checked in</p>', 'pad') +
      K.card('<b style="display:block;margin-bottom:.7rem">Quick actions</b><div class="quick">' + K.btn('New event', 'ghost', 'data-act="quick"', 'plus') + K.btn('Check-in', 'ghost', 'data-act="soon"', 'qr') + K.btn('Export', 'ghost', 'data-act="soon"', 'download') + K.btn('Share', 'ghost', 'data-act="soon"', 'share') + '</div>', 'pad') + '</aside></div>';
  }

  /* ---------- calendar ---------- */
  function calendar() {
    var l = scope(), inM = l.filter(function (e) { return e.date.getMonth() === S.month.getMonth() && e.date.getFullYear() === S.month.getFullYear(); }).sort(function (a, b) { return a.date - b.date; });
    var up = l.filter(function (e) { return key(e.date) >= TK; }).sort(function (a, b) { return a.date - b.date; })[0];
    var days = monthDates(S.month).map(function (d) {
      var k = key(d), list = l.filter(function (e) { return key(e.date) === k; }), f = list[0];
      var cls = ['day', d.getMonth() !== S.month.getMonth() ? 'out' : '', k < TK ? 'past' : '', k === TK ? 'today' : '', S.sel === k ? 'sel' : '', f ? 'has' : ''].join(' ');
      return '<div class="' + cls + '" style="' + (f ? tint(f) + '--img:' + (f.img ? "url('images/" + f.img + ".webp')" : 'none') + ';' : '') + '" data-n="' + d.getDate() + '" role="button" tabindex="0" data-act="day-cal" data-v="' + k + '" aria-label="' + fmt(d, { dateStyle: 'full' }) + (list.length ? ', ' + list.length + ' events' : '') + '"><span class="num">' + d.getDate() + '</span>' + (k === TK ? '<span class="badge2">Today</span>' : '') +
        (f ? '<span class="ring" style="--p:' + pct(f) + '"><i>' + pct(f) + '%</i></span>' : '') +
        list.map(function (e) { return '<button class="chip" data-act="event" data-v="' + e.id + '"><b>' + e.s + '</b><small>' + left(e) + ' seats left</small></button>'; }).join('') + '</div>';
    }).join('');
    var legend = [['teal', 'Community'], ['violet', 'Social'], ['green', 'Technology'], ['orange', 'Global']].map(function (t) { return K.tag(t[1], t[0]); }).join('');
    var n = up ? dd(up.date) : 0;
    var spot = up ? K.card('<span class="muted" style="font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.1em">' + (n === 0 ? 'Happening today' : 'Next up') + '</span><div class="big">' + (n === 0 ? 'Today' : n) + '</div><div class="muted">' + (n === 0 ? fmt(up.date, { weekday: 'long' }) : n === 1 ? 'day to go' : 'days to go') + '</div><h3 style="margin:.8rem 0 .2rem">' + up.title + '</h3><p class="muted" style="margin:0 0 .8rem">' + K.icon('pin') + ' ' + up.venue + '</p>' + K.progress(pct(up), up.tone) + '<p class="muted" style="font-size:.85rem">' + up.reg + ' of ' + up.cap + ' registered \u00b7 <b>' + left(up) + '</b> seats left</p>' + K.btn('Quick look', 'primary', 'data-act="event" data-v="' + up.id + '" style="width:100%;justify-content:center"'), 'spot') : K.card('<p class="muted" style="margin:0">No upcoming events match.</p>', 'pad');
    var agenda = K.card('<b style="display:block;margin-bottom:.4rem">' + K.icon('list') + ' Agenda</b>' + (inM.length ? inM.map(function (e) { return '<button class="it" style="' + tint(e) + '" data-act="event" data-v="' + e.id + '"><div class="datebox"><small>' + fmt(e.date, { month: 'short' }) + '</small><b>' + e.date.getDate() + '</b></div><div><b style="font-size:.92rem">' + e.title + '</b><div class="muted" style="font-size:.8rem">' + e.ch + ' \u00b7 ' + left(e) + ' left</div></div></button>'; }).join('') : '<p class="muted" style="margin:0">Nothing scheduled this month.</p>'), 'pad agenda');
    var types = [['', 'All event types']].concat(['Community', 'Social', 'Technology'].map(function (t) { return [t, t]; }));
    return '<div class="col"><div class="between"><div><h1 style="font-size:1.7rem">Events calendar</h1><span class="muted">Browse alumni events across chapters.</span></div></div>' +
      K.card('<div class="filters">' + K.select('chapter', CH.map(function (c) { return [c[0], c[0] === 'Global' ? 'All chapters' : c[0]]; }), S.chapter) + K.select('type', types, S.type) + '</div>') +
      '<div class="grid-2">' + K.card('<div class="cal-head"><div class="cal-title"><b>' + fmt(S.month, { month: 'long' }) + '</b><span>' + S.month.getFullYear() + '</span></div><div class="cal-count"><b>' + inM.length + '</b> events this month</div><div class="cal-nav"><button data-act="prev" aria-label="Previous month">' + K.icon('left') + '</button><button data-act="today">Today</button><button data-act="next" aria-label="Next month">' + K.icon('right') + '</button></div></div><div class="cal-week">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="cal-days">' + days + '</div><div class="legend"><span class="muted">Ring = seats filled \u00b7 photo tiles = event days \u00b7 weekends tinted:</span>' + legend + '</div>', 'cal') +
      '<aside class="col">' + spot + agenda + '</aside></div></div>';
  }

  function modal() {
    var e = EV.filter(function (x) { return x.id === S.modal.id; })[0];
    if (S.modal.kind === 'event' && e) return K.modal(e.title, '<div class="photo" style="' + tint(e) + img(e) + 'border-radius:.6rem"></div><p class="muted" style="margin:.8rem 0">' + fmt(e.date, { weekday: 'long', day: 'numeric', month: 'long' }) + ', 9:00 AM \u00b7 ' + e.venue + '</p>' + K.progress(pct(e), e.tone) + '<p class="muted" style="font-size:.9rem">' + e.reg + ' of ' + e.cap + ' registered \u00b7 <b>' + left(e) + '</b> seats left</p>');
    return K.modal(S.modal.kind === 'quick' ? 'Quick actions' : 'Coming soon', '<p class="muted" style="margin:0">' + (S.modal.kind === 'quick' ? 'Event creation and the check-in desk are not part of these two page designs.' : 'This page is outside the Dashboard and Calendar designs.') + '</p>');
  }

  /* ---------- render + events ---------- */
  function render() {
    var a = document.activeElement, id = a && a.id, pos = a && a.selectionStart;
    root.innerHTML = shell(S.page === 'calendar' ? calendar() : dashboard());
    if (id) { var el = document.getElementById(id); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (x) {} } }
  }
  function syncMobMenu() {
    var pop = document.getElementById('mob-menu-popup');
    var btn = root.querySelector('.mob-menu-btn');
    if (pop) {
      pop.classList.toggle('open', S.mobMenu);
      pop.setAttribute('aria-hidden', S.mobMenu ? 'false' : 'true');
    }
    if (btn) btn.setAttribute('aria-expanded', S.mobMenu ? 'true' : 'false');
  }
  root.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-act]'); if (!t) return;
    var a = t.getAttribute('data-act'), v = t.getAttribute('data-v');
    if (a === 'mobmenu') { S.mobMenu = !S.mobMenu; syncMobMenu(); return; }
    if (a === 'overlay' && ev.target !== t) return;
    S.mobMenu = false;
    if (a === 'page') { S.page = v; location.hash = v; }
    else if (a === 'chapter') S.chapter = v;
    else if (a === 'prev') S.month = new Date(S.month.getFullYear(), S.month.getMonth() - 1, 1);
    else if (a === 'next') S.month = new Date(S.month.getFullYear(), S.month.getMonth() + 1, 1);
    else if (a === 'today') { S.month = new Date(NOW.getFullYear(), NOW.getMonth(), 1); S.sel = TK; }
    else if (a === 'day') { S.sel = v; S.page = 'calendar'; location.hash = 'calendar'; S.month = new Date(v + 'T12:00:00'); S.month.setDate(1); }
    else if (a === 'day-cal') S.sel = v;
    else if (a === 'event') S.modal = { kind: 'event', id: +v };
    else if (a === 'quick') S.modal = { kind: 'quick' };
    else if (a === 'soon') S.modal = { kind: 'soon' };
    else if (a === 'overlay' || a === 'closebtn') S.modal = null;
    render();
  });
  root.addEventListener('input', function (ev) { if (ev.target.id === 'q') { S.q = ev.target.value; render(); } });
  root.addEventListener('change', function (ev) { if (ev.target.id === 'chapter') S.chapter = ev.target.value; else if (ev.target.id === 'type') S.type = ev.target.value; else return; render(); });
  document.addEventListener('click', function (ev) {
    if (S.mobMenu && !ev.target.closest('.mob-nav')) { S.mobMenu = false; syncMobMenu(); }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && S.mobMenu) { S.mobMenu = false; syncMobMenu(); }
    if (ev.key === 'Escape' && S.modal) { S.modal = null; render(); }
    else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.getAttribute && ev.target.getAttribute('data-act') === 'day-cal') { ev.preventDefault(); S.sel = ev.target.getAttribute('data-v'); render(); }
  });
  window.addEventListener('hashchange', function () { S.page = location.hash === '#calendar' ? 'calendar' : 'dashboard'; render(); });
  render();
})();
