const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isReduced = reduced;

function splitNode(node, spans) {
  [...node.childNodes].forEach(ch => {
    if (ch.nodeType === 3) {
      const frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
        const o = document.createElement('span'); o.className = 'split-w'; const i = document.createElement('span'); i.textContent = w; o.appendChild(i); frag.appendChild(o); spans.push(i);
      });
      ch.replaceWith(frag);
    } else if (ch.nodeType === 1 && ch.tagName !== 'BR') splitNode(ch, spans);
  });
}

export function prepare() {
  // wrap hero lines for the reveal; split other headlines into words (kept readable if motion is off)
  document.querySelectorAll('.hero__title .line').forEach(l => { const i = document.createElement('span'); i.innerHTML = l.innerHTML; l.innerHTML = ''; l.appendChild(i); });
  const groups = [];
  document.querySelectorAll('[data-split]:not([data-split="hero"])').forEach(el => { const spans = []; splitNode(el, spans); groups.push({ el, spans }); });
  return groups;
}

export function bagFeedback(btn) {
  btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  if (!reduced && window.gsap) gsap.fromTo('#bagCount', { scale: 1.6 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.5)' });
}

export function runEntrance(hero) {
  const curtain = document.getElementById('curtain');
  if (reduced || !window.gsap) { curtain.classList.add('is-done'); if (hero) hero.setReveal(1); return Promise.resolve(); }
  return new Promise(res => {
    gsap.set('.hero__title .line > span', { yPercent: 115 });
    gsap.set('[data-hero-in]', { opacity: 0, y: 24 });
    gsap.set('.nav', { yPercent: -100, opacity: 0 });
    const tl = gsap.timeline({ onComplete: () => { curtain.classList.add('is-done'); res(); } });
    tl.to('.curtain__mark', { opacity: 0, letterSpacing: '.8em', duration: .9, ease: 'power2.in' }, .5)
      .to(curtain, { yPercent: -108, duration: 1.4, ease: 'power4.inOut' }, 1.0)
      .to('.hero__title .line > span', { yPercent: 0, duration: 1.5, stagger: .14, ease: 'power4.out' }, 1.7)
      .to('[data-hero-in]', { opacity: .999, y: 0, duration: 1.1, stagger: .12, ease: 'power3.out', clearProps: 'transform' }, 2.0)
      .to('.nav', { yPercent: 0, opacity: 1, duration: 1.1, ease: 'power3.out', clearProps: 'transform' }, 2.1);
    if (hero) tl.add(() => gsap.to(hero.state, { reveal: 1, duration: 3.2, ease: 'power2.out' }), 1.1);
  });
}

export function initScroll(groups, hero) {
  if (reduced || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  groups.forEach(({ el, spans }) => gsap.from(spans, { yPercent: 115, duration: 1.2, stagger: .045, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  gsap.utils.toArray('[data-reveal]').forEach(el => gsap.from(el, { y: 34, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
  gsap.utils.toArray('[data-mask]').forEach(el => {
    const img = el.querySelector('img');
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power4.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    gsap.fromTo(img, { scale: 1.35 }, { scale: 1.08, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    gsap.to(img, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.utils.toArray('[data-parallax]').forEach(el => gsap.fromTo(el, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  // product cards
  gsap.utils.toArray('.pcard').forEach((c, i) => gsap.from(c, { y: 70, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } }));
  gsap.from('.ing__list li', { x: -30, opacity: 0, stagger: .1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.ing', start: 'top 80%', once: true } });
  gsap.from('.lab__stage', { y: 60, opacity: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.lab__stage', start: 'top 85%', once: true } });
  gsap.from('.ritual__visual', { clipPath: 'inset(20% 12% 0% 12% round 400px)', opacity: .2, duration: 1.6, ease: 'power4.out', scrollTrigger: { trigger: '.ritual__visual', start: 'top 85%', once: true } });
  gsap.from('.news__form', { scaleX: .6, opacity: 0, duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: '.news__form', start: 'top 92%', once: true } });
  // liquid wave dividers
  gsap.to('.wave__path', { attr: { d: 'M0 60 C 240 110, 480 10, 720 60 S 1200 110, 1440 60 L1440 120 L0 120 Z' }, duration: 4.5, ease: 'sine.inOut', repeat: -1, yoyo: true });
  // hero scroll: bottle + text drift
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => { if (hero) hero.setScroll(s.progress); } });
  gsap.to('.hero__inner', { yPercent: -14, opacity: .0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '20% top', end: '80% top', scrub: true } });
  // interactive hover tilt on product images
  if (matchMedia('(hover:hover)').matches) document.querySelectorAll('.pcard__media').forEach(m => {
    const img = m.querySelector('img'); const rx = gsap.quickTo(img, 'x', { duration: .8, ease: 'power3' }), ry = gsap.quickTo(img, 'y', { duration: .8, ease: 'power3' });
    m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(); rx(((e.clientX - r.left) / r.width - .5) * -18); ry(((e.clientY - r.top) / r.height - .5) * -18); });
    m.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

export function ritualFill(i) { const f = document.getElementById('ritualFill'); if (f) f.style.height = ((i + 1) / 3 * 100) + '%'; }
