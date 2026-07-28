/* ════════════════════════════════════════════════════════
   script.js  —  Multi-Page Friendship Day Website
   Pages: index (loading) · welcome · journey · special · final
════════════════════════════════════════════════════════ */

'use strict';

/* ─── UTILS ─── */
const qs      = (s, ctx = document) => ctx.querySelector(s);
const qsa     = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const rand    = (a, b) => Math.random() * (b - a) + a;
const randInt = (a, b) => Math.floor(rand(a, b + 1));

/* ─── CURRENT PAGE ─── */
const PAGE = document.body.dataset.page || 'loading';

/* ════════════════════════════════════════════════════════
   PAGE TRANSITIONS
════════════════════════════════════════════════════════ */
function initPageFade() {
  const overlay = qs('#page-overlay');
  if (!overlay) return;
  // Fade IN on load
  requestAnimationFrame(() => setTimeout(() => overlay.classList.add('hidden'), 80));
}

window.navigateTo = function (url) {
  const overlay = qs('#page-overlay');
  if (!overlay) { window.location.href = url; return; }
  overlay.style.transition = 'opacity 0.5s ease';
  overlay.classList.remove('hidden');
  overlay.style.opacity = '1';
  overlay.style.pointerEvents = 'all';
  setTimeout(() => { window.location.href = url; }, 540);
};

/* ════════════════════════════════════════════════════════
   STAR CANVAS
════════════════════════════════════════════════════════ */
function initStarCanvas(id, count = 120) {
  const canvas = qs(`#${id}`);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let stars = [], W, H, raf;

  const resize = () => {
    W = canvas.width  = canvas.offsetWidth  || window.innerWidth;
    H = canvas.height = canvas.offsetHeight || window.innerHeight;
    stars = Array.from({ length: count }, () => ({
      x: rand(0, W), y: rand(0, H),
      r: rand(0.3, 1.7),
      speed: rand(0.003, 0.012),
      phase: rand(0, Math.PI * 2),
    }));
  };

  const draw = t => {
    ctx.clearRect(0, 0, W, H);
    stars.forEach(s => {
      const a = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
      ctx.fill();
    });
    raf = requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  raf = requestAnimationFrame(draw);
}

/* ════════════════════════════════════════════════════════
   FLOATING HEARTS
════════════════════════════════════════════════════════ */
function spawnHearts(containerId, count = 14) {
  const el = qs(`#${containerId}`);
  if (!el) return;
  el.innerHTML = '';
  const emojis = ['❤️','🩷','💜','💖','💝','✨','♡'];
  for (let i = 0; i < count; i++) {
    const h = document.createElement('span');
    h.className = 'float-heart';
    h.textContent = emojis[randInt(0, emojis.length - 1)];
    const size  = rand(13, 26);
    const dur   = rand(7, 15);
    const delay = rand(0, 10);
    const left  = rand(2, 96);
    const drift = rand(-50, 50);
    h.style.cssText = `left:${left}%;bottom:-40px;font-size:${size}px;--dur:${dur}s;--delay:${delay}s;--drift:${drift}px;`;
    el.appendChild(h);
  }
}

/* ════════════════════════════════════════════════════════
   TYPEWRITER
════════════════════════════════════════════════════════ */
function typewriter(el, text, speed = 50) {
  return new Promise(resolve => {
    let i = 0;
    el.innerHTML = '';
    const cursor = document.createElement('span');
    cursor.className = 'typewriter-cursor';
    el.appendChild(cursor);
    const iv = setInterval(() => {
      if (i < text.length) {
        cursor.insertAdjacentText('beforebegin', text[i++]);
      } else {
        clearInterval(iv);
        setTimeout(() => cursor.style.display = 'none', 2800);
        resolve();
      }
    }, speed);
  });
}

/* ════════════════════════════════════════════════════════
   RIPPLE EFFECT
════════════════════════════════════════════════════════ */
function initRipple() {
  qsa('.btn-primary').forEach(btn => {
    btn.addEventListener('pointerdown', e => {
      const r = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.style.cssText = `position:absolute;left:${e.clientX-r.left}px;top:${e.clientY-r.top}px;width:0;height:0;background:rgba(255,255,255,0.25);border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:99;`;
      btn.appendChild(ripple);
      gsap.to(ripple, { width: 260, height: 260, opacity: 0, duration: 0.65, ease: 'power2.out', onComplete: () => ripple.remove() });
    });
  });
}

/* ════════════════════════════════════════════════════════
   NAV DOTS
════════════════════════════════════════════════════════ */
function initNavDots() {
  qsa('.nav-dot[data-page]').forEach(dot => {
    dot.addEventListener('click', () => {
      if (!dot.classList.contains('active')) navigateTo(dot.dataset.page);
    });
  });
}

/* ════════════════════════════════════════════════════════
   PARALLAX ORBS
════════════════════════════════════════════════════════ */
function initParallax(sel) {
  const orbs = qsa(sel);
  if (!orbs.length) return;
  if (window.matchMedia('(hover:hover)').matches) {
    document.addEventListener('mousemove', e => {
      const cx = innerWidth / 2, cy = innerHeight / 2;
      orbs.forEach((o, i) => gsap.to(o, {
        x: ((e.clientX - cx) / cx) * (i + 1) * 9,
        y: ((e.clientY - cy) / cy) * (i + 1) * 9,
        duration: 1.4, ease: 'power1.out', overwrite: 'auto'
      }));
    }, { passive: true });
  }
  if ('DeviceOrientationEvent' in window) {
    window.addEventListener('deviceorientation', e => {
      orbs.forEach((o, i) => gsap.to(o, {
        x: ((e.gamma || 0) / 45) * (i + 1) * 7,
        y: ((e.beta  || 0) / 90) * (i + 1) * 7,
        duration: 1.5, ease: 'power1.out', overwrite: 'auto'
      }));
    }, { passive: true });
  }
}

/* ════════════════════════════════════════════════════════
   PAGE 1 — LOADING
════════════════════════════════════════════════════════ */
function initLoadingPage() {
  initStarCanvas('loading-stars', 110);
  spawnHearts('loading-hearts', 16);

  const bar     = qs('#loading-bar');
  const pct     = qs('#loading-percent');
  const textEl  = qs('.loading-text');
  const msgs    = ['Loading your memories...', 'Collecting special moments...', 'Wrapping with love...', 'Almost ready ❤️'];

  gsap.to({ p: 0 }, {
    p: 100, duration: 3.2, ease: 'power1.inOut',
    onUpdate: function () {
      const v = Math.round(this.targets()[0].p);
      if (bar)    bar.style.width = v + '%';
      if (pct)    pct.textContent = v + '%';
      if (textEl) textEl.textContent = v >= 80 ? msgs[3] : v >= 55 ? msgs[2] : v >= 30 ? msgs[1] : msgs[0];
    },
    onComplete: () => navigateTo('welcome.html')
  });
}

/* ════════════════════════════════════════════════════════
   PAGE 2 — WELCOME
════════════════════════════════════════════════════════ */
function initWelcomePage() {
  initStarCanvas('welcome-canvas', 150);
  spawnHearts('welcome-hearts', 22);
  initParallax('.hero-orb');
  initRipple();
  initNavDots();

  const tl = gsap.timeline({ delay: 0.15 });
  tl.from('.hero-badge',      { y: -22, opacity: 0, duration: 0.7, ease: 'power2.out' })
    .from('.hero-title',      { y: 45,  opacity: 0, duration: 0.9, ease: 'power3.out' }, '-=0.35')
    .from('.hero-divider',    { opacity: 0, duration: 0.6, ease: 'power2.out' }, '-=0.3')
    .from('.btn-primary',     { y: 20,  opacity: 0, duration: 0.6, ease: 'back.out(1.5)' }, '-=0.2')
    .from('.hero-scroll-hint',{ opacity: 0, duration: 0.6 }, '+=0.8');

  const tw = qs('#hero-typewriter');
  if (tw) setTimeout(() => typewriter(tw, 'I made something special just for you...', 50), 1300);
}

/* ════════════════════════════════════════════════════════
   PAGE 3 — JOURNEY  (pure GSAP — NO AOS)
════════════════════════════════════════════════════════ */
function initJourneyPage() {
  initNavDots();
  initRipple();

  // Header animates in on page load
  gsap.from('#journey-header', {
    y: 30, opacity: 0, duration: 0.85, ease: 'power2.out', delay: 0.2
  });

  // All 5 cards: stagger-animate using ScrollTrigger as page scrolls
  // start: 'top 92%' — fires very early so cards appear as soon as partially visible
  const ST = typeof ScrollTrigger !== 'undefined';

  qsa('.journey-card').forEach((card, i) => {
    const fromLeft = card.classList.contains('card-reverse');

    // Set initial invisible state BEFORE GSAP runs
    gsap.set(card, { opacity: 0, x: fromLeft ? -40 : 40, y: 20 });

    if (ST) {
      gsap.to(card, {
        opacity: 1, x: 0, y: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 93%',           // fires very early
          toggleActions: 'play none none none',
          once: true,
        }
      });

      // Image subtle zoom-in
      const img = card.querySelector('.journey-img');
      if (img) {
        gsap.from(img, {
          scale: 1.06, duration: 1.0, ease: 'power2.out',
          scrollTrigger: { trigger: card, start: 'top 93%', once: true }
        });
      }
    } else {
      // No ScrollTrigger — show immediately with stagger
      gsap.to(card, { opacity: 1, x: 0, y: 0, duration: 0.6, ease: 'power2.out', delay: 0.1 + i * 0.12 });
    }
  });

  // Bottom nav appears after cards
  gsap.from('.page-bottom-nav', {
    opacity: 0, y: 20, duration: 0.6, delay: 0.8, ease: 'power2.out'
  });
}

/* ════════════════════════════════════════════════════════
   PAGE 4 — SPECIAL
════════════════════════════════════════════════════════ */
function initSpecialPage() {
  initNavDots();
  initRipple();
  spawnHearts('sp-hearts', 16);

  // Header
  gsap.from('.sp-header', { y: 35, opacity: 0, duration: 0.85, ease: 'power2.out', delay: 0.2 });

  // Cards stagger with spring bounce — trigger on page load (not scroll)
  const cards = qsa('.sp-card');
  if (cards.length) {
    gsap.from(cards, {
      y: 55, opacity: 0, scale: 0.93,
      duration: 0.7,
      ease: 'back.out(1.6)',
      stagger: { each: 0.11, from: 'start' },
      delay: 0.4,
      clearProps: 'transform'
    });
  }

  // Bottom nav
  gsap.from('.page-bottom-nav', { opacity: 0, y: 20, duration: 0.6, delay: 1.2, ease: 'power2.out' });
}

/* ════════════════════════════════════════════════════════
   PAGE 5 — FINAL
════════════════════════════════════════════════════════ */
function initFinalPage() {
  initStarCanvas('final-canvas', 130);
  spawnHearts('final-hearts', 24);
  initNavDots();
  initRipple();

  const tl = gsap.timeline({ delay: 0.25 });
  tl.from('.final-badge',      { y: -20,  opacity: 0, duration: 0.7,  ease: 'power2.out' })
    .from('.final-heart-wrap', { scale: 0, opacity: 0, duration: 0.85, ease: 'back.out(2.2)' }, '-=0.3')
    .from('.final-title',      { y: 30,   opacity: 0, duration: 0.8,  ease: 'power2.out' }, '-=0.4')
    .from('.final-letter',     { y: 30,   opacity: 0, duration: 0.75, ease: 'power2.out' }, '-=0.35')
    .from('.page-bottom-nav',  { y: 20,   opacity: 0, duration: 0.6,  ease: 'power2.out' }, '-=0.2');

  // Letter lines stagger
  const lines = qsa('.final-letter p, .letter-divider');
  if (lines.length) {
    gsap.from(lines, { y: 16, opacity: 0, duration: 0.5, stagger: 0.11, delay: 0.95, ease: 'power2.out' });
  }
}

/* ════════════════════════════════════════════════════════
   BOOTSTRAP
════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Register GSAP plugins
  if (typeof gsap !== 'undefined') {
    if (typeof ScrollTrigger  !== 'undefined') gsap.registerPlugin(ScrollTrigger);
    if (typeof ScrollToPlugin !== 'undefined') gsap.registerPlugin(ScrollToPlugin);
  }

  initPageFade();

  switch (PAGE) {
    case 'loading': initLoadingPage(); break;
    case 'welcome': initWelcomePage(); break;
    case 'journey': initJourneyPage(); break;
    case 'special': initSpecialPage(); break;
    case 'final':   initFinalPage();   break;
  }
});
