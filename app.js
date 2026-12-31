(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) document.documentElement.classList.add('js');

  // Portrait moves beside the About statement
  $('.intro-content').append($('.portrait-frame'));

  // Preloader counter
  const loader = $('.page-loader');
  if (still) loader.remove();
  else {
    const t0 = performance.now();
    const count = (t) => {
      const p = Math.min(1, (t - t0) / 1300);
      loader.textContent = Math.round(p * 100);
      p < 1 ? requestAnimationFrame(count) : loader.classList.add('is-done');
    };
    requestAnimationFrame(count);
  }

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
  }), { threshold: .1 });
  $$('.reveal').forEach((el) => io.observe(el));

  const btn = $('.menu-toggle'), nav = $('.nav');
  const menu = (open) => { nav.classList.toggle('open', open); document.body.classList.toggle('menu-open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => menu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });

  const bar = $('.scroll-progress i');
  addEventListener('scroll', () => { bar.style.width = `${scrollY / (document.documentElement.scrollHeight - innerHeight) * 100}%`; }, { passive: true });

  // 3D stack of stock cartons: a nod to warehouse work, drawn on a 2D canvas
  const c = document.createElement('canvas');
  c.id = 'stock'; c.setAttribute('aria-hidden', 'true');
  $('.hero').prepend(c);
  const g = c.getContext('2d');
  let born = 0, w, h, mx = 0, my = 0, raf = 0, seen = true;
  const size = () => {
    const d = Math.min(devicePixelRatio, 2);
    w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
  };
  const draw = (t = 0) => {
    g.clearRect(0, 0, w, h);
    if (!born && (still || loader.classList.contains('is-done'))) born = t || 1;
    const k = still ? 0 : born ? Math.pow(1 - Math.min(1, (t - born) / 2200), 3) : 1;
    const gap = 1.45 + k * 4 + Math.min(1, scrollY / h) * 2.4;
    const pick = Math.floor(t / 1700) * 7 % 27, out = still ? 0 : Math.sin(Math.PI * (t % 1700) / 1700);
    let n = 0;
    const wide = w > 800, unit = Math.min(w, h) * (wide ? .085 : .1);
    const ox = w * (wide ? .72 : .66), oy = h * (wide ? .42 : .26);
    const a = .7 + t * .00012 + mx * .9, b = .5 + my * .4;
    const project = ([x, y, z]) => {
      const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a);
      const Y = y * Math.cos(b) - Z * Math.sin(b), D = y * Math.sin(b) + Z * Math.cos(b);
      const s = 14 / (14 + D);
      return [ox + X * unit * s, oy + Y * unit * s, D];
    };
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      const lift = Math.sin(t * .0012 + x * 2 + y + z * 3) * .14;
      const pts = [], hot = !still && n++ === pick, go = gap + (hot ? out * 1.3 : 0);
      for (let i = 0; i < 8; i++) pts.push(project([x * go + (i & 1 ? .45 : -.45), y * go + lift + (i & 2 ? .45 : -.45), z * go + (i & 4 ? .45 : -.45)]));
      if (hot) {
        g.fillStyle = `rgba(77,141,255,${out * .28})`;
        for (const f of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]) { g.beginPath(); f.forEach((i) => g.lineTo(pts[i][0], pts[i][1])); g.fill(); }
      }
      g.strokeStyle = hot ? '#4d8dff' : 'rgba(236,235,230,.22)';
      g.lineWidth = hot ? 2 : 1;
      g.beginPath();
      for (let i = 0; i < 8; i++) for (const bit of [1, 2, 4]) if (!(i & bit)) { g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i | bit][0], pts[i | bit][1]); }
      g.stroke();
    }
  };
  const loop = (t) => { draw(t); raf = seen ? requestAnimationFrame(loop) : 0; };
  size();
  addEventListener('resize', () => { size(); if (still) draw(); });
  if (still) return draw();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(loop); }).observe(c);
  $('.hero').addEventListener('pointermove', (e) => { mx = e.clientX / w - .5; my = e.clientY / h - .5; });
})();
