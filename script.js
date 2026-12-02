// Responsive navigation, restrained motion and scroll progress.
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const nav = document.querySelector('#main-nav');
const menuToggle = document.querySelector('.menu-toggle');
const header = document.querySelector('.site-header');

function setMenuOpen(open) {
  if (!nav || !menuToggle) return;
  nav.classList.toggle('mobile-open', Boolean(open));
  menuToggle.setAttribute('aria-expanded', String(Boolean(open)));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menuToggle?.addEventListener('click', () => setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true'));
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { setMenuOpen(false); menuToggle?.focus(); }
});
document.addEventListener('pointerdown', event => {
  if (nav?.classList.contains('mobile-open') && header && !header.contains(event.target)) setMenuOpen(false);
});
window.addEventListener('resize', () => { if (window.innerWidth > 760) setMenuOpen(false); });

const progress = document.querySelector('.top-progress span');
let ticking = false;
function updateProgress() {
  if (!progress) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + '%';
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { window.requestAnimationFrame(updateProgress); ticking = true; }
}, { passive: true });
updateProgress();

if ('IntersectionObserver' in window && !motionQuery.matches) {
  const revealTargets = document.querySelectorAll(
    '.eco-hero-copy,.eco-hero-art,.signal-grid>div,.section-heading,.eco-project,' +
    '.all-projects-row,.systems-copy,.systems-diagram,.capability-grid article,' +
    '.about-main,.about-side,.final-contact-inner,.project-card,.skill-group,.leadership-photo,.timeline-item,' +
    '.committee-card,.education-card,.interest-row,.resume-card,.contact-item,.legal-copy'
  );
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
  revealTargets.forEach((element, index) => {
    element.classList.add('reveal');
    element.style.transitionDelay = (index % 4) * 70 + 'ms';
    observer.observe(element);
  });
}

const portraitStage = document.querySelector('.portrait-stage');
const portrait = document.querySelector('.hero-portrait');
if (portraitStage && portrait && !motionQuery.matches && window.matchMedia('(pointer:fine)').matches) {
  portraitStage.addEventListener('pointermove', event => {
    const rect = portraitStage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    portrait.style.transform = 'translateX(calc(-50% + ' + (-x * 7) + 'px)) translateY(' + (-y * 5) + 'px)';
  });
  portraitStage.addEventListener('pointerleave', () => { portrait.style.transform = ''; });
}
