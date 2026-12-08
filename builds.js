/* PlungeWise builds gallery — DEMO logic.
   Nothing here talks to a server. Drafts and demo counters live only in this browser (localStorage),
   and fall back to memory if the browser blocks storage. */
(function () {
  'use strict';

  // ---------- storage (never throws) ----------
  var mem = {};
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return key in mem ? mem[key] : fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { mem[key] = value; return false; }
  }
  var DKEY = 'pw-demo-drafts', MKEY = 'pw-demo-metrics';

  // ---------- demo metrics ----------
  function track(name) { /* live site: no local counters (Cloudflare Web Analytics counts page views) */ }
  window.pwTrack = track;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- real builds (shared with permission) ----------
  var BUILDS = [
    { id: 'mathieu', url: '/build-mathieu', title: 'Never-plugged-in freezer plunge', by: 'Mathieu · South of France',
      cost: 'About €120', detail: 'Epoxy putty · 1.5 years, no leaks', img: '/assets/builds/mathieu-garden.jpg', w: 534, h: 598,
      alt: 'A white chest freezer full of water in a garden, lid open', tags: ['used', 'putty', 'coated', 'unplugged'], feat: true },
    { id: 'boaz-used-chest-freezer', url: '/build-boaz-used-chest-freezer', title: 'Used chest freezer + Inkbird', by: 'Boaz · PlungeWise',
      cost: 'About $300', detail: 'Bare aluminum · ~0.8 kWh a day', img: '/assets/diy/freezer/view-plunge.webp', w: 916, h: 710, pos: '8% 50%',
      alt: 'A person sitting in the water-filled chest freezer with the lid fully open', tags: ['used', 'bare', 'inkbird'] },
    { id: 'jason', url: '/build-jason', title: 'Sealed and coated with Pond Shield', by: 'Jason Donnelly · coldfeat.com',
      cost: 'Est. $400–600', est: true, detail: 'JB Water Weld + Pond Shield · Inkbird', img: '/assets/builds/jason-freezer.jpg', w: 677, h: 883, alt: 'Jason\'s chest freezer with a grey coated interior, lid open', note: 'Let the coating cure a week, not 48 hours.', tags: ['jbww', 'coated', 'inkbird'] },
    { id: 'constantin', url: '/build-constantin', title: 'Silicone-sealed, no controller', by: 'Constantin · Chief Ice Officer',
      cost: 'About €120', detail: '250 L · silicone only', img: '/assets/builds/constantin-plunge.jpg', w: 871, h: 654, pos: '30% 50%',
      alt: 'Constantin lying back in his water-filled white chest freezer, lid open, face blurred', tags: ['used', 'silicone', 'bare'] },
    { id: 'uxr51', url: '/build-uxr51', title: 'Stainless steel, filtered and lit', by: 'u/UXR51 · Premium build',
      cost: 'Est. $2,100–3,300', est: true, detail: 'Welded stainless · filters + UV', img: '/assets/builds/uxr51-room.jpg', w: 301, h: 368,
      alt: 'A stainless steel chest freezer cold plunge with blue lighting, indoors next to a sauna', tags: ['premium', 'bare', 'inkbird', 'filter'] },
    { id: 'chase', url: '/build-chase', title: 'New Frigidaire, sealed with 3M 5200', by: 'u/ChaseDamoose · Garage build',
      cost: 'Under $700', detail: '14.8 cu ft · filter + weekly chlorine', img: '/assets/builds/chase-garage.jpg', w: 502, h: 366,
      alt: 'A white chest freezer in a garage, next to a chair, a broom and a jug', tags: ['new', 'bare', 'marine', 'filter'] },
    { id: 'kam', url: '/build-kam', title: '14 cu ft, sealed with Flex Seal', by: 'Kam Zardouzian · BIOHACK with KAM',
      cost: 'Under $1,000', detail: 'Smart-plug timer · ice pre-chill', img: '/assets/builds/kam-plunge.jpg', w: 478, h: 636, alt: 'Kam in his chest freezer plunge on a sunny patio, wearing a sombrero, face blurred', note: 'Pre-chill with ice to spare the motor.', tags: ['new', 'coated', 'marine', 'timer', 'filter'] },
    { id: 'james', url: '/build-james', title: 'Wood-wrapped, Pond Shield inside', by: 'James Paul · Facebook group',
      cost: '$950', detail: '14.7 cu ft · filter + ozone', img: '/assets/builds/james-finished.jpg', w: 667, h: 908,
      alt: 'A chest freezer plunge wrapped in wood-look vinyl, lid open, blue-coated inside, with a bath mat in front', note: 'Coat cures 7 days: finish the outside meanwhile.', tags: ['used', 'coated', 'jbww', 'inkbird', 'filter'] },
    { id: 'monet', url: '/build-monet', title: 'Big 19.8 cu ft Frigidaire, no coating', by: 'Monet Bennett · Epic Endings',
      cost: 'About $1,200', detail: 'JB Water Weld · filter + peroxide', img: '/assets/builds/monet-patio.jpg', w: 562, h: 755,
      alt: 'A person giving two thumbs up from inside a white chest freezer plunge on a covered patio, face blurred', note: 'Big enough for every body size.', tags: ['new', 'bare', 'jbww', 'inkbird', 'filter'] }
  ];
  var CHIPS = [['all', 'All builds'], ['used', 'Used freezer'], ['new', 'New freezer'], ['bare', 'No coating'], ['coated', 'Coated inside'],
    ['putty', 'Epoxy putty'], ['jbww', 'JB Water Weld'], ['silicone', 'Silicone'], ['marine', 'Marine sealant'], ['inkbird', 'Inkbird'], ['filter', 'Filter'], ['unplugged', 'Never plugged in'], ['timer', 'Timer, no controller'], ['premium', 'Premium']];

  var SYMBOL = { USD: '$', CAD: 'CA$', AUD: 'A$', GBP: '£', EUR: '€', ILS: '₪' };
  function costText(d) {
    if (!d.cost) return '';
    var n = Number(d.cost);
    var amount = isFinite(n) ? n.toLocaleString('en-US') : d.cost;
    var cur = d.currency || 'USD';
    return SYMBOL[cur] ? SYMBOL[cur] + amount : amount + ' ' + cur;
  }

  // ---------- shopping bar (mobile): visible after scrolling, hidden while the parts list itself is on screen ----------
  (function () {
    var bar = document.querySelector('.shopbar'); if (!bar) return;
    var target = bar.dataset.hide ? document.querySelector(bar.dataset.hide) : null, inView = false;
    function upd() { bar.classList.toggle('on', window.scrollY > 420 && !inView); }
    if (target && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; upd(); }).observe(target);
    window.addEventListener('scroll', upd, { passive: true }); upd();
  })();

  // ---------- hero cube sparkles (gate, 8.12): place over the mascot in hero-scene.webp, play ~4.5 s on load, replay on tap/hover ----------
  (function () {
    var fx = document.querySelector('.hero-fx'), img = document.querySelector('.hero-art');
    if (!fx || !img) return;
    var IW = 1536, IH = 490;
    function place() {
      var hr = fx.getBoundingClientRect(), r = img.getBoundingClientRect(), cs = getComputedStyle(img);
      var fit = cs.objectFit, pos = (cs.objectPosition || '50% 50%').split(' ');
      function pct(v, axis) { if (v === 'left' || v === 'top') return 0; if (v === 'right' || v === 'bottom') return 1; if (v === 'center') return .5; return parseFloat(v) / 100; }
      var sx, sy, ox = 0, oy = 0;
      if (fit === 'cover' || fit === 'contain') {
        var s = fit === 'cover' ? Math.max(r.width / IW, r.height / IH) : Math.min(r.width / IW, r.height / IH);
        sx = sy = s; ox = (r.width - IW * s) * pct(pos[0]); oy = (r.height - IH * s) * pct(pos[1] || '50%');
      } else { sx = r.width / IW; sy = r.height / IH; }
      var bx = r.left - hr.left + ox, by = r.top - hr.top + oy;
      fx.style.setProperty('--s', Math.min(sx, sy).toFixed(3));
      fx.querySelectorAll('[data-x]').forEach(function (el) {
        el.style.left = (bx + el.dataset.x * sx) + 'px'; el.style.top = (by + el.dataset.y * sy) + 'px';
        if (el.dataset.w) { el.style.width = el.dataset.w * sx + 'px'; el.style.height = el.dataset.h * sy + 'px'; }
      });
    }
    var t;
    function play() { fx.classList.remove('play', 'idle'); void fx.offsetWidth; fx.classList.add('play'); clearTimeout(t); t = setTimeout(function () { fx.classList.remove('play'); fx.classList.add('idle'); }, 4600); }
    function ready() { place(); play(); }
    if (img.complete) ready(); else img.addEventListener('load', ready);
    window.addEventListener('resize', place);
    var hit = fx.querySelector('.hero-hit');
    if (hit) {
      hit.addEventListener('click', function () { play(); track('hero_cube_tap'); });
      hit.addEventListener('mouseenter', function () { if (!fx.classList.contains('play')) play(); });
    }
  })();

  // ---------- gentle snow over the hero (gate, 8.12): runs until paused; off with reduced motion ----------
  (function () {
    var box = document.querySelector('.hero-snow'), hero = box && box.closest('.hero'), btn = document.querySelector('.snow-toggle');
    if (!box || !hero) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var n = window.innerWidth < 700 ? 14 : 26, html = '';
    for (var i = 0; i < n; i++) {
      var flake = Math.random() < 0.28, z = flake ? (10 + Math.random() * 8) : (3 + Math.random() * 5);
      html += '<i' + (flake ? ' class="fl">&#10052;' : '>') + '</i>';
    }
    box.innerHTML = html;
    box.querySelectorAll('i').forEach(function (f) {
      var fl = f.classList.contains('fl'), z = fl ? (10 + Math.random() * 8) : (3 + Math.random() * 5);
      f.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      f.style.setProperty('--z', z.toFixed(1) + 'px');
      f.style.setProperty('--t', (9 + Math.random() * 9).toFixed(1) + 's');
      f.style.setProperty('--dl', (-Math.random() * 18).toFixed(1) + 's');
      f.style.setProperty('--dx', ((Math.random() - .5) * 60).toFixed(0) + 'px');
      f.style.setProperty('--o', (.55 + Math.random() * .4).toFixed(2));
    });
    function size() { box.style.setProperty('--h', (box.offsetHeight + 28) + 'px'); }
    size(); window.addEventListener('resize', size);
    // 8.12 Boaz: no pause button. Snow and twinkle pause by themselves while the hero is off screen
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { hero.classList.toggle('snow-paused', !es[0].isIntersecting); }).observe(hero);
    if (btn) btn.addEventListener('click', function () {
      var p = hero.classList.toggle('snow-paused');
      btn.setAttribute('aria-pressed', String(p));
      btn.innerHTML = p ? '&#9654; <span>Play snow</span>' : '&#10074;&#10074; <span>Pause snow</span>';
      track(p ? 'snow_pause' : 'snow_play');
    });
  })();

  // ---------- ice-cube mascot accents (gate, 8.12): pop in when seen, bob twice, splash on tap ----------
  (function () {
    var cubes = document.querySelectorAll('[data-cube]'); if (!cubes.length) return;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function jump(c) {  // 3-frame jump into the freezer, then he climbs back onto the rim
      if (!c.hasAttribute('data-seq') || still) return;
      var fr = c.querySelectorAll('.fr'), steps = [[0, 520], [1, 360], [2, 1000], [0, 0]], k = 0;
      c.classList.add('ran'); clearTimeout(c._t);
      (function next() {
        fr.forEach(function (f, i) { f.classList.toggle('on', i === steps[k][0]); });
        if (steps[k][1]) c._t = setTimeout(function () { k++; next(); }, steps[k][1]);
      })();
    }
    function show(c) { c.classList.add('in'); setTimeout(function () { jump(c); }, 700); setTimeout(function () { c.classList.add('done'); }, 5200); }
    if ('IntersectionObserver' in window && !still) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.4 });
      cubes.forEach(function (c) { io.observe(c); });
    } else cubes.forEach(function (c) { c.classList.add('in', 'done'); });
    cubes.forEach(function (c) {
      c.addEventListener('click', function () {
        track('cube_tap');
        if (still) return;
        if (c.hasAttribute('data-seq')) { jump(c); return; }
        c.classList.remove('tap'); void c.offsetWidth; c.classList.add('tap');
        var host = c.offsetParent || c.parentNode, r = c.getBoundingClientRect(), hr = host.getBoundingClientRect();
        for (var i = 0; i < 7; i++) {
          var d = document.createElement('span'); d.className = 'cube-drop';
          var a = (-165 + i * 25) * Math.PI / 180, dist = 46 + Math.random() * 26;
          d.style.left = (r.left - hr.left + r.width * 0.5) + 'px'; d.style.top = (r.top - hr.top + r.height * 0.5) + 'px';
          d.style.setProperty('--dx', Math.cos(a) * dist + 'px'); d.style.setProperty('--dy', Math.sin(a) * dist + 'px');
          host.appendChild(d); setTimeout(function (x) { return function () { x.remove(); }; }(d), 800);
        }
      });
    });
  })();

  // ---------- gallery ----------
  function card(b) {
    var cost = b.cost ? '<span class="cost' + (b.est ? ' est' : '') + '">' + esc(b.cost) + '</span>' : '';
    if (!b.img) {
      return '<a class="card textcard" href="' + b.url + '" data-open="' + b.id + '" data-tags="' + (b.tags || []).join(' ') + '">' +
        '<div class="tc"><span class="tc-k">Build notes</span><p class="tc-q">' + esc(b.note || b.detail) + '</p>' + cost + '</div>' +
        '<div class="bd"><h2>' + esc(b.title) + '</h2><p class="det">' + esc(b.detail) + '</p><p class="by">by ' + esc(b.by) + '</p></div></a>';
    }
    var media = '<img src="' + b.img + '" width="' + b.w + '" height="' + b.h + '" alt="' + esc(b.alt) + '" loading="lazy"' +
      (b.pos ? ' style="object-position:' + b.pos + '"' : '') + '>';  // pos: keep the person in frame when cropped
    return '<a class="card' + (b.feat ? ' feat' : '') + '" href="' + b.url + '" data-open="' + b.id + '" data-tags="' + (b.tags || []).join(' ') + '">' +
      '<div class="ph">' + media +
      cost + '</div>' +
      '<div class="bd"><h2>' + esc(b.title) + '</h2><p class="det">' + esc(b.detail) + '</p><p class="by">by ' + esc(b.by) + '</p></div></a>';
  }
  function draftCard(d) {
    var first = (d.text || '').split(/[.!?\n]/)[0].slice(0, 70);
    return '<a class="card draft" href="draft.html#' + d.id + '" data-open="draft">' +
      '<div class="ph"><img src="' + esc(d.photos[0]) + '" alt="Your uploaded photo">' +
      (d.cost ? '<span class="cost">' + esc(costText(d)) + '</span>' : '') + '</div>' +
      '<div class="bd"><span class="flag">Draft · only on this device</span><h2>' + esc(d.model || 'Your freezer build') + '</h2>' +
      '<p class="det">' + esc(first) + '</p><p class="by">by ' + esc(d.name || 'Anonymous') + ' · waiting for review</p></div></a>';
  }
  var INVITE = '<a class="card invite" href="mailto:plungepicks@gmail.com?subject=My%20freezer%20plunge%20build" data-open="invite"><img class="ic-cube" src="/assets/cube/cube-camera.webp" width="420" height="261" alt="" aria-hidden="true" loading="lazy">' +
    '<h2>Built one? Show it.</h2><p>Send me a few photos, the parts you used and what it cost. I\'ll add your build here with credit and a link to your channel.</p>' +
    '<span class="go">Send me your build</span></a>';

  // Ready-made partner card (gate only, 8.12). Product photo from BoxPlunge's site, sent by Boaz 8.12. Price: Box 10 sale price on boxplunge.com/shopsize, checked 8.12.2026 (regular $3,499).
  var PARTNER = '<a class="card partner" href="https://www.awin1.com/cread.php?awinmid=55939&awinaffid=3134027&clickref=gate_card_box&ued=https%3A%2F%2Fwww.boxplunge.com%2Fshopsize"' +
    ' target="_blank" rel="sponsored nofollow noopener" data-part="gate-boxplunge-card">' +
    '<div class="ph"><img src="/assets/art/boxplunge-card.jpg" width="763" height="653" alt="A BoxPlunge ready-made chest freezer plunge with a towel bar and a water temperature display" loading="lazy"><span class="cost">From $2,999</span></div>' +
    '<div class="bd"><h2>Ready-made freezer plunge</h2><p class="det">A converted chest freezer, ready to use</p><p class="by">BoxPlunge · partner link ↗</p></div></a>';

  function renderGallery(el) {
    var drafts = load(DKEY, []);
    var cards = BUILDS.map(card);
    if (el.dataset.partner) cards.splice(Number(el.dataset.partner) - 1, 0, PARTNER);
    if (el.dataset.invite === 'end') cards.push(INVITE);  // gate: same-size cards, the invite closes the grid
    else if (el.dataset.invite !== 'banner') cards.splice(1, 0, INVITE);
    el.innerHTML = cards.join('') + drafts.slice().reverse().map(draftCard).join('');
    if (el.dataset.invite === 'end') {
      var fit = function () {
        var inv = el.querySelector('.card.invite'); if (!inv) return;
        var cols = getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
        var n = Array.prototype.filter.call(el.querySelectorAll('.card'), function (c) { return c !== inv && !c.hidden; }).length;
        var span = cols - (n % cols); // 1..cols
        inv.style.gridColumn = 'span ' + span;
        inv.classList.toggle('wide', span === cols && cols > 1);  // own row: a slim strip; sharing a row: a centered card
      };
      fit(); window.addEventListener('resize', fit); el._fitInvite = fit;
    }
    var bar = document.getElementById('chips');
    if (bar) {
      bar.innerHTML = CHIPS.map(function (c) {
        var n = c[0] === 'all' ? BUILDS.length : BUILDS.filter(function (b) { return b.tags.indexOf(c[0]) > -1; }).length;
        return '<button class="chip" type="button" data-chip="' + c[0] + '" aria-pressed="' + (c[0] === 'all') + '">' + c[1] + ' <small>' + n + '</small></button>';
      }).join('');
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('[data-chip]'); if (!b) return;
        var t = b.dataset.chip;
        bar.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        el.querySelectorAll('.card').forEach(function (c) {
          var tags = (c.dataset.tags || '').split(' ');
          var keep = t === 'all' || c.classList.contains('invite') || tags.indexOf(t) > -1;
          c.hidden = !keep;
        });
        track('filter_' + t);
      });
    }
    track('gallery_view');
    // Approach cards filter the gallery directly (the chip row was dropped on the gate, 8.12).
    var note = document.getElementById('gfilter');
    function applyFilter(t, label) {
      el.querySelectorAll('.card').forEach(function (c) {
        var tags = (c.dataset.tags || '').split(' ');
        c.hidden = !(t === 'all' || c.classList.contains('invite') || tags.indexOf(t) > -1);
      });
      if (el._fitInvite) el._fitInvite();
      document.querySelectorAll('[data-filter]').forEach(function (x) { x.classList.toggle('on', x.dataset.filter === t); });
      if (note) {
        if (t === 'all') { note.hidden = true; note.innerHTML = ''; }
        else {
          note.hidden = false;
          note.innerHTML = 'Showing: <b>' + esc(label) + '</b> <button type="button" class="gfilter-all">Show all builds</button>';
          note.querySelector('button').addEventListener('click', function () { applyFilter('all'); track('filter_all'); });
        }
      }
    }
    document.querySelectorAll('[data-filter]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        applyFilter(a.dataset.filter, a.querySelector('b') ? a.querySelector('b').textContent : a.dataset.filter);
        document.getElementById('builds').scrollIntoView({ behavior: 'smooth' });
        track('approach_' + a.dataset.filter);
      });
    });
  }

  // ---------- one template for preview, drafts and (later) real build pages ----------
  function buildPage(d, opts) {
    opts = opts || {};
    var shots = d.photos.map(function (src, i) {
      return '<figure><img src="' + esc(src) + '" alt="Photo ' + (i + 1) + ' of the build"></figure>';
    }).join('');
    var facts = '';
    if (d.cost) facts += '<div class="fact"><b>' + esc(costText(d)) + '</b><span>total, as the builder reported</span></div>';
    if (d.model) facts += '<div class="fact"><b style="font-size:16px">' + esc(d.model) + '</b><span>freezer</span></div>';
    var parts = (d.parts || '').split('\n').map(function (p) { return p.trim(); }).filter(Boolean);
    return '<div class="bp">' +
      '<p class="crumb"><a href="index.html">Builds</a> › ' + esc(d.model || 'Freezer build') + '</p>' +
      '<h1>' + esc(d.model || 'My freezer cold plunge') + '</h1>' +
      '<p class="credit">by ' + esc(d.name || 'Anonymous') + '</p>' +
      '<div class="shots"' + (d.photos.length > 1 ? ' tabindex="0" role="group" aria-label="Photos of this build, scroll sideways"' : '') + '>' + shots + '</div>' +
      (facts ? '<div class="facts">' + facts + '</div>' : '') +
      '<h2>The build</h2><p>' + esc(d.text).replace(/\n/g, '<br>') + '</p>' +
      (d.had ? '<h2>What I already had</h2><p>' + esc(d.had) + '</p>' : '') +
      (parts.length ? '<h2>Parts used in this build</h2><div class="parts">' + parts.map(function (p) {
        return '<div class="part"><span class="lab">Listed by the builder</span><h3>' + esc(p) + '</h3></div>';
      }).join('') + '</div><p class="disc">After review, PlungeWise may add a shop link to a part you named, marked as an affiliate link. A page with no links is just as welcome.</p>' : '') +
      (d.diff ? '<h2>What would you do differently?</h2><p>' + esc(d.diff) + '</p>' : '') +
      '<p class="safe">Safety: PlungeWise only publishes builds that are unplugged before anyone gets in. <a href="diy-ice-bath-ideas.html#freezer-conversion">Freezer safety notes</a></p>' +
      (opts.preview ? '' :
        '<div class="actions"><button class="btn-a" type="button" disabled title="Available after approval">Share this build (after approval)</button>' +
        '<a class="btn-b" href="share-your-build.html">Share your freezer build</a></div>') +
      '</div>';
  }
  window.pwBuildPage = buildPage;

  // ---------- photo handling: resize + re-encode (this also drops EXIF / location data) ----------
  function readPhoto(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var max = 1280, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas');
        c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
      img.src = url;
    });
  }

  // ---------- upload page ----------
  function initUpload(root) {
    var photos = [], started = false;
    var $ = function (s) { return root.querySelector(s); };
    var form = $('#f-form'), stepForm = $('#step-form'), stepPrev = $('#step-preview'), stepDone = $('#step-done');
    track('upload_open');

    function show(step) {
      [stepForm, stepPrev, stepDone].forEach(function (s) { s.hidden = s !== step; });
      window.scrollTo(0, 0);
    }
    function drawThumbs() {
      $('#thumbs').innerHTML = photos.map(function (p, i) {
        return '<div><img src="' + esc(p) + '" alt="Selected photo ' + (i + 1) + '"><button type="button" data-rm="' + i + '" aria-label="Remove photo ' + (i + 1) + '">×</button></div>';
      }).join('');
      $('#photo-count').textContent = photos.length ? photos.length + ' of 4 photos' : '';
    }
    $('#thumbs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-rm]'); if (!b) return;
      photos.splice(Number(b.dataset.rm), 1); drawThumbs();
    });
    $('#f-photos').addEventListener('change', function (e) {
      var files = Array.prototype.slice.call(e.target.files || []).slice(0, 4 - photos.length);
      $('#photo-err').textContent = '';
      if (!started && files.length) { started = true; track('upload_started'); }
      Promise.all(files.map(function (f) {
        return readPhoto(f).catch(function () { $('#photo-err').textContent = 'One photo could not be read. Try a JPEG or PNG.'; return null; });
      })).then(function (list) {
        list.forEach(function (p) { if (p) photos.push(p); });
        drawThumbs(); e.target.value = '';
      });
    });

    function collect() {
      return {
        id: 'd' + Date.now().toString(36),
        created: new Date().toLocaleString(),
        photos: photos.slice(),
        text: $('#f-text').value.trim(),
        model: $('#f-model').value.trim(),
        cost: $('#f-cost').value.trim(),
        currency: $('#f-cur').value,
        had: $('#f-had').value.trim(),
        parts: $('#f-parts').value.trim(),
        diff: $('#f-diff').value.trim(),
        name: $('#f-name').value.trim(),
        email: $('#f-email').value.trim(),
        status: 'waiting for review'
      };
    }
    var current = null;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#form-err'); err.textContent = '';
      if (!photos.length) { err.textContent = 'Add at least one photo.'; return; }
      if ($('#f-text').value.trim().length < 3) { err.textContent = 'Write a few words about your build.'; $('#f-text').focus(); return; }
      current = collect();
      $('#preview').innerHTML = buildPage(current, { preview: true });
      track('upload_preview');
      show(stepPrev);
    });
    $('#back').addEventListener('click', function () { show(stepForm); });
    $('#publish').addEventListener('click', function () {
      var err = $('#consent-err'); err.textContent = '';
      if (!$('#c-site').checked) { err.textContent = 'Tick the first box so PlungeWise may publish your build.'; return; }
      current.consentSite = true;
      current.consentPinterest = $('#c-pin').checked;
      var drafts = load(DKEY, []); drafts.push(current);
      var stored = save(DKEY, drafts);
      track('upload_submitted');
      $('#draft-link').href = 'draft.html#' + current.id;
      $('#stored-where').textContent = stored
        ? 'Saved in this browser only (localStorage). Clearing site data removes it.'
        : 'This browser blocked storage, so the draft lives only until you close this tab.';
      $('#pin-choice').textContent = current.consentPinterest ? 'Yes' : 'No';
      show(stepDone);
    });
  }

  // ---------- draft page ----------
  function initDraft(el) {
    var id = (location.hash || '').slice(1);
    var d = load(DKEY, []).filter(function (x) { return x.id === id; })[0];
    if (!d) { el.innerHTML = '<div class="bp"><h1>Draft not found</h1><p>Drafts are saved only in the browser where they were made.</p><p><a href="share-your-build.html">Share your freezer build</a></p></div>'; return; }
    el.innerHTML = '<div class="pw-wrap"><p class="todo" style="margin:14px 0 0">Draft view · only on this device · not published. On the live site this page goes public only after review.</p></div>' + buildPage(d);
    track('open_draft');
  }

  // ---------- build page extras: photo strip, share, part clicks ----------
  function initBuild(root) {
    var strip = root.querySelector('.shots'), count = root.querySelector('#shot-count');
    if (strip) {
      var figs = strip.querySelectorAll('figure');
      var idx = function () { return Math.round(strip.scrollLeft / (figs[0].offsetWidth + 10)); };
      var upd = function () { if (count) count.textContent = (Math.min(idx(), figs.length - 1) + 1) + ' / ' + figs.length; };
      strip.addEventListener('scroll', upd, { passive: true }); upd();
      root.querySelectorAll('[data-shot]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = Math.max(0, Math.min(figs.length - 1, idx() + Number(b.dataset.shot)));
          figs[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        });
      });
    }
    var share = root.querySelector('#share-build');
    if (share) share.addEventListener('click', function () {
      var url = share.dataset.url, out = root.querySelector('#share-out');
      track('share_click');
      var fallback = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { out.textContent = 'Link copied: ' + url; },
            function () { out.textContent = 'Copy this link: ' + url; });
        } else { out.textContent = 'Copy this link: ' + url; }
      };
      if (navigator.share) { navigator.share({ title: document.title, url: url }).catch(fallback); } else { fallback(); }
    });
    track('open_' + (root.dataset.build || 'build'));
  }

  // ---------- metrics page ----------
  function initMetrics(el) {
    var m = load(MKEY, {}), d = load(DKEY, []);
    var rows = [
      ['Gallery views', m.gallery_view],
      ['Opened Boaz\'s build', m['open_boaz-used-chest-freezer']],
      ['Opened Mathieu\'s build', m.open_mathieu],
      ['Opened the build path', m.open_path],
      ['Used a filter', Object.keys(m).filter(function (k) { return k.indexOf('filter_') === 0 && k !== 'filter_all'; }).reduce(function (a, k) { return a + m[k]; }, 0)],
      ['Opened a draft page', m.open_draft],
      ['Opened the upload page', m.upload_open],
      ['Started an upload (added a photo)', m.upload_started],
      ['Reached the preview', m.upload_preview],
      ['Sent for review (simulated)', m.upload_submitted],
      ['Pressed "Share this build"', m.share_click],
      ['Gate views (/freezer-plunge)', m.gate_view],
      ['Tapped the ice-cube mascot', (m.cube_tap || 0) + (m.hero_cube_tap || 0)],
      ['Tapped the shopping bar', m.shopbar_click],
      ['Shop clicks, all pages', Object.keys(m).filter(function (k) { return k.indexOf('part_click_') === 0; }).reduce(function (a, k) { return a + m[k]; }, 0)],
      ['Drafts saved on this device', d.length]
    ];
    Object.keys(m).filter(function (k) { return k.indexOf('part_click_') === 0; }).sort().forEach(function (k) {
      rows.push(['· shop click: ' + k.slice(11), m[k]]);
    });
    el.innerHTML = rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + (r[1] || 0) + '</td></tr>'; }).join('');
    var reset = document.getElementById('reset-demo');
    if (reset) reset.addEventListener('click', function () {
      save(MKEY, {}); save(DKEY, []); initMetrics(el);
      reset.textContent = 'Cleared';
    });
  }

  function labelTables() {
    document.querySelectorAll('table.stack').forEach(function (t) {
      var heads = Array.prototype.map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent; });
      t.querySelectorAll('tbody tr').forEach(function (tr) {
        Array.prototype.forEach.call(tr.children, function (td, i) { td.setAttribute('data-l', heads[i] || ''); });
      });
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-part]'); if (a) track('part_click_' + a.dataset.part);
    var s = e.target.closest('.shopbar'); if (s) track('shopbar_click');
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    labelTables();
    if (document.getElementById('parts') && document.querySelector('.gparts')) track('gate_view');
    var g = document.getElementById('gallery'); if (g) renderGallery(g);
    var u = document.getElementById('upload'); if (u) initUpload(u);
    var dr = document.getElementById('draft'); if (dr) initDraft(dr);
    var b = document.querySelector('[data-build]'); if (b) initBuild(b);
    var mt = document.getElementById('metrics-rows'); if (mt) initMetrics(mt);
    if (document.querySelector('main.path')) track('open_path');
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-open]'); if (a) track('card_click_' + a.dataset.open);
    }, true);
  });
})();
