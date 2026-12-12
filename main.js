/* =====================================================================
   AI AUTONO — main.js  (shared by every page)
   1) page loader (simple fade) helpers
   2) onboarding "Hyperspace Forge" (home only, once per visit)
   3) loader reveal on enter   4) page-switch interception
   5) sticky nav   6) mobile menu   7) scroll reveal   8) form   9) year
   ===================================================================== */

var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var pt = document.getElementById('pt');

/* ---------- 1) simple-fade loader helpers ---------- */
function ptReveal() {
  if (!pt || REDUCE) return;
  requestAnimationFrame(function () { pt.classList.remove('cover'); });
}
function ptOpenInstant() {
  if (!pt) return;
  var prev = pt.style.transition;
  pt.style.transition = 'none';
  pt.classList.remove('cover');
  pt.getBoundingClientRect();
  pt.style.transition = prev;
}
function ptCoverThen(cb) {
  if (!pt || REDUCE) { if (cb) cb(); return; }
  pt.classList.add('cover');
  setTimeout(function () { if (cb) cb(); }, 440);
}

/* ---------- 2) ONBOARDING: 4-Stage Intro (INITIALIZING -> CONNECTING -> CONNECTED -> Lockup + Progress) ---------- */
(function () {
  var ob = document.getElementById('ob');
  if (!ob) return;
  if (REDUCE) { ob.remove(); return; }

  var seen = false;
  try { seen = sessionStorage.getItem('ai_intro_seen') === '1'; } catch (e) { }
  if (seen) { ob.remove(); return; }
  try { sessionStorage.setItem('ai_intro_seen', '1'); } catch (e) { }

  window.__introWillPlay = true;
  ptOpenInstant();
  document.body.classList.add('no-scroll');

  var statusEl = document.getElementById('obStatus');
  var fill = document.getElementById('obFill');
  var canvas = document.getElementById('obFx');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var finished = false;

  // Floating purple & gold particles converging toward center during stages 1-2
  var pts = [], W = 0, H = 0, DPR = 1, stage = 1;
  if (ctx) {
    var resize = function () {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * DPR; canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };
    resize();
    for (var i = 0; i < 18; i++) {
      var ang = Math.random() * Math.PI * 2;
      var dist = 90 + Math.random() * 170;
      pts.push({
        x: W / 2 + Math.cos(ang) * dist,
        y: H / 2 + Math.sin(ang) * dist,
        r: 1.6 + Math.random() * 1.8,
        gold: i % 2 === 0,
        alpha: 0.75 + Math.random() * 0.25
      });
    }
    (function draw() {
      if (finished) return;
      ctx.clearRect(0, 0, W, H);
      for (var k = 0; k < pts.length; k++) {
        var p = pts[k];
        if (stage === 1) {
          p.x += (W / 2 - p.x) * 0.018;
          p.y += (H / 2 - p.y) * 0.018;
        } else if (stage === 2) {
          p.x += (W / 2 - p.x) * 0.035;
          p.y += (H / 2 - p.y) * 0.035;
          p.alpha = Math.max(0, p.alpha - 0.012);
        } else {
          p.alpha = Math.max(0, p.alpha - 0.03);
        }
        if (p.alpha <= 0.01) continue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? 'rgba(255,200,87,' + p.alpha + ')'
          : 'rgba(177,69,255,' + p.alpha + ')';
        ctx.fill();
      }
      requestAnimationFrame(draw);
    })();
  }

  function setStage(n, label) {
    stage = n;
    ob.setAttribute('data-stage', String(n));
    if (statusEl && label) {
      statusEl.classList.add('fade');
      setTimeout(function () {
        if (finished) return;
        statusEl.textContent = label;
        statusEl.classList.remove('fade');
      }, 160);
    }
  }

  function finish() {
    if (finished) return;
    finished = true;
    ob.classList.add('done');
    document.body.classList.remove('no-scroll');
    setTimeout(function () { ob.remove(); }, 650);
  }

  // Balanced smooth pacing (~5.5s total)
  // Stage 1: INITIALIZING (0ms - 1300ms)
  ob.setAttribute('data-stage', '1');
  if (statusEl) statusEl.textContent = 'INITIALIZING';
  // Stage 2: CONNECTING (1300ms - 2600ms)
  setTimeout(function () { if (!finished) setStage(2, 'CONNECTING'); }, 1300);
  // Stage 3: CONNECTED + expanding pulse ring (2600ms - 3800ms)
  setTimeout(function () { if (!finished) setStage(3, 'CONNECTED'); }, 2600);
  // Stage 4: Brand Lockup (AI AUTONO / SCALE YOUR TIME) + Progress Bar (3800ms - 5500ms)
  setTimeout(function () {
    if (finished) return;
    stage = 4;
    ob.setAttribute('data-stage', '4');
    requestAnimationFrame(function () { if (fill) fill.style.width = '100%'; });
  }, 3800);

  ob.addEventListener('click', finish);
  setTimeout(finish, 5500);
})();

/* ---------- 3) loader reveal on enter ---------- */
(function () { if (!pt) return; if (window.__introWillPlay) return; ptReveal(); })();

/* ---------- 4) page-switch interception ---------- */
(function () {
  if (!pt) return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#') return;
    if (href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0 || href.indexOf('javascript:') === 0) return;
    if (a.target === '_blank') return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (a.hostname && a.hostname !== location.hostname) return;
    if (a.href === location.href) { e.preventDefault(); return; }
    e.preventDefault();
    ptCoverThen(function () { location.href = a.href; });
  });
  window.addEventListener('pageshow', function (ev) { if (ev.persisted && pt) pt.classList.remove('cover'); });
})();

/* ---------- 5) sticky nav ---------- */
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 30); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ---------- 6) mobile menu ---------- */
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.nav-menu');
  if (!toggle || !menu) return;
  var setOpen = function (open) { toggle.classList.toggle('open', open); menu.classList.toggle('open', open); };
  toggle.addEventListener('click', function () { setOpen(!menu.classList.contains('open')); });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
})();

/* ---------- 7) scroll reveal ---------- */
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!items.length || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el = entry.target, delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(function () { el.classList.add('in'); }, delay);
        io.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();

/* ---------- 8) contact form (Web3Forms -> info@aiautono.io) ---------- */
(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;
  var WEB3FORMS_KEY = '8d4d0967-8ca5-4b76-92f5-b8789336362f';
  var success = document.getElementById('formSuccess');
  var errEl = document.getElementById('formError');
  var submitBtn = document.getElementById('contactSubmit') || form.querySelector('button[type="submit"]');
  var serviceEl = document.getElementById('service');

  /* Preselect service from ?interest= query param (trial / audit / packages) */
  try {
    var params = new URLSearchParams(window.location.search);
    var interest = (params.get('interest') || '').toLowerCase();
    var map = {
      trial: '45-Day Free Trial (AI & ERP)',
      audit: 'Free Business Automation Audit',
      packages: 'Packages A / B / C Inquiry'
    };
    if (serviceEl && map[interest]) serviceEl.value = map[interest];
  } catch (e) { }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
    var origHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }

    var fd = new FormData(form);
    var payload = {
      access_key: WEB3FORMS_KEY,
      from_name: 'AI AUTONO Website',
      subject: 'New Website Inquiry — ' + (fd.get('service') || 'General'),
      name: fd.get('name') || '',
      email: fd.get('email') || '',
      business: fd.get('business') || '',
      service: fd.get('service') || '',
      message: fd.get('message') || '',
      botcheck: fd.get('botcheck') ? true : false
    };

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.success) {
          form.reset();
          form.style.display = 'none';
          if (success) success.classList.add('show');
        } else {
          throw new Error((data && data.message) || 'Submission failed');
        }
      })
      .catch(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = origHtml; }
        if (errEl) {
          errEl.textContent = 'Could not send right now. Please try again or email info@aiautono.io directly.';
          errEl.style.display = 'block';
        }
      });
  });
})();

/* ---------- 9) footer year ---------- */
(function () { var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear(); })();

/* ===================== UPGRADE: interactive functions ===================== */

/* scroll progress bar */
(function () {
  var bar = document.getElementById('scrollBar');
  if (!bar) return;
  var upd = function () {
    var h = document.documentElement;
    var sc = h.scrollTop || document.body.scrollTop;
    var max = (h.scrollHeight - h.clientHeight) || 1;
    bar.style.width = (sc / max * 100) + '%';
  };
  upd();
  window.addEventListener('scroll', upd, { passive: true });
  window.addEventListener('resize', upd);
})();

/* back to top */
(function () {
  var b = document.getElementById('toTop');
  if (!b) return;
  var t = function () { b.classList.toggle('show', window.scrollY > 500); };
  t();
  window.addEventListener('scroll', t, { passive: true });
  b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' }); });
})();

/* animated counters */
(function () {
  var els = document.querySelectorAll('.count');
  if (!els.length) return;
  var run = function (el) {
    var target = parseFloat(el.dataset.count) || 0;
    var suf = el.dataset.suffix || '';
    var dec = el.dataset.dec ? parseInt(el.dataset.dec, 10) : 0;
    if (REDUCE) { el.textContent = target.toFixed(dec) + suf; return; }
    var st = null, dur = 1400;
    var step = function (ts) {
      if (!st) st = ts;
      var p = Math.min((ts - st) / dur, 1);
      el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.4 });
  els.forEach(function (el) { io.observe(el); });
})();

/* testimonials slider */
(function () {
  var s = document.getElementById('slider');
  if (!s) return;
  var track = s.querySelector('.slides');
  var slides = s.querySelectorAll('.slides > *');
  var dotsWrap = s.querySelector('.slider-dots');
  var i = 0, n = slides.length, timer;
  var dots = [];
  for (var d = 0; d < n; d++) {
    (function (idx) {
      var b = document.createElement('button');
      b.setAttribute('aria-label', 'Go to slide ' + (idx + 1));
      if (idx === 0) b.className = 'active';
      b.addEventListener('click', function () { go(idx); reset(); });
      dotsWrap.appendChild(b);
      dots.push(b);
    })(d);
  }
  function go(idx) {
    i = (idx + n) % n;
    track.style.transform = 'translateX(-' + (i * 100) + '%)';
    dots.forEach(function (b, k) { b.classList.toggle('active', k === i); });
  }
  var prev = s.querySelector('.arrow.prev'), next = s.querySelector('.arrow.next');
  if (prev) prev.addEventListener('click', function () { go(i - 1); reset(); });
  if (next) next.addEventListener('click', function () { go(i + 1); reset(); });
  function reset() { if (REDUCE) return; clearInterval(timer); timer = setInterval(function () { go(i + 1); }, 5000); }
  reset();
  s.addEventListener('mouseenter', function () { clearInterval(timer); });
  s.addEventListener('mouseleave', reset);
})();

/* FAQ accordion */
(function () {
  var items = document.querySelectorAll('.faq-item');
  if (!items.length) return;
  items.forEach(function (it) {
    var q = it.querySelector('.faq-q'), a = it.querySelector('.faq-a');
    q.addEventListener('click', function () {
      var open = it.classList.contains('open');
      items.forEach(function (o) { o.classList.remove('open'); var oa = o.querySelector('.faq-a'); if (oa) oa.style.maxHeight = null; });
      if (!open) { it.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
    });
  });
})();

/* ROI / savings calculator */
(function () {
  var staff = document.getElementById('roiStaff');
  if (!staff) return;
  var hours = document.getElementById('roiHours'), rate = document.getElementById('roiRate'), eff = document.getElementById('roiEff');
  var so = document.getElementById('roiStaffOut'), ho = document.getElementById('roiHoursOut'), ro = document.getElementById('roiRateOut'), eo = document.getElementById('roiEffOut');
  var hv = document.getElementById('roiHoursSaved'), mo = document.getElementById('roiMoSaved'), yr = document.getElementById('roiYrSaved');
  var money = function (v) { return '$' + Math.round(v).toLocaleString(); };
  function calc() {
    var s = +staff.value, h = +hours.value, r = +rate.value, e = +eff.value / 100;
    so.textContent = s; ho.textContent = h; ro.textContent = '$' + r; eo.textContent = Math.round(e * 100) + '%';
    var hrsMonth = s * h * 4.33 * e;
    hv.textContent = Math.round(hrsMonth).toLocaleString();
    mo.textContent = money(hrsMonth * r);
    yr.textContent = money(hrsMonth * r * 12);
  }
  [staff, hours, rate, eff].forEach(function (el) { el.addEventListener('input', calc); });
  calc();
})();

/* portfolio filter */
(function () {
  var bar = document.getElementById('filterbar');
  if (!bar) return;
  var cards = document.querySelectorAll('[data-cat]');
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    bar.querySelectorAll('button').forEach(function (x) { x.classList.remove('active'); });
    b.classList.add('active');
    var f = b.dataset.filter;
    cards.forEach(function (c) { c.classList.toggle('hide', !(f === 'all' || c.dataset.cat === f)); });
  });
})();

/* newsletter (footer -> Web3Forms) */
(function () {
  var f = document.getElementById('newsletterForm');
  if (!f) return;
  var ok = f.parentElement.querySelector('.ok');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var inp = f.querySelector('input[type="email"]');
    var email = inp ? inp.value.trim() : '';
    if (!email) return;
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: '8d4d0967-8ca5-4b76-92f5-b8789336362f',
        from_name: 'AI AUTONO Website',
        subject: 'New Newsletter Subscriber — AI AUTONO',
        email: email
      })
    }).catch(function () { });
    f.reset();
    if (ok) ok.classList.add('show');
  });
})();

/* AI assistant chatbot (scripted) */
(function () {
  var launch = document.getElementById('chatLaunch'), panel = document.getElementById('chatPanel');
  if (!launch || !panel) return;
  var body = document.getElementById('chatBody'),
    closeB = document.getElementById('chatClose'),
    form = document.getElementById('chatForm'),
    text = document.getElementById('chatText'),
    sugg = document.getElementById('chatSugg');

  var KB = [
    { k: ['service', 'offer', 'do you do', 'what do', 'help with', 'can you'], a: "We build AI &amp; automation for SMEs: AI chatbots &amp; sales agents, workflow automation (n8n), HR systems, CRM &amp; marketing automation, and custom dashboards. Which area interests you?" },
    { k: ['price', 'cost', 'how much', 'pricing', 'budget', 'rate'], a: "Every project is scoped to your needs, so pricing varies. The best first step is a free consultation where we map your savings. <a href='contact.html'>Book a free call &rarr;</a>" },
    { k: ['facebook', 'messenger', 'social', 'instagram', 'page'], a: "Yes! We build Facebook/Messenger AI bots that auto-reply, qualify leads and hand hot ones to your team. See <a href='portfolio.html'>our work &rarr;</a>" },
    { k: ['hr', 'recruit', 'attendance', 'employee', 'staff', 'leave'], a: "Our HR automation covers recruitment, interview scheduling, attendance and a live dashboard &mdash; typically saving 20+ hours a week. More on the <a href='services.html'>services page &rarr;</a>" },
    { k: ['contact', 'call', 'talk', 'book', 'consult', 'demo', 'meeting'], a: "Great &mdash; head to the <a href='contact.html'>contact page</a> to book a free 30-minute consultation. We usually reply within 24 hours." },
    { k: ['industry', 'restaurant', 'retail', 'clinic', 'hotel', 'logistics', 'shop'], a: "We work across restaurants, retail, HR, hospitality, logistics, healthcare and more. See how we help your sector on the <a href='industries.html'>industries page &rarr;</a>" },
    { k: ['time', 'how long', 'fast', 'quick', 'when'], a: "Most first automations launch within 1&ndash;3 weeks. We start with your highest-impact task so you see results fast." },
    { k: ['hi', 'hello', 'hey', 'good '], a: "Hello! 👋 What would you like to automate? You can ask about our services, pricing, or book a free call." },
    { k: ['thank', 'thanks', 'great', 'awesome', 'cool'], a: "You're welcome! Anything else I can help with? When you're ready, the <a href='contact.html'>contact page</a> is the fastest way to start." }
  ];
  var FALLBACK = "Thanks for your message! For anything specific, the fastest way is a free consultation &mdash; head to the <a href='contact.html'>contact page</a> and we'll get right back to you.";
  var GREET = "Hi! I'm the AI AUTONO assistant 🤖 Ask me what we do, how much it costs, or how we could automate your business.";
  var seeded = false;

  function addMsg(txt, who) {
    var d = document.createElement('div');
    d.className = 'msg ' + who;
    d.innerHTML = txt;
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    return d;
  }
  function botReply(q) {
    var t = addMsg("<span></span><span></span><span></span>", "bot typing");
    var ql = ' ' + q.toLowerCase() + ' ', ans = FALLBACK;
    for (var i = 0; i < KB.length; i++) {
      var hit = false;
      for (var j = 0; j < KB[i].k.length; j++) { if (ql.indexOf(KB[i].k[j]) >= 0) { hit = true; break; } }
      if (hit) { ans = KB[i].a; break; }
    }
    setTimeout(function () { t.className = 'msg bot'; t.innerHTML = ans; body.scrollTop = body.scrollHeight; }, 650 + Math.random() * 500);
  }
  function openChat() {
    panel.classList.add('open');
    launch.classList.add('hidden');
    if (!seeded) { seeded = true; addMsg(GREET, 'bot'); }
    if (text) text.focus();
  }
  function closeChat() { panel.classList.remove('open'); launch.classList.remove('hidden'); }

  launch.addEventListener('click', openChat);
  if (closeB) closeB.addEventListener('click', closeChat);
  if (sugg) sugg.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var q = b.textContent; addMsg(q, 'user'); botReply(q);
  });
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = (text.value || '').trim(); if (!q) return;
    addMsg(q, 'user'); text.value = ''; botReply(q);
  });
})();

/* ===================== PHASE 1: Theme controller & Social links ===================== */

/* Theme toggle & OS preference sync (does NOT initialize theme; inline <head> script owns initialization) */
(function () {
  var THEME_KEY = 'aiautono_theme';
  var THEME_COLORS = { dark: '#14032e', light: '#faf8ff' };
  var root = document.documentElement;
  var btn = document.getElementById('themeToggle');
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function getStoredTheme() {
    try {
      var v = localStorage.getItem(THEME_KEY);
      return (v === 'light' || v === 'dark') ? v : null;
    } catch (e) {
      return null;
    }
  }

  function saveTheme(theme) {
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { }
  }

  function currentTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function syncUI(theme) {
    if (metaTheme) metaTheme.setAttribute('content', THEME_COLORS[theme] || THEME_COLORS.dark);
    if (btn) {
      var next = theme === 'light' ? 'dark' : 'light';
      btn.setAttribute('aria-label', 'Switch to ' + next + ' mode');
      btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      btn.setAttribute('title', 'Switch to ' + next + ' mode');
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    syncUI(theme);
  }

  /* Sync toggle button & meta to whatever the inline <head> script already initialized */
  syncUI(currentTheme());

  /* Enable smooth theme transitions only after initial page load to avoid flash */
  if (!REDUCE) {
    var enableTransitions = function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { root.classList.add('theme-ready'); });
      });
    };
    if (document.readyState === 'complete') enableTransitions();
    else window.addEventListener('load', enableTransitions, { once: true });
  }

  if (btn) {
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      applyTheme(next);
      saveTheme(next);
    });
  }

  /* Respond to OS theme changes ONLY when no manual preference is saved */
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: light)');
    var onOSChange = function (e) {
      if (getStoredTheme()) return;
      applyTheme(e.matches ? 'light' : 'dark');
    };
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onOSChange);
    else if (typeof mq.addListener === 'function') mq.addListener(onOSChange);
  }
})();

/* Centralized footer social media renderer */
(function () {
  var PLATFORMS = [
    {
      key: 'facebook',
      label: 'AI AUTONO on Facebook',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.3-.04-1.31-.14-2.49-.14-2.46 0-4.15 1.5-4.15 4.26V9.6H7.36v3.2h2.79V21h3.35Z"/></svg>'
    },
    {
      key: 'linkedin',
      label: 'AI AUTONO on LinkedIn',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.02c0-3.03-1.62-4.77-4.23-4.77-1.95 0-2.83 1.07-3.32 1.83V8.5H9.52c.04.98 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1.01 1.85 2.49V19.5h3.37l.34-6.48Z"/></svg>'
    },
    {
      key: 'telegram',
      label: 'AI AUTONO on Telegram',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.2 4.6a1.1 1.1 0 0 0-1.15-.15L3.3 11.2a1 1 0 0 0 .06 1.88l4.1 1.35 1.55 4.95a1 1 0 0 0 1.66.4l2.28-2.25 4.48 3.3a1.1 1.1 0 0 0 1.72-.66l2.45-14.3a1.1 1.1 0 0 0-.4-1.27ZM9.45 14.3l8.18-5.9-6.25 7.3-.28 2.42-1.17-3.7-.48-.12Z"/></svg>'
    },
    {
      key: 'youtube',
      label: 'AI AUTONO on YouTube',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.92 4.78 12 4.78 12 4.78s-5.92 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95A28.7 28.7 0 0 0 2 12a28.7 28.7 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.72.46 7.64.46 7.64.46s5.92 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.7 28.7 0 0 0 22 12a28.7 28.7 0 0 0-.42-4.81ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z"/></svg>'
    },
    {
      key: 'instagram',
      label: 'AI AUTONO on Instagram',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>'
    },
    {
      key: 'tiktok',
      label: 'AI AUTONO on TikTok',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.59-2.59 2.59 2.59 0 0 1 2.59-2.59c.27 0 .53.04.78.12V9.66a5.76 5.76 0 0 0-.78-.05A5.68 5.68 0 0 0 4.18 15.3 5.68 5.68 0 0 0 9.86 21a5.68 5.68 0 0 0 5.68-5.68V9.01a7.35 7.35 0 0 0 4.28 1.38V7.3a4.28 4.28 0 0 1-3.22-1.48Z"/></svg>'
    }
  ];

  function isValidHttpUrl(value) {
    if (typeof value !== 'string') return false;
    var trimmed = value.trim();
    if (!trimmed || trimmed === '#') return false;
    try {
      var parsed = new URL(trimmed);
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !!parsed.hostname;
    } catch (e) {
      return false;
    }
  }

  function renderSocialLinks(linksOverride) {
    var wrap = document.getElementById('footerSocialWrap');
    var container = document.getElementById('footerSocial');
    if (!wrap || !container) return;

    var config = linksOverride || (typeof SOCIAL_LINKS !== 'undefined' ? SOCIAL_LINKS : null);
    container.innerHTML = '';

    if (!config || typeof config !== 'object') {
      wrap.hidden = true;
      return;
    }

    var count = 0;
    for (var i = 0; i < PLATFORMS.length; i++) {
      var p = PLATFORMS[i];
      var raw = config[p.key];
      if (!isValidHttpUrl(raw)) continue;

      var a = document.createElement('a');
      a.href = raw.trim();
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', p.label);
      a.setAttribute('title', p.label);
      a.innerHTML = p.svg;
      container.appendChild(a);
      count++;
    }

    wrap.hidden = count === 0;
  }

  window.renderSocialLinks = renderSocialLinks;
  renderSocialLinks();
})();

/* Custom interactive reticle mouse cursor (matches live aiautono.io) */
(function () {
  if (REDUCE) return;
  if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;

  var ring = document.createElement('div');
  ring.className = 'cursor';
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = '<svg class="cring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="none" stroke-width="1" stroke-dasharray="2 4"/></svg>';

  var dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');

  document.body.appendChild(ring);
  document.body.appendChild(dot);

  var mx = -100, my = -100, rx = -100, ry = -100, active = false;

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;
    if (!active) {
      active = true;
      rx = mx; ry = my;
      document.body.classList.add('has-cursor');
      ring.classList.add('on');
      dot.classList.add('on');
    }
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
  }, { passive: true });

  document.addEventListener('mouseleave', function () {
    ring.classList.remove('on');
    dot.classList.remove('on');
  });
  document.addEventListener('mouseenter', function () {
    if (active) { ring.classList.add('on'); dot.classList.add('on'); }
  });

  var hoverSel = 'a, button, input, select, textarea, .article-card, [role="button"]';
  document.addEventListener('mouseover', function (e) {
    if (e.target && e.target.closest && e.target.closest(hoverSel)) ring.classList.add('big');
  }, { passive: true });
  document.addEventListener('mouseout', function (e) {
    if (e.target && e.target.closest && e.target.closest(hoverSel)) ring.classList.remove('big');
  }, { passive: true });

  (function loop() {
    if (active) {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
    }
    requestAnimationFrame(loop);
  })();
})();

/* Resources nav dropdown (accessible toggle) */
(function () {
  var dds = document.querySelectorAll('.nav-dropdown');
  if (!dds.length) return;
  dds.forEach(function (dd) {
    var btn = dd.querySelector('.nav-dropdown-btn');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = dd.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function () {
    dds.forEach(function (dd) {
      dd.classList.remove('open');
      var btn = dd.querySelector('.nav-dropdown-btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      dds.forEach(function (dd) {
        dd.classList.remove('open');
        var btn = dd.querySelector('.nav-dropdown-btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }
  });
})();

/* Articles page renderer & reader modal */
(function () {
  var grid = document.getElementById('articlesGrid');
  if (!grid || typeof RESOURCES_ARTICLES === 'undefined') return;
  var filterBar = document.getElementById('articleFilter');
  var modal = document.getElementById('articleModal');
  var mCat = document.getElementById('modalCat');
  var mDate = document.getElementById('modalDate');
  var mTitle = document.getElementById('modalTitle');
  var mBody = document.getElementById('modalBody');
  var mClose = document.getElementById('modalClose');

  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s == null ? '' : String(s);
    return d.innerHTML;
  }

  function makeExcerpt(a) {
    if (a.excerpt && a.excerpt.trim()) return a.excerpt.trim();
    var clean = (a.body || '').replace(/\s+/g, ' ').trim();
    return clean.length > 150 ? clean.slice(0, 150) + '…' : clean;
  }

  function openArticle(a) {
    if (!modal) return;
    if (mCat) mCat.textContent = a.category || 'Article';
    if (mDate) mDate.textContent = a.published_at || '';
    if (mTitle) mTitle.textContent = a.title || '';
    if (mBody) mBody.textContent = a.body || a.excerpt || '';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    if (mClose) mClose.focus();
  }

  function closeArticle() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  if (mClose) mClose.addEventListener('click', closeArticle);
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeArticle(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeArticle(); });

  function render(cat) {
    grid.innerHTML = '';
    var list = RESOURCES_ARTICLES.filter(function (a) { return cat === 'all' || a.category === cat; });
    list.forEach(function (a) {
      var card = document.createElement('article');
      card.className = 'card article-card';
      card.tabIndex = 0;
      var imgHtml = a.image
        ? '<div class="article-cover"><img src="' + esc(a.image.replace(/^\//, '')) + '" alt="" loading="lazy"></div>'
        : '<div class="article-cover is-fallback"><img src="favicon.png" alt=""></div>';
      card.innerHTML =
        imgHtml +
        '<div class="article-card-body">' +
        '<div class="res-meta"><span class="res-tag">' + esc(a.category || 'Article') + '</span></div>' +
        '<h3>' + esc(a.title) + '</h3>' +
        '<span class="res-date">' + esc(a.published_at || '') + '</span>' +
        '</div>';
      var coverImg = card.querySelector('.article-cover img');
      if (coverImg && a.image) {
        coverImg.addEventListener('error', function () {
          var wrap = coverImg.parentElement;
          if (wrap) wrap.classList.add('is-fallback');
          coverImg.src = 'favicon.png';
        }, { once: true });
      }
      card.addEventListener('click', function () { openArticle(a); });
      card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openArticle(a); } });
      grid.appendChild(card);
    });
  }

  if (filterBar) {
    var cats = ['all'];
    RESOURCES_ARTICLES.forEach(function (a) { if (a.category && cats.indexOf(a.category) === -1) cats.push(a.category); });
    filterBar.innerHTML = '';
    cats.forEach(function (c, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = c === 'all' ? 'All (' + RESOURCES_ARTICLES.length + ')' : c;
      b.dataset.filter = c;
      if (idx === 0) b.className = 'active';
      filterBar.appendChild(b);
    });
    filterBar.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      filterBar.querySelectorAll('button').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      render(b.dataset.filter);
    });
  }

  render('all');
})();

/* Videos page renderer + modal (matching live aiautono.io) */
(function () {
  var grid = document.getElementById('videosGrid');
  if (!grid || typeof RESOURCES_VIDEOS === 'undefined') return;
  var countEl = document.getElementById('videosCount');
  if (countEl) countEl.textContent = RESOURCES_VIDEOS.length + ' videos';

  var modal = document.getElementById('videoModal');
  var mTitle = document.getElementById('vModalTitle');
  var mMeta = document.getElementById('vModalMeta');
  var mLink = document.getElementById('vModalLink');
  var mClose = document.getElementById('vModalClose');

  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s == null ? '' : String(s);
    return d.innerHTML;
  }

  function isSafeUrl(u) {
    try { var p = new URL(u); return p.protocol === 'https:' || p.protocol === 'http:'; } catch (e) { return false; }
  }

  function openVideo(v) {
    if (!modal) return;
    var url = isSafeUrl(v.embed_url) ? v.embed_url : '#';
    var isFb = url.indexOf('facebook.com') >= 0;
    if (mTitle) mTitle.textContent = v.title || '';
    if (mMeta) mMeta.textContent = ((v.category || 'UPDATES') + (v.published_at ? ' · ' + v.published_at : '')).toUpperCase();
    if (mLink) {
      mLink.href = url;
      mLink.textContent = isFb ? 'Watch on Facebook' : 'Watch Video';
    }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    if (mClose) mClose.focus();
  }

  function closeVideo() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  if (mClose) mClose.addEventListener('click', closeVideo);
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeVideo(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeVideo(); });

  RESOURCES_VIDEOS.forEach(function (v) {
    var card = document.createElement('article');
    card.className = 'card video-card';
    card.tabIndex = 0;
    var thumbSrc = v.thumbnail ? v.thumbnail.replace(/^\//, '') : '';
    var thumbClass = thumbSrc ? 'video-thumb has-img' : 'video-thumb is-fallback';
    var imgTag = thumbSrc ? '<img class="video-thumb-img" src="' + esc(thumbSrc) + '" alt="" loading="lazy">' : '';
    var dateTag = v.published_at ? '<span class="video-date-pill">' + esc(v.published_at) + '</span>' : '';
    card.innerHTML =
      '<div class="' + thumbClass + '">' +
      imgTag +
      '<span class="video-badge-pill">REEL</span>' +
      dateTag +
      '<div class="video-ring"><div class="video-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7-11-7Z"/></svg></div></div>' +
      '</div>' +
      '<div class="video-body">' +
      '<h3>' + esc(v.title) + '</h3>' +
      '<div class="video-cat">' + esc(v.category || 'Updates') + '</div>' +
      '</div>';
    var imgEl = card.querySelector('.video-thumb-img');
    if (imgEl) {
      imgEl.addEventListener('error', function () {
        var wrap = imgEl.parentElement;
        if (wrap) { wrap.classList.remove('has-img'); wrap.classList.add('is-fallback'); }
        imgEl.remove();
      }, { once: true });
    }
    card.addEventListener('click', function () { openVideo(v); });
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVideo(v); } });
    grid.appendChild(card);
  });
})();
