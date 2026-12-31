(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const clamp = (n) => Math.max(0, Math.min(1, n));

  const split = (el, letters) => {
    el.setAttribute('aria-label', el.innerText.replace(/\s+/g, ' '));
    let i = 0;
    const make = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
    const walk = (node) => [...node.childNodes].forEach((child) => {
      if (child.nodeType === 1) return walk(child);
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) return frag.append(part);
        const box = make(letters ? 'span' : 'w-m', '');
        box.setAttribute('aria-hidden', 'true');
        if (letters) box.className = 'ch-w';
        (letters ? [...part] : [part]).forEach((t) => { const c = make(letters ? 'ch-c' : 'w-i', t); c.style.setProperty('--i', i++); box.append(c); });
        frag.append(box);
      });
      child.replaceWith(frag);
    });
    walk(el);
  };
  split($('.hero-title'), true);
  $$('main h2, .big-statement').forEach((el) => split(el));
  const heads = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)), { threshold: .3 });
  $$('main h2').forEach((el) => heads.observe(el));
  // Hero letters flip in as the preloader lifts
  setTimeout(() => document.body.classList.add('go'), 1500);

  // Giant belt built from the skill tags already on the page
  const tags = $$('.skill-card .tags span').map((t) => `<span>${t.innerHTML}</span>`).join('');
  $('#expertise').insertAdjacentHTML('beforebegin', `<div class="belt" aria-hidden="true"><div>${tags}${tags}</div></div>`);
  const belt = $('.belt div');

  // Experience scrolls sideways like a conveyor on large screens
  const line = $('.timeline'), pin = document.createElement('div'), rail = document.createElement('div');
  const wide = matchMedia('(min-width: 901px) and (min-height: 620px)');
  let travel = 0;
  const layout = () => {
    if (wide.matches) {
      if (!pin.isConnected) { line.before(pin); pin.className = 'pin'; rail.className = 'rail'; pin.append(rail); rail.append(line); }
      travel = Math.max(0, line.scrollWidth - rail.clientWidth);
      pin.style.height = `${travel + innerHeight}px`;
    } else if (pin.isConnected) { pin.before(line); pin.remove(); line.style.transform = ''; travel = 0; }
  };
  layout(); addEventListener('resize', layout); document.fonts?.ready.then(layout);

  const words = $$('.big-statement w-i'), statement = $('.big-statement'), cards = $$('.project'), contact = $('.contact');
  let x = 0, last = scrollY, speed = 0;
  const frame = () => {
    const h = innerHeight;
    speed += (scrollY - last - speed) * .1; last = scrollY;
    const half = belt.scrollWidth / 2;
    x = (x - 1 - Math.abs(speed) * .6) % half;
    belt.style.transform = `translateX(${x}px) skewX(${Math.max(-12, Math.min(12, -speed * .4))}deg)`;

    const lit = clamp((h * .9 - statement.getBoundingClientRect().top) / (h * .6)) * words.length;
    words.forEach((w, i) => w.classList.toggle('in', i < lit));
    if (travel) line.style.transform = `translateX(${-clamp(-pin.getBoundingClientRect().top / travel) * travel}px)`;

    // Earlier project panels sink back as the next one covers them
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      const p = next && innerWidth > 800 ? clamp(1 - (next.getBoundingClientRect().top - 120) / (h * .8)) : 0;
      card.style.scale = 1 - p * .08;
      card.style.filter = p ? `brightness(${1 - p * .55})` : '';
    });
    contact.style.clipPath = `circle(${clamp((h - contact.getBoundingClientRect().top) / (h * .75)) * 150}% at 50% 0)`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const dot = document.createElement('div');
  dot.className = 'dot'; document.body.append(dot);
  addEventListener('pointermove', (e) => {
    dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    dot.classList.toggle('big', !!e.target.closest('a, button'));
  });
})();
