(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Nav: scroll state, progress, back-to-top ---------- */
  const nav = $('#nav'), bar = $('#progress'), toTop = $('#toTop');
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 10);
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    toTop.classList.toggle('show', y > 700);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Mobile menu ---------- */
  const burger = $('#burger'), links = $('#navLinks');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    links.classList.toggle('open', open);
    nav.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', links).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); closeModal(); } });
  addEventListener('resize', () => { if (innerWidth > 960) setMenu(false); });

  /* ---------- Active link on scroll ---------- */
  const secs = ['top', 'features', 'resources', 'help', 'pricing'].map(id => $('#' + id)).filter(Boolean);
  const linkFor = id => $(`.nav__links a[href="#${id}"]`);
  const spy = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        $$('.nav__links a').forEach(a => a.classList.remove('is-active'));
        const l = linkFor(e.target.id); l && l.classList.add('is-active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => spy.observe(s));
  addEventListener('scroll', () => {
    if (scrollY < 200) {
      $$('.nav__links a').forEach(a => a.classList.remove('is-active'));
      linkFor('top').classList.add('is-active');
    }
  }, { passive: true });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Card spotlight (follows cursor) ---------- */
  $$('.spot').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px');
      el.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });

  /* ---------- 3D tilt on hero mockup ---------- */
  const mock = $('#heroMock');
  if (mock && fine && !reduce) {
    const wrap = mock.parentElement;
    wrap.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      mock.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    wrap.addEventListener('pointerleave', () => (mock.style.transform = ''));
  }

  /* ---------- Hero parallax ---------- */
  const aurora = $('.hero__aurora');
  if (!reduce) addEventListener('scroll', () => {
    if (scrollY < 1000) aurora.style.transform = `translate3d(0,${scrollY * .25}px,0)`;
  }, { passive: true });

  /* ---------- Particle network ---------- */
  const cv = $('#particles');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d');
    let W, H, dpr, pts = [], visible = true, mouse = { x: -999, y: -999 };
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const r = cv.parentElement.getBoundingClientRect();
      W = r.width; H = Math.min(r.height, 900);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, W / 18));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() * 1.6 + .5
      }));
    };
    resize(); addEventListener('resize', resize);
    cv.parentElement.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    cv.parentElement.addEventListener('pointerleave', () => (mouse.x = mouse.y = -999));
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(cv.parentElement);
    const D = 120;
    (function loop() {
      requestAnimationFrame(loop);
      if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 130) { p.x += dx / d * .8; p.y += dy / d * .8; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = 'rgba(190,170,255,.8)'; ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < D) {
          ctx.strokeStyle = `rgba(139,107,255,${(1 - d / D) * .35})`;
          ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    })();
  }

  /* ---------- AI card: typing + generate ---------- */
  const typed = $('#typed'), gen = $('#genBtn');
  const prompts = [
    'A landing page for a yoga studio…',
    'Pricing section with 3 plans…',
    'Hero with a bold headline…',
    'What do you want create?'
  ];
  if (typed) {
    let pi = 0, ci = 0, del = false, running = false;
    const tick = () => {
      if (!running) return setTimeout(tick, 400);
      const full = prompts[pi];
      typed.textContent = full.slice(0, ci);
      if (!del && ci < full.length) { ci++; return setTimeout(tick, 55); }
      if (!del) { del = true; return setTimeout(tick, 1600); }
      if (ci > 0) { ci -= 2; ci = Math.max(ci, 0); return setTimeout(tick, 22); }
      del = false; pi = (pi + 1) % prompts.length; setTimeout(tick, 300);
    };
    new IntersectionObserver(([e]) => (running = e.isIntersecting && !reduce)).observe(typed);
    if (reduce) typed.textContent = prompts[0]; else tick();

    const opts = $$('.ai__opt');
    opts.forEach(o => o.addEventListener('click', () => { opts.forEach(x => x.classList.remove('pick')); o.classList.add('pick'); }));
    gen.addEventListener('click', () => {
      const label = $('span', gen);
      gen.classList.add('busy'); label.textContent = 'Generating…';
      setTimeout(() => {
        gen.classList.remove('busy'); label.textContent = 'Done ✓';
        const o = opts[Math.floor(Math.random() * opts.length)];
        opts.forEach(x => x.classList.remove('pick')); o.classList.add('pick');
        setTimeout(() => (label.textContent = 'Generate'), 1400);
      }, 1200);
    });
  }

  /* ---------- Pricing toggle + animated numbers ---------- */
  const toggle = $('.toggle'), thumb = $('.toggle__thumb'), btns = $$('.toggle button');
  const nums = $$('.price__n');
  const placeThumb = b => {
    thumb.style.setProperty('--w', b.offsetWidth + 'px');
    thumb.style.setProperty('--x', b.offsetLeft - 4 + 'px');
  };
  const animateNum = (el, to) => {
    const from = parseFloat(el.textContent.replace('$', '')) || 0;
    if (reduce) { el.textContent = '$' + to; return; }
    const t0 = performance.now(), dur = 600;
    (function step(t) {
      const k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = '$' + Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  };
  const setPeriod = (p, animate = true) => {
    btns.forEach(b => b.classList.toggle('is-on', b.dataset.period === p));
    placeThumb($('.toggle button.is-on'));
    nums.forEach(n => {
      const base = +n.dataset.base, val = p === 'yearly' ? Math.round(base * .8) : base;
      animate ? animateNum(n, val) : (n.textContent = '$' + val);
    });
    $$('.price small').forEach(s => (s.textContent = p === 'yearly' ? '/per month, billed yearly' : '/per month'));
  };
  btns.forEach(b => b.addEventListener('click', () => setPeriod(b.dataset.period)));
  addEventListener('load', () => placeThumb($('.toggle button.is-on')));
  addEventListener('resize', () => placeThumb($('.toggle button.is-on')));
  document.fonts && document.fonts.ready.then(() => placeThumb($('.toggle button.is-on')));

  /* ---------- Video modal ---------- */
  const modal = $('#modal'), bar2 = $('#demoBar');
  let demoRaf;
  function openModal() {
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const t0 = performance.now();
    (function f(t) { bar2.style.width = (((t - t0) / 6000) % 1) * 100 + '%'; demoRaf = requestAnimationFrame(f); })(t0);
  }
  function closeModal() {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; cancelAnimationFrame(demoRaf);
  }
  $('#watchBtn').addEventListener('click', openModal);
  $('#playBtn').addEventListener('click', openModal);
  $$('[data-close]', modal).forEach(el => el.addEventListener('click', closeModal));

  /* ---------- Newsletter ---------- */
  const form = $('#newsForm'), email = $('#newsEmail'), msg = $('#newsMsg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
    form.classList.toggle('err', !ok);
    msg.textContent = ok ? 'Thanks for subscribing! Check your inbox 🎉' : 'Please enter a valid email address.';
    msg.classList.add('show');
    if (ok) { email.value = ''; }
    clearTimeout(form._t); form._t = setTimeout(() => msg.classList.remove('show'), 4000);
  });

  /* ---------- Placeholder links don't jump to top ---------- */
  $$('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
})();
