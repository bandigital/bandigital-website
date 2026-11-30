(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);

  /* intro: logo draws in, letters rise, then the curtain lifts */
  const intro = document.getElementById('intro');
  const word = document.getElementById('intro-word');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  word.innerHTML = [...word.textContent].map((ch, i) => {
    const cls = ch === ' ' ? 'sp' : i >= 4 ? 'hl' : '';
    return `<span class="${cls}" style="animation-delay:${1.1 + i * 0.06}s">${ch === ' ' ? '&nbsp;' : ch}</span>`;
  }).join('');
  let introDone = false;
  function finishIntro() {
    if (introDone) return;
    introDone = true;
    intro.classList.add('leave');
    document.body.classList.remove('intro-on');
    setTimeout(() => document.body.classList.add('ready'), 250);
    setTimeout(() => intro.classList.add('gone'), 1000);
  }
  if (reduceMotion) { introDone = true; intro.classList.add('gone'); document.body.classList.remove('intro-on'); document.body.classList.add('ready'); }
  else {
    setTimeout(finishIntro, 2900);
    document.getElementById('intro-skip').addEventListener('click', finishIntro);
    intro.addEventListener('click', finishIntro);
    window.addEventListener('keydown', finishIntro, { once: true });
  }

  /* nav: background on scroll + mobile menu */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  $('#burger').addEventListener('click', () => nav.classList.toggle('open'));
  document.querySelectorAll('#links a').forEach((a) => a.addEventListener('click', () => nav.classList.remove('open')));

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

  /* count-up numbers */
  document.querySelectorAll('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    let n = 0;
    const tick = () => { n++; el.textContent = n; if (n < end) setTimeout(tick, 120); };
    setTimeout(tick, reduceMotion ? 0 : 3300);
  });

  /* footer year */
  $('#year').textContent = new Date().getFullYear();

  /* contact form → opens the email app with a prepared message */
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const subject = `New project request: ${f.get('service')}`;
    const body = `Name: ${f.get('name')}\nContact: ${f.get('contact')}\nService: ${f.get('service')}\n\n${f.get('message')}`;
    window.location.href = `mailto:bandigital1@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  /* hero background: floating tilted squares from the logo */
  const canvas = $('#hero-bg');
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, dpr = 1, shapes = [];
  const mouse = { x: 0, y: 0 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(46, (w * h) / 26000));
    shapes = Array.from({ length: count }, () => {
      const size = 6 + Math.random() ** 3 * 70;
      return {
        x: Math.random() * w, y: Math.random() * h, size,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.004,
        vy: -(0.08 + Math.random() * 0.25), depth: 0.2 + Math.random() * 0.8,
        filled: Math.random() < 0.55,
      };
    });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const s of shapes) {
      s.y += s.vy * s.depth;
      s.rot += s.vr;
      if (s.y < -s.size * 2) { s.y = h + s.size * 2; s.x = Math.random() * w; }
      const px = s.x + mouse.x * 30 * s.depth;
      const py = s.y + mouse.y * 30 * s.depth;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(s.rot);
      ctx.globalAlpha = 0.12 + s.depth * 0.5;
      const r = Math.min(s.size * 0.15, 8);
      ctx.beginPath();
      ctx.roundRect(-s.size / 2, -s.size / 2, s.size, s.size, r);
      if (s.filled) { ctx.fillStyle = '#00cfff'; ctx.fill(); }
      else { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.globalAlpha *= 0.6; ctx.stroke(); }
      ctx.restore();
    }
    if (!reduce) requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX / window.innerWidth - 0.5;
    mouse.y = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });
  resize();
  draw();
})();
