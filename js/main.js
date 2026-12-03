import { PRODUCTS, INGREDIENTS, LAB_VIEWS } from './products.js';
import { cart } from './cart.js';
let _p3d = null;
const p3d = () => _p3d || (_p3d = import('./product3d.js').catch(e => { console.warn('3D module unavailable', e); return null; }));
const initHero = async c => { const m = await p3d(); return m ? m.initHero(c) : null; };
const initLab = async c => { const m = await p3d(); return m ? m.initLab(c) : null; };
import { prepare, runEntrance, initScroll, bagFeedback, ritualFill, isReduced } from './animations.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => '$' + n;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 2600); }

/* ---------- products ---------- */
const grid = $('#products');
grid.innerHTML = PRODUCTS.map((p, i) => `
  <article class="pcard" data-id="${p.id}">
    <div class="pcard__media" data-open="${p.id}">
      <img src="${p.img}" alt="${esc(p.name)} — ${esc(p.sub)}" loading="${i < 2 ? 'eager' : 'lazy'}" width="900" height="1125">
      <span class="pcard__tag">${esc(p.tag)}</span>
      <button class="pcard__quick" data-open="${p.id}" tabindex="-1" aria-hidden="true">Quick view</button>
    </div>
    <div class="pcard__info">
      <h3 class="pcard__name">${esc(p.name)}</h3><span class="pcard__price">${money(p.price)}</span>
      <p class="pcard__sub">${esc(p.sub)}</p>
      <p class="pcard__desc">${esc(p.desc)}</p>
    </div>
    <div class="pcard__actions">
      <button class="btn btn--solid pcard__btn" data-add="${p.id}">Add to Bag</button>
      <button class="pcard__details" data-open="${p.id}">Product details</button>
    </div>
  </article>`).join('');

/* ---------- bag ---------- */
const bagBtn = $('#bagBtn'), drawer = $('#drawer'), scrim = $('#scrim');
let lastFocus = null;
function renderBag(items) {
  const n = cart.count();
  $('#bagCount').textContent = n; bagBtn.setAttribute('aria-label', `Open shopping bag, ${n} item${n === 1 ? '' : 's'}`);
  drawer.classList.toggle('is-empty', items.length === 0);
  $('#drawerItems').innerHTML = items.map(it => { const p = PRODUCTS.find(x => x.id === it.id); return `
    <li><img src="${p.img}" alt="${esc(p.name)}" width="72" height="90">
      <div><p class="drawer__name">${esc(p.name)}</p>
        <div class="drawer__qty"><button data-dec="${p.id}" aria-label="Decrease quantity of ${esc(p.name)}">−</button><span aria-live="polite">${it.qty}</span><button data-inc="${p.id}" aria-label="Increase quantity of ${esc(p.name)}">+</button></div></div>
      <div><p class="drawer__line">${money(p.price * it.qty)}</p><button class="drawer__rm" data-rm="${p.id}">Remove</button></div></li>`; }).join('');
  $('#drawerTotal').textContent = money(cart.total());
  $('#checkout').disabled = items.length === 0; $('#checkout').style.opacity = items.length ? 1 : .4;
}
cart.subscribe(renderBag);
function openDrawer() {
  lastFocus = document.activeElement; scrim.hidden = false; requestAnimationFrame(() => { scrim.classList.add('is-on'); drawer.classList.add('is-open'); });
  drawer.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; setTimeout(() => $('#drawerClose').focus(), 300);
}
function closeDrawer() {
  scrim.classList.remove('is-on'); drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
  setTimeout(() => { scrim.hidden = true; }, 500); lastFocus && lastFocus.focus && lastFocus.focus();
}
bagBtn.addEventListener('click', openDrawer); $('#drawerClose').addEventListener('click', closeDrawer); scrim.addEventListener('click', closeDrawer);
$('#drawerShop').addEventListener('click', closeDrawer);
drawer.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.inc) cart.change(b.dataset.inc, 1); if (b.dataset.dec) cart.change(b.dataset.dec, -1); if (b.dataset.rm) cart.remove(b.dataset.rm);
});
$('#checkout').addEventListener('click', () => { $('#checkoutMsg').textContent = 'This is a demonstration website. No payment is taken and no order is placed.'; toast('Demonstration only: checkout is not connected.'); });
function addToBag(id, btn) {
  const p = PRODUCTS.find(x => x.id === id); cart.add(id); bagFeedback(bagBtn); toast(`${p.name} added to your bag`);
  const card = btn && btn.closest('.pcard'); if (card) { card.classList.add('added'); const b = $('.pcard__btn', card); b.textContent = 'Added ✓'; setTimeout(() => { card.classList.remove('added'); b.textContent = 'Add to Bag'; }, 1600); }
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) addToBag(a.dataset.add, a);
});

/* ---------- product modal ---------- */
const modal = $('#modal'); let modalId = null;
function openProduct(id) {
  const p = PRODUCTS.find(x => x.id === id); if (!p) return; modalId = id;
  $('#mImg').src = p.img; $('#mImg').alt = `${p.name} — ${p.sub}`; $('#mSub').textContent = p.sub; $('#mTitle').textContent = p.name; $('#mDesc').textContent = p.desc;
  $('#mDl').innerHTML = Object.entries(p.details).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#mPrice').textContent = money(p.price); modal.showModal();
}
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openProduct(o.dataset.open); return; }
  const r = e.target.closest('[data-open-product]'); if (r) { e.preventDefault(); openProduct(r.dataset.openProduct); }
});
$('#mClose').addEventListener('click', () => modal.close());
$('#mAdd').addEventListener('click', () => { addToBag(modalId); $('#mAdd').textContent = 'Added ✓'; setTimeout(() => $('#mAdd').textContent = 'Add to Bag', 1400); });
[modal, $('#info')].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

/* ---------- info dialogs ---------- */
const INFO = {
  contact: ['Contact', 'LUMIÈRE is a fictional brand created for this demonstration, so there is no real inbox or phone line behind this page.'],
  social: ['Social', 'This is a concept website. The LUMIÈRE social profiles are not live.'],
  shipping: ['Shipping & Returns', 'Demonstration content: this site has no store, so nothing ships and nothing can be returned.'],
  privacy: ['Privacy', 'This demonstration website has no backend. The newsletter form is not submitted anywhere, and your shopping bag is kept only in your own browser storage.'],
  terms: ['Terms', 'LUMIÈRE is a fictional brand. All products, prices, reviews and claims on this page are for demonstration only and are not an offer for sale.']
};
document.addEventListener('click', e => { const a = e.target.closest('[data-info]'); if (!a) return; e.preventDefault(); const [t, x] = INFO[a.dataset.info]; $('#iTitle').textContent = t; $('#iText').textContent = x; $('#info').showModal(); });
$('#iClose').addEventListener('click', () => $('#info').close());

/* ---------- nav + mobile menu ---------- */
const nav = $('#nav'), burger = $('#burger'), menu = $('#mobileMenu');
const onScroll = () => nav.classList.toggle('is-solid', scrollY > 40 || menu.classList.contains('is-open')); onScroll(); addEventListener('scroll', onScroll, { passive: true });
function setMenu(open) {
  menu.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); menu.setAttribute('aria-hidden', !open);
  document.body.style.overflow = open ? 'hidden' : ''; onScroll();
  if (!isReduced && window.gsap) { if (open) gsap.fromTo('#mobileMenu a, .mobile-menu__note', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, duration: 1, delay: .25, ease: 'power3.out' }); }
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
$$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (menu.classList.contains('is-open')) setMenu(false); if (drawer.classList.contains('is-open')) closeDrawer(); } });
matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

/* ---------- ingredients ---------- */
const ingTabs = $$('[data-ing]'), ingImgs = $$('.ing__images img'); let ingI = 0;
function setIng(i, focus) {
  ingI = i; ingTabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); ingImgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
  const d = INGREDIENTS[i]; $('#ingLabel').textContent = d.label; $('#ingTitle').textContent = d.title; $('#ingText').textContent = d.text; $('#ingTags').textContent = d.tags;
  $('#ingPanel').setAttribute('aria-labelledby', 'tab-' + i); const c = $('.ing__caption'); c.classList.remove('swap'); void c.offsetWidth; c.classList.add('swap'); if (focus) ingTabs[i].focus();
}
ingTabs.forEach((b, i) => { b.addEventListener('click', () => setIng(i)); b.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && setIng(i)); b.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); setIng((i + 1) % 4, true); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); setIng((i + 3) % 4, true); } }); });
setIng(0);

/* ---------- ritual ---------- */
const RITUAL_PRODUCT = ['botanical-reset', 'pure-hydration', 'glow-serum']; let ritI = 0;
const steps = $$('#ritualSteps li'), rImgs = $$('.ritual__visual img');
function setRitual(i) {
  ritI = i; steps.forEach((s, k) => { s.classList.toggle('is-on', k === i); $('button', s).setAttribute('aria-expanded', k === i); }); rImgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
  ritualFill(i); $('#ritualAdd').textContent = 'Add ' + PRODUCTS.find(p => p.id === RITUAL_PRODUCT[i]).name.replace('LUMIÈRE ', '').toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) + ' to Bag';
}
steps.forEach((s, i) => { $('button', s).addEventListener('click', () => setRitual(i)); });
$('#ritualAdd').addEventListener('click', () => addToBag(RITUAL_PRODUCT[ritI]));
setRitual(0);

/* ---------- reviews slider ---------- */
const slides = $$('.slide'), dots = $('#dots'); let si = 0, sTimer;
$$('.stars').forEach(s => s.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.6 6 .7-4.5 4.1 1.2 6L10 14.9 4.7 17.9l1.2-6L1.4 7.8l6-.7z"/></svg>'.repeat(5));
slides.forEach((_, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', `Show review ${i + 1}`); b.addEventListener('click', () => { show(i); restart(); }); dots.appendChild(b); });
function show(i) { si = (i + slides.length) % slides.length; slides.forEach((s, k) => { s.classList.toggle('is-on', k === si); s.setAttribute('aria-hidden', k !== si); }); $$('button', dots).forEach((d, k) => d.classList.toggle('is-on', k === si)); }
function restart() { clearInterval(sTimer); if (!isReduced) sTimer = setInterval(() => show(si + 1), 7000); }
$('#prevSlide').addEventListener('click', () => { show(si - 1); restart(); }); $('#nextSlide').addEventListener('click', () => { show(si + 1); restart(); });
const sl = $('#slider'); let sx = null;
sl.addEventListener('pointerdown', e => { sx = e.clientX; }); sl.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) { show(si + (e.clientX < sx ? 1 : -1)); restart(); } sx = null; });
sl.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { show(si - 1); restart(); } if (e.key === 'ArrowRight') { show(si + 1); restart(); } });
sl.addEventListener('mouseenter', () => clearInterval(sTimer)); sl.addEventListener('mouseleave', restart); show(0); restart();

/* ---------- newsletter ---------- */
$('#newsForm').addEventListener('submit', e => {
  e.preventDefault(); const f = e.currentTarget, v = $('#email').value.trim(), m = $('#newsMsg');
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  f.classList.remove('is-error', 'is-ok'); m.classList.remove('err', 'ok'); void f.offsetWidth;
  if (!v) { f.classList.add('is-error'); m.classList.add('err'); m.textContent = 'Please enter your email address.'; $('#email').setAttribute('aria-invalid', 'true'); $('#email').focus(); return; }
  if (!ok) { f.classList.add('is-error'); m.classList.add('err'); m.textContent = 'That email address does not look right. Please check it and try again.'; $('#email').setAttribute('aria-invalid', 'true'); $('#email').focus(); return; }
  $('#email').removeAttribute('aria-invalid'); f.classList.add('is-ok'); m.classList.add('ok'); m.textContent = 'Thank you. This is a demonstration form, so nothing was sent or stored.'; $('#email').value = '';
});
$('#email').addEventListener('input', () => { $('#newsForm').classList.remove('is-error'); $('#email').removeAttribute('aria-invalid'); });

/* ---------- 3D + motion boot ---------- */
const groups = prepare();
let hero = null;
async function boot() {
  const initP = initHero($('#heroCanvas')).catch(e => { console.warn('Hero 3D unavailable', e); return null; });
  hero = await Promise.race([initP, new Promise(r => setTimeout(() => r('slow'), 9000))]);
  if (!hero || hero === 'slow') {
    const slow = hero === 'slow'; hero = null;
    $('#heroCanvas').style.visibility = 'hidden'; $('.hero__fallback').hidden = false;
    if (slow) initP.then(h => { if (!h) return; hero = h; $('#heroCanvas').style.visibility = ''; $('.hero__fallback').hidden = true; h.setReveal(1); h.state.reveal = 1; ScrollTriggerHook(h); });
  }
  initScroll(groups, hero);
  await runEntrance(hero);
  initLabUI();
}
function ScrollTriggerHook(h) { if (window.ScrollTrigger) ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => h.setScroll(s.progress) }); }
async function initLabUI() {
  let lab = null;
  try { lab = await initLab($('#labCanvas')); } catch (e) { console.warn('Lab 3D unavailable', e); }
  const detail = v => { $('#labDetailTitle').textContent = LAB_VIEWS[v].title; $('#labDetailText').textContent = LAB_VIEWS[v].text; };
  detail('front');
  if (!lab) { $('#labCanvas').hidden = true; $('.lab__fallback').hidden = false; }
  $$('[data-view]').forEach(b => b.addEventListener('click', () => { $$('[data-view]').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); }); detail(b.dataset.view); lab && lab.setView(b.dataset.view); }));
  const spin = $('#labSpin'); const label = () => { spin.textContent = 'Auto-rotate: ' + (lab && lab.spin ? 'on' : 'off'); spin.setAttribute('aria-pressed', !!(lab && lab.spin)); };
  if (isReduced) lab && lab.setSpin(false); label();
  spin.addEventListener('click', () => { if (!lab) return; lab.setSpin(!lab.spin); label(); });
  $('#labReset').addEventListener('click', () => { lab && lab.reset(); $$('[data-view]').forEach(x => { const on = x.dataset.view === 'front'; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); }); detail('front'); });
}
boot();
