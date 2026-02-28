/* =========================================
   FERME DE BARATOU – JavaScript
   ========================================= */

'use strict';

// ── Navigation sticky + shadow ──────────────────────────────────────────────
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ── Burger menu ──────────────────────────────────────────────────────────────
const burger   = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

burger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
});

// Fermer le menu au clic sur un lien
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', false);
  });
});

// ── Back-to-top ──────────────────────────────────────────────────────────────
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

// ── Animations d'entrée au scroll (IntersectionObserver) ────────────────────
const fadeEls = document.querySelectorAll(
  '.valeur-card, .produit-card, .avis-card, .contact__card, ' +
  '.info-block, .section__header, .infobar__item'
);

fadeEls.forEach(el => el.classList.add('fade-in'));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Délai en cascade pour les grilles
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, i * 80);
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

fadeEls.forEach(el => observer.observe(el));

// ── Active nav link au scroll ─────────────────────────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav__links a');

function updateActiveNav() {
  const scrollY = window.scrollY + 100;
  sections.forEach(section => {
    const top    = section.offsetTop;
    const height = section.offsetHeight;
    const id     = section.getAttribute('id');
    if (scrollY >= top && scrollY < top + height) {
      navItems.forEach(a => a.classList.remove('active'));
      const active = document.querySelector(`.nav__links a[href="#${id}"]`);
      if (active) active.classList.add('active');
    }
  });
}
window.addEventListener('scroll', updateActiveNav, { passive: true });

// ── Smooth scroll pour les ancres (fallback navigateurs anciens) ─────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── Indicateur d'horaire en temps réel ───────────────────────────────────────
function updateHoraireStatus() {
  const now    = new Date();
  const day    = now.getDay();   // 0=dim, 6=sam
  const hour   = now.getHours();
  const minute = now.getMinutes();
  const time   = hour * 60 + minute;

  const dot = document.querySelector('.badge-dot');
  if (!dot) return;

  // Ouvert : samedi (6) entre 9h (540min) et 13h (780min)
  const isOpen = day === 6 && time >= 540 && time < 780;
  dot.style.background = isOpen ? '#4ade80' : '#f87171';
  dot.title = isOpen ? 'Ouvert maintenant !' : 'Fermé actuellement';
}
updateHoraireStatus();
setInterval(updateHoraireStatus, 60_000);

// ── Compteur animé pour la note (5/5) ────────────────────────────────────────
function animateCounter(el, target, duration = 1200) {
  const start     = performance.now();
  const startVal  = 0;
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = (startVal + eased * target).toFixed(1);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target.toFixed(1);
  };
  requestAnimationFrame(step);
}

const noteObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target, 5.0);
      noteObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const noteEl = document.querySelector('.avis__stars-global strong');
if (noteEl && noteEl.textContent.includes('5')) {
  noteEl.textContent = '0.0 / 5';
  noteObserver.observe(noteEl);
}
