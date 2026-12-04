// Accessible, predictable navigation and progressive page motion.
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const nav = document.querySelector('#main-nav');
const menuToggle = document.querySelector('.menu-toggle');
const header = document.querySelector('.site-header');

// Resolve the active navigation item from the current document on every page.
const currentPath = (window.location.pathname.endsWith('/') ? window.location.pathname.slice(0, -1) : window.location.pathname) || '/';
nav?.querySelectorAll('a').forEach((link) => {
  const rawPath = new URL(link.href, window.location.origin).pathname;
  const linkPath = (rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath) || '/';
  const isCurrent = linkPath === currentPath || (currentPath === '/' && linkPath === '/index.html');
  link.classList.toggle('active', isCurrent);
  if (isCurrent) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
});
const contactLink = document.querySelector('.nav-contact');
if (contactLink) {
  const isContact = currentPath === '/contact.html';
  contactLink.classList.toggle('active', isContact);
  if (isContact) contactLink.setAttribute('aria-current', 'page');
  else contactLink.removeAttribute('aria-current');
}

function setMenuOpen(open) {
  if (!nav || !menuToggle) return;
  const isOpen = Boolean(open);
  nav.classList.toggle('mobile-open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
}

menuToggle?.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    setMenuOpen(false);
    menuToggle?.focus();
  }
});

document.addEventListener('pointerdown', (event) => {
  if (nav?.classList.contains('mobile-open') && header && !header.contains(event.target)) {
    setMenuOpen(false);
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 860) setMenuOpen(false);
});

if ('IntersectionObserver' in window && !motionQuery.matches) {
  document.documentElement.classList.add('js-motion');
  const nodes = document.querySelectorAll(
    '.hero-copy,.hero-visual,.project-card,.skill-group,.build-copy,.process-step,' +
    '.leadership-photo,.timeline-item,.committee-card,.education-card,.interest-row,' +
    '.resume-card,.contact-item,.page-intro,.flow-visual,.legal-copy'
  );
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

  nodes.forEach((node, index) => {
    node.classList.add('reveal');
    node.style.transitionDelay = Math.min(index % 4, 3) * 65 + 'ms';
    observer.observe(node);
  });
}

const visual = document.querySelector('.hero-visual');
const portrait = document.querySelector('.hero-portrait');
if (visual && portrait && !motionQuery.matches) {
  visual.addEventListener('pointermove', (event) => {
    const rect = visual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    portrait.style.transform = 'scale(1.025) translate(' + (-x * 8) + 'px,' + (-y * 8) + 'px)';
  });
  visual.addEventListener('pointerleave', () => { portrait.style.transform = ''; });
}
