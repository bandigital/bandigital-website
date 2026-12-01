(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  /* language: remember the visitor's choice (the redirect itself runs in <head>) */
  document.querySelectorAll('.lang-switch a').forEach((a) => {
    a.addEventListener('click', () => store.set('ban-lang', a.dataset.lang));
  });

  /* intro: once per browser session; skipped with a click, a key or the Skip button */
  const intro = $('#intro');
  const word = $('#intro-word');
  word.innerHTML = [...word.textContent].map((ch, i) => {
    const cls = ch === ' ' ? 'sp' : i >= 4 ? 'hl' : '';
    return `<span class="${cls}" style="animation-delay:${1.1 + i * 0.06}s">${ch === ' ' ? '&nbsp;' : ch}</span>`;
  }).join('');
  let introDone = false;
  function finishIntro() {
    if (introDone) return;
    introDone = true;
    try { sessionStorage.setItem('ban-intro', '1'); } catch (e) { /* ignore */ }
    intro.classList.add('leave');
    document.body.classList.remove('intro-on');
    setTimeout(() => document.body.classList.add('ready'), 250);
    setTimeout(() => intro.classList.add('gone'), 1000);
  }
  if (reduceMotion || root.classList.contains('intro-seen')) {
    introDone = true;
    intro.classList.add('gone');
    document.body.classList.remove('intro-on');
    document.body.classList.add('ready');
  } else {
    setTimeout(finishIntro, 2900);
    $('#intro-skip').addEventListener('click', finishIntro);
    intro.addEventListener('click', finishIntro);
    window.addEventListener('keydown', finishIntro, { once: true });
  }

  /* nav: background on scroll + mobile menu */
  const nav = $('#nav');
  const burger = $('#burger');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.querySelectorAll('#links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* reveal on scroll */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 80}ms`;
    io.observe(el);
  });

  /* demos on touch screens: the cover keeps page swipes from being caught by the 3D canvas */
  document.querySelectorAll('.frame-cover').forEach((btn) => {
    btn.addEventListener('click', () => btn.parentElement.classList.add('live'));
  });

  /* contact form: open the email app, then show other ways to reach us in case none is set up */
  const form = $('#form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const d = form.dataset;
    const subject = `${d.subject}: ${f.get('service')}`;
    const body = `${d.lName}: ${f.get('name')}\n${d.lContact}: ${f.get('contact')}\n${d.lService}: ${f.get('service')}\n\n${f.get('message')}`;
    window.location.href = `mailto:bandigital1@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('#form-fallback').hidden = false;
  });
  $('#copy-mail').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText('bandigital1@gmail.com');
      btn.textContent = btn.dataset.done;
    } catch (err) { /* clipboard blocked: the address is still written on the button */ }
  });

  /* footer year */
  $('#year').textContent = new Date().getFullYear();

  /* hero background: floating tilted squares from the logo */
  const canvas = $('#hero-bg');
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, shapes = [];
  const mouse = { x: 0, y: 0 };
  const square = (x, y, size, r) => {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, size, size, r);
    else ctx.rect(x, y, size, size); // Safari < 16 has no roundRect
  };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(46, (w * h) / 26000));
    shapes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h, size: 6 + Math.random() ** 3 * 70,
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.004,
      vy: -(0.08 + Math.random() * 0.25), depth: 0.2 + Math.random() * 0.8,
      filled: Math.random() < 0.55,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const s of shapes) {
      s.y += s.vy * s.depth;
      s.rot += s.vr;
      if (s.y < -s.size * 2) { s.y = h + s.size * 2; s.x = Math.random() * w; }
      ctx.save();
      ctx.translate(s.x + mouse.x * 30 * s.depth, s.y + mouse.y * 30 * s.depth);
      ctx.rotate(s.rot);
      ctx.globalAlpha = 0.12 + s.depth * 0.5;
      square(-s.size / 2, -s.size / 2, s.size, Math.min(s.size * 0.15, 8));
      if (s.filled) { ctx.fillStyle = '#00cfff'; ctx.fill(); }
      else { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.globalAlpha *= 0.6; ctx.stroke(); }
      ctx.restore();
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX / window.innerWidth - 0.5;
    mouse.y = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });
  resize();
  draw();
})();
