const P = window.PROJECTS, G = window.GROUPS, $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const url = p => `project.html?p=${p.slug}`;

// Top bar and full-screen menu (shared by every page)
const onHome = !!$('#home'), home = onHome ? '' : 'index.html';
const link = (text, href) => el('a', { textContent: text, href });
const burger = el('button', { className: 'burger', type: 'button' }, el('span'), el('span'));
const SECTIONS = ['Research', 'Selected Work', 'Speaking', 'Life', 'Bio'], at = s => `${home}#${s.toLowerCase().split(' ').pop()}`;
const bar = el('header', { className: 'bar' }, el('nav', { className: 'bar-links', ariaLabel: 'Main' }, ...SECTIONS.map(s => link(s, at(s)))), burger);
const big = ['Home', ...SECTIONS].map(s => link(s, at(s)));
const small = [link('[ Contact ]', home + '#contact'), link('[ Email ]', 'mailto:yuchen.vickie@gmail.com')];
[...big, ...small].forEach((a, i) => a.style.setProperty('--i', i));
const menu = el('div', { className: 'menu', id: 'menu' }, el('nav', { ariaLabel: 'Menu' }, ...big), el('div', { className: 'menu-foot' }, ...small));
burger.setAttribute('aria-controls', 'menu');
function toggle(open) {
  menu.classList.toggle('open', open); document.body.classList.toggle('locked', open);
  burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
document.body.prepend(bar, menu); toggle(false);
burger.onclick = () => toggle(!menu.classList.contains('open'));
menu.addEventListener('click', e => e.target.closest('a') && toggle(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); burger.focus(); } });
const query = new URLSearchParams(location.search), project = $('#project') && (P.find(p => p.slug === query.get('p')) || P[0]);
const current = project ? project.category.toLowerCase() : $('#group') ? 'work' : null;
function onScroll() {
  bar.classList.toggle('scrolled', scrollY > 40);
  let now = current || 'home';
  if (onHome) for (const s of document.querySelectorAll('section[id]')) if (s.getBoundingClientRect().top <= 150) now = s.id;
  big.forEach(a => a.classList.toggle('active', a.hash === '#' + now));
}
addEventListener('scroll', onScroll, { passive: true });

const info = (p, key) => (p.meta.find(m => m[0] === key) || [])[1] || '';
const pic = src => el('div', { className: 'pic' }, el('img', { src, alt: '', loading: 'lazy' }));
const label = t => el('span', { className: 'label', textContent: t });
const arrow = () => el('i', { textContent: '↗', ariaHidden: 'true' });
const todo = (title, text) => el('div', { className: 'todo' }, el('b', { textContent: title }), text);
const inGroup = g => P.filter(p => p.group === g.slug), groupUrl = g => `work.html?c=${g.slug}`;

// Home page
if (onHome) {
  $('#research .list').append(...P.filter(p => p.category === 'Research').map(p =>
    el('a', { href: url(p) }, el('span', {}, p.title, el('em', { textContent: p.role })), el('small', { textContent: p.dates }), arrow())));
  $('#work .list').append(...G.map(g => {
    const n = inGroup(g).length;
    return el('a', { className: 'fade', href: groupUrl(g) }, g.cover ? pic(g.cover) : todo('Coming soon', 'Projects from practice'),
      el('div', { className: 'tile-cap' }, el('span', { textContent: g.title }), el('small', { textContent: n || '' }), arrow())); }));
}

// Size the name so its letters span exactly the width of the paragraph
if (onHome) {
  const h1 = $('.hero h1'), box = h1.parentElement, pen = document.createElement('canvas').getContext('2d');
  const fit = () => {
    const c = getComputedStyle(h1), size = parseFloat(c.fontSize), r = document.createRange(); r.selectNodeContents(h1);
    pen.font = `${c.fontWeight} ${size}px ${c.fontFamily}`;
    const y = pen.measureText('Y'), n = pen.measureText('N');                 // empty space beside the first and last letters
    const left = -y.actualBoundingBoxLeft, right = n.width - n.actualBoundingBoxRight + (parseFloat(c.letterSpacing) || 0);
    const scale = box.clientWidth / (r.getBoundingClientRect().width - left - right);
    h1.style.fontSize = size * scale + 'px'; h1.style.marginLeft = -left * scale + 'px';
  };
  fit(); fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit);
}

// Opening video: fades back to its first frame before looping; can be paused
if (onHome) {
  const v = $('video'), b = $('.motion');
  const show = () => { const on = !v.paused; b.ariaLabel = on ? 'Pause background video' : 'Play background video';
    b.innerHTML = `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="${on ? 'M2 1h3.500v12H2zM8.500 1H12v12H8.500z' : 'M3 1l10 6-10 6z'}"/></svg>`; };
  v.addEventListener('timeupdate', () => {
    const ending = v.duration - v.currentTime < 1.2;
    if (!ending && v.style.opacity === '0') { v.style.transition = 'none'; v.style.opacity = 1; v.offsetWidth; v.style.transition = ''; }
    else if (ending) v.style.opacity = 0;
  });
  v.addEventListener('play', show); v.addEventListener('pause', show); show();
  b.onclick = () => v.paused ? v.play() : v.pause();
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) v.play().catch(() => {});
}

// Life: each photo rises from below, lands on the last one, and the older ones tilt and darken
if (onHome) {
  const life = $('#life'), shots = [...life.querySelectorAll('.shot')], lines = [...life.querySelectorAll('li')], clamp = x => Math.max(0, Math.min(1, x));
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  life.style.setProperty('--n', shots.length - 1 + .5);
  const move = () => {
    if (still.matches) return;
    const vh = innerHeight, y = -life.getBoundingClientRect().top, step = vh * .65;
    if (y < -vh || y > life.offsetHeight) return;
    // the first photo arrives with the section; each later one takes one scroll step
    const t = shots.map((_, i) => i ? clamp((y - (i - .85) * step) / (step * .85)) : clamp((y + vh * .6) / (vh * .6)));
    shots.forEach((s, i) => {
      const over = t.slice(i + 1).reduce((a, b) => a + b, 0), side = i % 2 ? 1 : -1;   // how many photos now cover this one
      s.style.transform = `translate(${side * Math.min(over, 2) * 8}px, ${(1 - t[i]) * 100}vh) rotate(${side * Math.min(over, 2) * 3.5}deg)`;
      s.style.filter = `brightness(${1 - Math.min(over, 2) * .3})`;
    });
    const top = Math.max(0, t.findLastIndex(x => x > .7));
    lines.forEach((l, i) => l.classList.toggle('on', i === top));
  };
  addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); move();
}

// Category page: every project in one group
if ($('#group')) {
  const g = G.find(x => x.slug === query.get('c')) || G[0], list = inGroup(g);
  document.title = `${g.title} — Yu Chen`;
  const rows = list.map(p => el('a', { className: 'row fade', href: url(p) }, pic(p.thumb),
    el('div', {}, el('h3', { textContent: p.title }), el('p', { className: 'sub', textContent: info(p, 'Location') }), label(info(p, 'Program'))),
    el('div', {}, el('p', { textContent: p.tagline || p.text[0] }),
      el('div', { className: 'tags' }, ...[p.status, ...p.topic.split(' · ')].filter(Boolean).map(t => el('span', { textContent: t }))))));
  const i = G.indexOf(g), others = [...G.slice(i + 1), ...G.slice(0, i)].slice(0, 2);
  $('#group').append(
    el('div', { className: 'project-head' }, el('span', { className: 'label' }, link('Selected Work', 'index.html#work')), el('h1', { textContent: g.title })),
    el('section', { className: 'block' }, el('div', { className: 'inner' },
      ...(rows.length ? rows : [todo('Coming soon', 'Projects from my professional practice will be added here.')]))),
    el('nav', { className: 'pager', ariaLabel: 'More work' }, ...others.map(x => el('a', { href: groupUrl(x) }, el('small', { textContent: '[ Also see ]' }), x.title))));
}

// Project page
if (project) {
  const p = project, set = P.filter(x => x.category === p.category && x.group === p.group), i = set.indexOf(p);
  const parent = G.find(g => g.slug === p.group);
  const [name, rest] = p.title.split(': '), tagline = rest || p.tagline;   // "Title: subtitle" becomes two lines
  document.title = `${p.title} — Yu Chen`;
  const box = el('dialog', { ariaLabel: 'Enlarged image' }); box.onclick = () => box.close();
  const figs = p.images.map(m => {
    const b = el('button', { type: 'button', ariaLabel: `Enlarge: ${m.caption || m.alt}` }, el('img', { src: m.src, alt: m.alt, width: 2592, height: 1728 }));
    b.onclick = () => { box.replaceChildren(el('img', { src: m.src, alt: m.alt }), el('button', { type: 'button', textContent: '[ Close ]' })); box.showModal(); };
    return el('figure', {}, b, el('figcaption', { textContent: m.caption })); });
  const facts = el('dl', { className: 'facts' }, ...[...(p.status ? [['Status', p.status]] : []), ...(p.topic ? [['Topic', p.topic]] : []), ...p.meta].map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
  const prev = set[(i + set.length - 1) % set.length], next = set[(i + 1) % set.length];
  const page = (x, t) => el('a', { href: url(x) }, el('small', { textContent: `[ ${t} ]` }), x.title);
  $('#project').append(
    el('div', { className: 'project-head' }, el('span', { className: 'label' }, parent ? link(parent.title, groupUrl(parent)) : link('Research', 'index.html#research')), el('h1', { className: name.length > 28 ? 'long' : '', textContent: name }), ...(tagline ? [el('p', { className: 'tagline', textContent: tagline })] : [])),
    el('section', { className: 'block' }, el('div', { className: 'inner' },
      el('div', { className: 'project-body' }, facts, el('div', { className: 'text' }, ...p.text.map(t => el('p', { textContent: t })),
        ...(p.links || []).map(([t, h]) => el('a', { className: 'more', href: h, ...(h.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}) }, t + ' ', arrow())))),
      ...(figs.length ? [el('div', { className: 'figs' }, ...figs)] : []))),
    el('nav', { className: 'pager', ariaLabel: 'More projects' }, page(prev, 'Previous'), page(next, 'Next')), box);
}
// Footer (shared by every page)
$('.foot').textContent = '© 2026 Yu Chen. All rights reserved. Unless otherwise credited, no content on this website may be reproduced, distributed, or used for any purpose without prior written permission.';

// Fade items in as they scroll into view
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -60px' });
document.querySelectorAll('.fade').forEach(e => seen.observe(e));
onScroll();
if (onHome && location.hash) document.querySelector(location.hash)?.scrollIntoView();
