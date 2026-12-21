(() => {
  const root = document.getElementById('gal');
  const box = document.getElementById('lb');
  if (!root || !box || !window.GALLERY) return;
  const img = box.querySelector('img');
  const title = box.querySelector('#lbTitle');
  const info = box.querySelector('#lbInfo');
  const prompt = box.querySelector('#lbPrompt');
  const series = window.GALLERY;
  let cur = null, idx = 0, opener = null, token = 0;
  const count = document.getElementById('galCount');
  if (count) count.textContent = `${series.reduce((n, s) => n + s.items.length, 0)} görsel · ${series.length} seri`;

  const el = (tag, attrs = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'text' ? (n.textContent = v) : n.setAttribute(k, v);
    for (const c of kids) n.append(c);
    return n;
  };

  for (const s of series) {
    const strip = el('div', { class: 'strip', role: 'list', 'aria-label': s.t });
    s.items.forEach((it, i) => {
      const b = el('button', { type: 'button', class: 'th', role: 'listitem', 'aria-label': `${it.t}, büyüt` }, [
        el('img', { src: it.s + '-k.webp', width: it.kw, height: it.kh, alt: '', loading: 'lazy', decoding: 'async' })
      ]);
      b.addEventListener('click', () => open(s, i, b));
      strip.append(b);
    });
    const prev = el('button', { type: 'button', class: 'sc', 'aria-label': `${s.t}: geri kaydır`, text: '‹' });
    const next = el('button', { type: 'button', class: 'sc', 'aria-label': `${s.t}: ileri kaydır`, text: '›' });
    const step = d => strip.scrollBy({ left: d * strip.clientWidth * 0.8, behavior: 'smooth' });
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    const sync = () => {
      prev.disabled = strip.scrollLeft < 4;
      next.disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 4;
    };
    strip.addEventListener('scroll', sync, { passive: true });
    let idle;
    strip.addEventListener('wheel', e => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const px = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? strip.clientWidth : 1);
      const max = strip.scrollWidth - strip.clientWidth;
      if ((px < 0 && strip.scrollLeft <= 0) || (px > 0 && strip.scrollLeft >= max - 1)) return;
      e.preventDefault();
      strip.classList.add('wheel');
      strip.scrollLeft += px;
      clearTimeout(idle);
      idle = setTimeout(() => strip.classList.remove('wheel'), 250);
    }, { passive: false });
    new ResizeObserver(sync).observe(strip);
    root.append(el('div', { class: 'row' }, [
      el('div', { class: 'rh' }, [
        el('div', {}, [el('h3', { text: s.t }), el('p', { text: `${s.items.length} görsel · ${s.d}` })]),
        el('div', { class: 'scs' }, [prev, next])
      ]),
      strip
    ]));
  }

  const show = () => {
    const it = cur.items[idx];
    const my = ++token;
    img.src = it.s + '-k.webp';
    img.width = it.bw; img.height = it.bh;
    img.alt = it.t;
    const full = new Image();
    full.onload = () => { if (my === token) img.src = full.src; };
    full.src = it.s + '-b.webp';
    title.textContent = it.t;
    const bits = [`${idx + 1} / ${cur.items.length}`, cur.t];
    if (it.w) bits.push(`${it.w}×${it.h}`);
    if (it.sec) bits.push(`${Math.round(it.sec)} sn`);
    info.textContent = bits.join(' · ');
    prompt.textContent = it.p;
    prompt.parentElement.hidden = !it.p;
    for (const d of [-1, 1]) {
      const n = cur.items[(idx + d + cur.items.length) % cur.items.length];
      new Image().src = n.s + '-b.webp';
    }
  };
  const go = d => { idx = (idx + d + cur.items.length) % cur.items.length; show(); };
  const open = (s, i, b) => { cur = s; idx = i; opener = b; show(); box.showModal(); };

  box.querySelector('.lbPrev').addEventListener('click', () => go(-1));
  box.querySelector('.lbNext').addEventListener('click', () => go(1));
  box.querySelector('.lbClose').addEventListener('click', () => box.close());
  box.addEventListener('close', () => {
    img.removeAttribute('src');
    if (opener) opener.focus();
  });
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  });
  let wheelAt = 0;
  box.addEventListener('wheel', e => {
    if (e.target.closest('details')) return;
    e.preventDefault();
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(d) < 4 || performance.now() - wheelAt < 320) return;
    wheelAt = performance.now();
    go(d > 0 ? 1 : -1);
  }, { passive: false });
  let x0 = null, y0 = null;
  img.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  img.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    x0 = null;
  });
})();
