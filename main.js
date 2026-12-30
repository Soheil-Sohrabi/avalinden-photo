const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const PHOTOS = [
  ['p13', 'bridal', 'Bride turning in a sunlit arcade'],
  ['p01', 'portrait', 'Woman in a houndstooth jacket against metal slats'],
  ['p08', 'mono', 'Model in a wide-brimmed hat, black and white'],
  ['p15', 'editorial', 'Model in sunglasses below a skybridge'],
  ['p02', 'portrait', 'Portrait with a blonde streak, dark coat'],
  ['p12', 'bridal', 'Bride in a white dress lifting flowers'],
  ['p04', 'editorial', 'Woman with red roses below a cathedral dome'],
  ['p09', 'mono', 'Woman in a floral dress in hard shadow'],
  ['p16', 'editorial', 'Model in a palace doorway'],
  ['p05', 'portrait', 'Woman in a black coat looking up'],
  ['p11', 'mono', 'Model in a hat with smoke, black and white'],
  ['p20', 'bridal', 'Bride on a wrought-iron balcony'],
  ['p03', 'portrait', 'Red-haired woman beneath a bridge'],
  ['p17', 'mono', 'Short-haired woman looking down'],
  ['p10', 'editorial', 'Misty beach with distant walkers'],
  ['p19', 'mono', 'Woman throwing her head back by a lake'],
  ['p14', 'mono', 'Portrait in a knitted jumper'],
  ['p06', 'portrait', 'Woman in a black coat, hair blowing'],
];
const LABEL = { editorial: 'Editorial', bridal: 'Bridal', portrait: 'Portrait', mono: 'Black & white' };

/* gallery */
const grid = $('#grid');
grid.innerHTML = PHOTOS.map(([f, c, alt], i) =>
  `<button class="tile" data-c="${c}" data-i="${i}" aria-label="Open photo: ${alt}"><img src="img/${f}.webp" alt="${alt}" loading="lazy"><span>${LABEL[c]}</span></button>`).join('');
let visible = PHOTOS.map((_, i) => i);
$$('.chips button').forEach(b => b.addEventListener('click', () => {
  $$('.chips button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  const f = b.dataset.f;
  const tiles = $$('.tile');
  tiles.forEach(t => { t.hidden = f !== 'all' && t.dataset.c !== f; });
  visible = tiles.filter(t => !t.hidden).map(t => +t.dataset.i);
  if (window.gsap) gsap.fromTo(tiles.filter(t => !t.hidden), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .5, stagger: .04, ease: 'power2.out' });
  if (window.ScrollTrigger) ScrollTrigger.refresh();
}));

/* lightbox */
const lb = $('#lb'), lbImg = $('#lb img');
let cur = 0, opener = null;
const show = i => { cur = i; const [f, , alt] = PHOTOS[i]; lbImg.src = `img/${f}.webp`; lbImg.alt = alt; };
const step = d => { const k = visible.indexOf(cur); show(visible[(k + d + visible.length) % visible.length]); };
const close = () => { lb.hidden = true; document.body.style.overflow = ''; opener && opener.focus(); };
grid.addEventListener('click', e => {
  const t = e.target.closest('.tile'); if (!t) return;
  opener = t; show(+t.dataset.i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-x').focus();
});
$('.lb-x').onclick = close; $('.lb-p').onclick = () => step(-1); $('.lb-n').onclick = () => step(1);
lb.addEventListener('click', e => { if (e.target === lb) close(); });
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'Tab') { const f = $$('button', lb); const k = f.indexOf(document.activeElement); if (e.shiftKey && k <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); } }
});

/* nav */
const burger = $('.burger'), menu = $('#menu');
burger.onclick = () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); };
$$('#menu a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }));
addEventListener('scroll', () => $('.nav').classList.toggle('scrolled', scrollY > 10), { passive: true });

/* enquiry + availability (demo: fixed booked dates, weddings one per Saturday) */
const f = $('#enq'), date = f.elements.date, pkg = f.elements.pkg, avail = $('#avail');
date.min = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
const booked = d => { const n = new Date(d + 'T12:00'); const day = n.getDate(); return n.getDay() === 6 ? day % 3 !== 1 : day % 7 === 3; };
const check = () => {
  const d = date.value; avail.className = 'avail';
  if (!d) { avail.textContent = ''; return true; }
  if (d < date.min) { avail.textContent = 'Please pick a future date.'; avail.classList.add('no'); return false; }
  const nice = new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (booked(d)) { avail.textContent = `${nice} is booked. Try a day either side.`; avail.classList.add('no'); return false; }
  avail.textContent = `${nice} is free for a ${pkg.value.toLowerCase()} session.`; avail.classList.add('yes'); return true;
};
date.addEventListener('change', check); pkg.addEventListener('change', check);
$$('[data-pkg]').forEach(a => a.addEventListener('click', () => { pkg.value = a.dataset.pkg; check(); }));
f.addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(f));
  const err = !d.name.trim() ? 'Please add your name.' : !/^\S+@\S+\.\S+$/.test(d.email) ? 'Please add a valid email.' : !d.date ? 'Please pick a date.' : !check() ? 'That date is not available.' : '';
  $('#err').textContent = err; if (err) return;
  const all = JSON.parse(localStorage.getItem('avalinden-enquiries') || '[]'); all.push({ ...d, at: Date.now() });
  localStorage.setItem('avalinden-enquiries', JSON.stringify(all));
  f.hidden = true; const ok = $('#ok'); ok.hidden = false;
  ok.textContent = `Thank you, ${d.name.trim().split(' ')[0]}. Your ${d.pkg.toLowerCase()} enquiry for ${new Date(d.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })} is in. I’ll reply within one working day.`;
});

/* motion */
if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.registerPlugin(ScrollTrigger);
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.line > span', { yPercent: 110, duration: 1.1, stagger: .12 })
    .from('.hero .reveal', { opacity: 0, y: 20, duration: .8, stagger: .1 }, '-=.7')
    .from('.hp', { opacity: 0, y: 60, scale: .96, duration: 1.2, stagger: .15 }, '-=1.1');
  gsap.to('.hp1', { yPercent: -10, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hp3', { yPercent: -22, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  ScrollTrigger.batch('.tile', { start: 'top 92%', onEnter: els => gsap.from(els, { opacity: 0, y: 40, duration: .8, stagger: .08, ease: 'power2.out' }), once: true });
  $$('.pk, .steps li, .ab-txt > *, .head').forEach(el => gsap.from(el, { opacity: 0, y: 30, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  gsap.from('.ab1', { yPercent: 8, scrollTrigger: { trigger: '.about', scrub: true } });
  gsap.from('.ab2', { yPercent: -12, scrollTrigger: { trigger: '.about', scrub: true } });
  gsap.fromTo('.quote img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.quote', scrub: true } });
  gsap.from('.quote blockquote', { opacity: 0, y: 40, duration: 1, scrollTrigger: { trigger: '.quote', start: 'top 60%', once: true } });

  $$('.nums dt').forEach(dt => {
    const o = { v: 0 };
    gsap.to(o, { v: +dt.dataset.n, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: dt, start: 'top 90%', once: true }, onUpdate: () => dt.textContent = Math.round(o.v) });
  });

  ScrollTrigger.matchMedia({
    '(min-width: 721px)': () => {
      const track = $('.track');
      gsap.to(track, {
        x: () => -(track.scrollWidth - innerWidth), ease: 'none',
        scrollTrigger: { trigger: '.stories', pin: true, scrub: 1, end: () => '+=' + (track.scrollWidth - innerWidth), invalidateOnRefresh: true },
      });
    },
  });
  addEventListener('load', () => ScrollTrigger.refresh());
} else {
  $$('.nums dt').forEach(dt => dt.textContent = dt.dataset.n);
}
