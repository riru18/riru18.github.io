/* ricardoruiz.tech: language, theme, the career line drawn to scale, the role lens and the small things. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, at) { return (at || document).querySelector(s); };
  var all = function (s, at) { return Array.prototype.slice.call((at || document).querySelectorAll(s)); };
  var clamp = function (n) { return Math.min(1, Math.max(0, n)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var save = function (key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } };
  var say = function (en, es) { return root.lang === 'es' ? es : en; };
  var EMAIL = 'ricardo@ricardoruiz.tech';

  /* ---------- Language. Both texts are in the HTML; CSS shows the one that matches <html lang>. ---------- */
  var TITLES = { en: document.title, es: 'Ricardo Ruiz | Agentes de IA, automatización y datos' };
  function language(lang) {
    root.lang = lang;
    document.title = TITLES[lang];
    all('[data-label-en]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-label-' + lang)); });
    all('[data-alt-en]').forEach(function (el) { el.alt = el.getAttribute('data-alt-' + lang); });
    all('[data-set-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.setLang === lang)); });
  }
  all('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      /* The reader keeps their place: texts have different lengths in each language. */
      var here = all('main section').filter(function (s) { return s.getBoundingClientRect().bottom > 120; })[0];
      var part = here && (120 - here.getBoundingClientRect().top) / here.offsetHeight;
      language(b.dataset.setLang); save('rr.lang', b.dataset.setLang);
      refresh();
      if (here && scrollY > 200) scrollTo({ top: scrollY + here.getBoundingClientRect().top - 120 + part * here.offsetHeight, behavior: 'instant' });
    });
  });

  /* ---------- Theme ---------- */
  var paint = function () { $('meta[name="theme-color"]').content = root.dataset.theme === 'light' ? '#ebebee' : '#111113'; };
  $('#theme').addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    save('rr.theme', root.dataset.theme); paint();
  });
  paint();

  /* ---------- Phone menu ---------- */
  var menu = $('#menu'), nav = $('#nav');
  var open = function (yes) { nav.classList.toggle('is-open', yes); menu.setAttribute('aria-expanded', String(yes)); };
  menu.addEventListener('click', function () { open(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { open(false); menu.focus(); } });

  /* ---------- Copy email ---------- */
  var toast = $('#toast'), toastTimer = 0;
  all('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      (navigator.clipboard ? navigator.clipboard.writeText(EMAIL) : Promise.reject()).then(function () {
        toast.textContent = say('Email copied: ', 'Correo copiado: ') + EMAIL;
        toast.classList.add('on');
        clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('on'); }, 2800);
      }, function () { location.href = 'mailto:' + EMAIL; });
    });
  });

  /* ---------- The time where I am. The dot on the portrait is the hour hand. ---------- */
  function clock() {
    var now = new Date();
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Costa_Rica', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now);
      var read = function (type) { return +parts.filter(function (p) { return p.type === type; })[0].value; };
      $('#dial').style.setProperty('--hour', ((read('hour') % 12) + read('minute') / 60) * 30 + 'deg');
      var time = new Intl.DateTimeFormat(say('en-US', 'es-CR'), { timeZone: 'America/Costa_Rica', hour: 'numeric', minute: '2-digit', hour12: true }).format(now);
      $('#clock').textContent = time + say(' in Heredia, Costa Rica', ' en Heredia, Costa Rica');
    } catch (e) { /* the place stays, without the time */ }
  }
  setInterval(clock, 20000);
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Career line: one month is always the same width ---------- */
  var plot = $('#plot'), jobs = all('li', plot), svg = null;
  var NS = 'http://www.w3.org/2000/svg';
  var when = function (text) { var p = text.split('-'); return +p[0] + (p[1] - 1) / 12; };
  var today = (function () { var d = new Date(); return d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12; })();
  function add(tag, cls, attrs, text) {
    var el = document.createElementNS(NS, tag);
    el.setAttribute('class', cls);
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (text) el.textContent = text;
    svg.append(el);
    return el;
  }
  function career() {
    var width = plot.clientWidth, small = width < 640;
    var start = when('2020-08'), side = small ? 112 : Math.min(236, width * 0.24), right = width - side;
    var x = function (y) { return 2 + (y - start) / (today - start) * (right - 2); };
    var gap = small ? 46 : 74, top = small ? 22 : 30, c = small ? 3 : 8;
    var main = top + gap * 3, row = function (lane) { return main - lane * gap; };
    var axis = row(-1) + (small ? 62 : 74), SPAN = 2.4;
    var delay = function (y) { return ((y - start) / (today - start) * SPAN).toFixed(2) + 's'; };
    if (svg) svg.remove();
    svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true');
    plot.prepend(svg);
    plot.classList.add('is-drawn');
    plot.style.setProperty('--h', axis + 34 + 'px');

    /* Ruler: a tick for every month, a longer one for every January. */
    var months = '', years = 'M2 ' + axis + 'H' + right;
    for (var m = 0; start + m / 12 <= today; m++) {
      var at = start + m / 12;
      if (Math.abs(at - Math.round(at)) < 0.01) {
        years += 'M' + x(at) + ' ' + axis + 'v10';
        add('text', '', { x: x(at) + 5, y: axis + 22 }, String(Math.round(at)));
      } else months += 'M' + x(at) + ' ' + axis + 'v5';
    }
    add('path', 'ruler ruler--fine', { d: months }); add('path', 'ruler', { d: years });
    add('path', 'today', { d: 'M' + right + ' ' + (top - 14) + 'V' + (axis + 10) });
    add('text', 'is-today', { x: right + 6, y: axis + 22 }, say('Today', 'Hoy'));

    var knots = [];
    jobs.forEach(function (li) {
      var from = when(li.dataset.from), to = li.dataset.to ? when(li.dataset.to) : today, now = !li.dataset.to;
      var lane = +li.dataset.lane, y = row(lane), a = x(from), b = x(to), id = li.dataset.id, past = now ? '' : ' past';
      var up = lane > 0 ? -1 : 1;
      var d = lane === 0 ? 'M' + a + ' ' + y + 'H' + b
        : 'M' + (a - c) + ' ' + main + 'l' + c + ' ' + up * c + 'V' + (y - up * c) + 'l' + c + ' ' + up * c + 'H' + b;
      var line = add('path', 'line' + past, { d: d, pathLength: 1, 'data-id': id });
      line.style.setProperty('--d', delay(from));
      line.style.setProperty('--t', Math.max(0.35, (to - from) / (today - start) * SPAN).toFixed(2) + 's');
      if (lane === 0) knots.push([a, y, 'knot' + past, from, id]);
      else knots.push([a - c, main, 'knot' + past, from, id]);
      /* Amazon ends where LSEG begins: one knot. */
      if (id !== 'amazon') knots.push([b, y, 'knot end' + past, to, id]);
      if (now) add('path', 'lead-in', { d: 'M' + (b + 7) + ' ' + y + 'H' + (b + (small ? 11 : 18)) });
      li.classList.toggle('now', now);
      li.style.setProperty('--d', delay(now ? today : from + 0.2));
      li.style.setProperty('--x', (now ? right + (small ? 15 : 26) : lane === 0 ? a : a + c) + 'px');
      li.style.setProperty('--y', (now ? y : y + 13) + 'px');
      li.style.setProperty('--room', (now ? side - (small ? 15 : 26) : lane === 0 ? x(when('2025-09')) - a - 14 : width - a - c) + 'px');
    });
    /* The promotion inside Amazon. */
    knots.push([x(when('2021-05')), main, 'knot past', when('2021-05'), 'amazon']);
    if (!small) {
      var up = add('text', '', { x: x(when('2021-05')), y: main - 16, 'text-anchor': 'middle' }, say('Promoted', 'Ascenso'));
      up.style.setProperty('--d', delay(when('2021-05')));
    }
    knots.forEach(function (k) {
      add('circle', k[2], { cx: k[0], cy: k[1], r: small ? 4 : 5.5, 'data-id': k[4] }).style.setProperty('--d', delay(k[3]));
    });
  }
  /* Pointing at a job leaves only its line lit. */
  function pick(id) {
    plot.classList.toggle('is-picking', !!id);
    all('[data-id]', plot).forEach(function (el) { el.classList.toggle('is-picked', el.dataset.id === id); });
  }
  jobs.forEach(function (li) {
    li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(li.dataset.id); });
    li.addEventListener('pointerleave', function () { pick(''); });
    li.addEventListener('focusin', function () { pick(li.dataset.id); });
    li.addEventListener('focusout', function () { pick(''); });
  });

  /* ---------- Role lens ---------- */
  var roles = $('#roles'), wins = all('[data-fit]'), count = $('#count'), keys = all('[data-lens]'), lens = '';
  function fit() {
    var hits = 0;
    wins.forEach(function (li) {
      var yes = !!lens && li.dataset.fit.split(' ').indexOf(lens) >= 0;
      li.classList.toggle('is-fit', yes); if (yes) hits++;
    });
    roles.classList.toggle('is-lensed', !!lens);
    keys.forEach(function (k) { k.setAttribute('aria-pressed', String(k.dataset.lens === lens)); });
    all('[data-lens-text]').forEach(function (p) { p.hidden = p.dataset.lensText !== lens; });
    count.hidden = !lens;
    count.textContent = say(hits + ' of ' + wins.length + ' achievements fit.', 'Encajan ' + hits + ' de ' + wins.length + ' logros.');
  }
  keys.forEach(function (k) { k.addEventListener('click', function () { lens = k.dataset.lens; fit(); }); });

  /* Phones: the rest of each job is one tap away. */
  all('.role', roles).forEach(function (job) {
    var rest = all('li', job).length - 3;
    if (rest < 1) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'link more';
    [['en', rest === 1 ? '1 more achievement' : rest + ' more achievements'], ['es', rest === 1 ? '1 logro más' : rest + ' logros más']].forEach(function (p) {
      var s = document.createElement('span'); s.lang = p[0]; s.textContent = p[1]; b.append(s);
    });
    b.addEventListener('click', function () { job.classList.add('is-open'); });
    job.append(b);
  });

  /* ---------- The trace beside the experience: a branch that joins the main line ---------- */
  var rail = $('.rail'), track = $('.rail__track'), live = $('.rail__live'), dots = $('.rail g'), nodes = [], length = 0, first = 0, last = 0;
  function route() {
    var box = roles.getBoundingClientRect(), small = innerWidth <= 640;
    var out = small ? 15 : 30, inn = small ? 4 : 8, cut = out - inn;
    var y = function (el) { var r = el.getBoundingClientRect(); return r.top - box.top + 14; };
    var bend = $('.roles__group--main').getBoundingClientRect().top - box.top + 24;
    first = y($('.roles__group')); last = box.height - 40;
    var d = 'M' + out + ' ' + first + 'V' + bend + 'l' + -cut + ' ' + cut + 'V' + last;
    track.setAttribute('d', d); live.setAttribute('d', d);
    length = track.getTotalLength();
    live.style.strokeDasharray = length + ' ' + length;
    dots.textContent = '';
    nodes = all('.role h4', roles).map(function (h) {
      var at = y(h), c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', at > bend ? inn : out); c.setAttribute('cy', at); c.setAttribute('r', 5);
      dots.append(c);
      return { y: at, c: c };
    });
    read();
  }

  /* ---------- What follows the reader ---------- */
  var bar = $('.bar'), links = all('a', nav).map(function (a) { return { a: a, to: $(a.getAttribute('href')) }; }), queued = false;
  function read() {
    queued = false;
    bar.classList.toggle('is-off', scrollY > 8);
    var here = null, end = scrollY >= root.scrollHeight - innerHeight - 4;
    links.forEach(function (l) { if (l.to.getBoundingClientRect().top < innerHeight * 0.4) here = l.a; });
    if (end) here = links[links.length - 1].a;
    links.forEach(function (l) { if (l.a === here) l.a.setAttribute('aria-current', 'true'); else l.a.removeAttribute('aria-current'); });
    var reach = innerHeight * 0.6 - roles.getBoundingClientRect().top;
    live.style.strokeDashoffset = length * (1 - clamp((reach - first) / (last - first)));
    nodes.forEach(function (n) { n.c.classList.toggle('on', n.y < reach); });
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(read); } }, { passive: true });

  function refresh() { clock(); fit(); career(); route(); }
  language(root.lang === 'es' ? 'es' : 'en');
  refresh();
  var size = 0, wide = innerWidth;
  new ResizeObserver(function () {
    clearTimeout(size);
    size = setTimeout(function () { if (innerWidth !== wide) { wide = innerWidth; career(); } route(); }, 80);
  }).observe($('main'));

  /* ---------- Reveals ---------- */
  all('.flat, .blocks').forEach(function (g) { all('i', g).forEach(function (el, i) { el.style.setProperty('--i', i); }); });
  var eye = new IntersectionObserver(function (seen) {
    seen.forEach(function (s) {
      if (!s.isIntersecting) return;
      s.target.classList.add('in'); eye.unobserve(s.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  all('[data-reveal]').forEach(function (el) { eye.observe(el); });
  /* The drawing starts when the main line is on screen, not when its corner shows up. */
  var pen = new IntersectionObserver(function (seen) {
    if (!seen[0].isIntersecting) return;
    pen.disconnect(); plot.classList.add('in');
    setTimeout(function () { plot.classList.add('is-done'); }, 3400);
  }, { threshold: 0.55 });
  pen.observe(plot);

  /* ---------- The light on the metal follows the pointer ---------- */
  if (matchMedia('(hover: hover)').matches && !still) {
    var hero = $('.hero');
    hero.addEventListener('pointermove', function (e) {
      hero.style.setProperty('--lx', (e.clientX / innerWidth * 100).toFixed(1) + '%');
      hero.style.setProperty('--ly', ((e.clientY + scrollY) / hero.offsetHeight * 100).toFixed(1) + '%');
    }, { passive: true });
  }
})();
