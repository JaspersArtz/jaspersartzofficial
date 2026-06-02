/* Developed By JaspersArtz */

'use strict';

/* language toggle */

let currentLang = 'en';

function setLanguage(lang) {
  currentLang = lang;

  document.querySelectorAll('[data-en], [data-tr]').forEach(el => {
    const text = el.getAttribute(`data-${lang}`);
    if (!text) return;
    el.getAttribute('data-html') === 'true'
      ? (el.innerHTML = text)
      : (el.textContent = text);
  });

  const label = lang === 'en' ? 'TR' : 'EN';
  langBtn.textContent = label;
  if (langBtnMobile) langBtnMobile.textContent = label;

  document.documentElement.lang = lang === 'tr' ? 'tr' : 'en';
}

const langBtn       = document.getElementById('langBtn');
const langBtnMobile = document.getElementById('langBtnMobile');

function toggleLang() { setLanguage(currentLang === 'en' ? 'tr' : 'en'); }

langBtn.addEventListener('click', toggleLang);
if (langBtnMobile) langBtnMobile.addEventListener('click', toggleLang);


/* hamburger */

const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

function openMenu() {
  hamburger.classList.add('is-open');
  mobileMenu.classList.add('is-open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  hamburger.classList.remove('is-open');
  mobileMenu.classList.remove('is-open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () =>
  hamburger.classList.contains('is-open') ? closeMenu() : openMenu()
);

mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => e.key === 'Escape' && closeMenu());


/* nav tint on scroll */

const nav = document.getElementById('nav');

window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 40);
}, { passive: true });


/* smooth scroll for nav links */

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
  });
});


/* hero scroll-driven reveal
   wrapper is 230vh, hero is sticky at 100vh.
   scroll progress drives overlay + text elements. */

const heroWrapper = document.getElementById('home');
const heroEl      = document.querySelector('.hero');
const heroEyebrow = document.querySelector('.hero-eyebrow');
const heroSub     = document.querySelector('.hero-sub');
const heroCta     = document.querySelector('.hero-cta');
const heroScroll  = document.getElementById('heroScroll');

/* split title into letter spans so each can be animated individually */
const heroTitleEl = document.querySelector('.hero-title');
heroTitleEl.innerHTML = [...heroTitleEl.textContent.trim()]
  .map(ch => `<span class="hero-letter">${ch}</span>`)
  .join('');
const heroLetters = [...heroTitleEl.querySelectorAll('.hero-letter')];

/* maps scroll px to 0-1 range, clamped */
function progress(value, inStart, inEnd) {
  return Math.max(0, Math.min(1, (value - inStart) / (inEnd - inStart)));
}

/* sets opacity and translateY on an element */
function applyReveal(el, p, lift = 32) {
  el.style.opacity   = p;
  el.style.transform = `translateY(${(1 - p) * lift}px)`;
}

function updateHeroReveal() {
  const scrolled = Math.max(0, -heroWrapper.getBoundingClientRect().top);

  heroEl.style.setProperty('--hero-overlay', progress(scrolled, 40, 480));

  if (heroScroll) heroScroll.style.opacity = 1 - progress(scrolled, 0, 150);

  applyReveal(heroEyebrow, progress(scrolled, 100, 360));

  /* letters: J at 180px, each subsequent 14px later, 220px reveal window */
  heroLetters.forEach((letter, i) => {
    const start = 180 + i * 14;
    applyReveal(letter, progress(scrolled, start, start + 220), 38);
  });

  applyReveal(heroSub, progress(scrolled, 540, 760));
  applyReveal(heroCta, progress(scrolled, 660, 860));
}

window.addEventListener('scroll', updateHeroReveal, { passive: true });
updateHeroReveal();


/* section reveal via IntersectionObserver (hero excluded, handled above) */

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


/* custom cursor */

const cursor     = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');

let mx = 0, my = 0;
let rx = 0, ry = 0;

window.addEventListener('mousemove', e => {
  mx = e.clientX;
  my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top  = my + 'px';
}, { passive: true });

(function animateCursor() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  cursorRing.style.left = rx + 'px';
  cursorRing.style.top  = ry + 'px';
  requestAnimationFrame(animateCursor);
})();

document.querySelectorAll('a, button, input, textarea, .project-item').forEach(el => {
  el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hovering'));
  el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hovering'));
});


/* contact form — opens mail client with fields pre-filled */

const form = document.getElementById('contactForm');

form.addEventListener('submit', e => {
  e.preventDefault();

  const name    = form.elements['name'].value.trim();
  const email   = form.elements['email'].value.trim();
  const message = form.elements['message'].value.trim();

  const subject = encodeURIComponent(`Message from ${name}`);
  const body    = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);

  window.location.href = `mailto:jaspersartzofficial@gmail.com?subject=${subject}&body=${body}`;
});


/* Three.js particle field */

(function initThree() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 18;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const COUNT     = 2400;
  const positions = new Float32Array(COUNT * 3);
  const speeds    = new Float32Array(COUNT * 2);

  for (let i = 0; i < COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 40;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    speeds[i * 2]        = (Math.random() - 0.5) * 0.004;
    speeds[i * 2 + 1]    = (Math.random() - 0.5) * 0.004;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color:           0xffffff,
    size:            0.06,
    transparent:     true,
    opacity:         0.28,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let targetRotX = 0, targetRotY = 0;
  let currentRotX = 0, currentRotY = 0;

  window.addEventListener('mousemove', e => {
    targetRotY =  (e.clientX / window.innerWidth  - 0.5) * 0.5;
    targetRotX = -(e.clientY / window.innerHeight - 0.5) * 0.3;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  (function animate() {
    requestAnimationFrame(animate);

    const pos  = geo.attributes.position.array;
    const half = 20;

    for (let i = 0; i < COUNT; i++) {
      pos[i * 3]     += speeds[i * 2];
      pos[i * 3 + 1] += speeds[i * 2 + 1];

      if (pos[i * 3]     >  half) pos[i * 3]     = -half;
      if (pos[i * 3]     < -half) pos[i * 3]     =  half;
      if (pos[i * 3 + 1] >  half) pos[i * 3 + 1] = -half;
      if (pos[i * 3 + 1] < -half) pos[i * 3 + 1] =  half;
    }

    geo.attributes.position.needsUpdate = true;

    currentRotX += (targetRotX - currentRotX) * 0.04;
    currentRotY += (targetRotY - currentRotY) * 0.04;
    points.rotation.x = currentRotX;
    points.rotation.y = currentRotY;

    renderer.render(scene, camera);
  })();
})();

/* Developed By JaspersArtz */