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


// Project detail previews: cards open an accessible modal; outbound links remain independent.
(() => {
  const cards = document.querySelectorAll('[data-project-card]');
  const modal = document.querySelector('#project-modal');
  if (!cards.length || !modal) return;

  const title = modal.querySelector('#project-modal-title');
  const description = modal.querySelector('#project-modal-description');
  const links = modal.querySelector('#project-modal-links');
  const body = modal.querySelector('#project-modal-body');
  const panel = modal.querySelector('.project-modal-panel');
  const closeButton = modal.querySelector('.project-modal-close');
  let previousFocus = null;

  const projects = {
    avf: {
      title: 'Adaptive Volatility Forecasting, Tail-Risk & Portfolio Decision Engine',
      description: 'A quantitative-finance research application for exploring market volatility, comparing forecasting models, measuring portfolio tail risk and generating reproducible research reports.',
      about: 'AVF-TRPDE brings a complete research workflow into one dashboard. It is a research prototype: it does not execute live trades, provide investment advice or guarantee forecast accuracy.',
      features: [
        'Import and validate OHLCV market datasets, including multi-asset data.',
        'Run EWMA, GJR-GARCH, XGBoost and regime-aware XGBoost volatility experiments.',
        'Compare out-of-sample forecasts using MAE, RMSE and QLIKE.',
        'Estimate Value at Risk (VaR) and Expected Shortfall (ES), with statistical VaR backtesting.',
        'Evaluate portfolio strategies, apply hypothetical stress scenarios and generate research reports.'
      ],
      stack: ['React', 'TypeScript', 'Vite', 'Python', 'FastAPI', 'DuckDB', 'Supabase', 'XGBoost'],
      run: 'git clone https://github.com/Revanth6699/AVF-TRPDE.git\ncd AVF-TRPDE\n\n# Backend (Python 3.11+)\npython -m venv .venv\n.venv\\Scripts\\Activate.ps1\npip install -r requirements.txt\nCopy-Item .env.example .env\nuvicorn backend.app.main:app --reload\n\n# In a second terminal: frontend\ncd frontend1\nnpm ci\nCopy-Item .env.example .env.local\n# Set VITE_API_BASE_URL=http://localhost:8000 in frontend1/.env.local\nnpm run dev',
      links: [
        {label:'Open live application',url:'https://avf-trpde.vercel.app/'},
        {label:'API documentation',url:'https://avf-trpde-backend.onrender.com/docs'},
        {label:'GitHub repository',url:'https://github.com/Revanth6699/AVF-TRPDE'}
      ]
    },
    compatflow: {
      title: 'CompatFlow — Product Catalog Validation',
      description: 'A public demo that helps suppliers and catalog operators catch CSV data-quality problems before catalog data moves into downstream workflows.',
      about: 'Upload a non-confidential supplier CSV and inspect validation results. The current public demo is intentionally stateless; it is not a production SaaS catalog platform.',
      features: [
        'Download a synthetic supplier catalog to understand the expected format.',
        'Upload a CSV and check required columns and values.',
        'Detect malformed rows and duplicate SKUs within the uploaded file.',
        'Review validation totals, error details and a preview of valid rows.',
        'Enforces a 5 MB upload limit and a 10,000 data-row limit; uploaded files are not saved.'
      ],
      stack: ['Next.js', 'FastAPI', 'Python', 'CSV validation', 'Docker Compose'],
      run: 'git clone https://github.com/Revanth6699/compat-flow.git\ncd compat-flow\nCopy-Item .env.example .env\ndocker compose up --build\n\n# Website: http://localhost:3001\n# API health: http://localhost:8001/api/v1/health\n\n# Stop the services\ndocker compose down',
      links: [
        {label:'Open live demo',url:'https://compat-flow-web.vercel.app/'},
        {label:'GitHub repository',url:'https://github.com/Revanth6699/compat-flow'}
      ],
      note: 'Demo safety: do not upload confidential supplier data, personal information, credentials or production catalog files. The demo does not persist uploads, run background import jobs, authenticate users or publish to a storefront.'
    },
    'trade-risk': {
      title: 'Real-Time Trade Settlement Risk Monitoring',
      description: 'An event-driven financial systems project that simulates trade processing, tracks settlement states and continuously surfaces operational and risk indicators.',
      about: 'Trade events flow from a producer through Redpanda to a consumer and risk engine. The application persists trade records and exposes monitoring signals so operators can inspect processing and settlement activity.',
      features: [
        'Generate simulated trades and publish events through Redpanda.',
        'Consume events, calculate settlement risk indicators and detect anomalies.',
        'Persist trade and settlement information in PostgreSQL, with Redis used for caching.',
        'Expose application metrics for Prometheus and operational dashboards in Grafana.',
        'Support alerting integrations through Alertmanager.'
      ],
      stack: ['Python', 'FastAPI', 'SQLAlchemy', 'Redpanda', 'PostgreSQL', 'Redis', 'Prometheus', 'Grafana', 'Alertmanager', 'Docker'],
      run: 'git clone https://github.com/Revanth6699/Real-Time-Trade-Settlement-Risk-Monitoring-System.git\ncd Real-Time-Trade-Settlement-Risk-Monitoring-System\n\n# Configure the required service credentials and URLs\n# in a local .env file (start from .env.example).\n\ndocker compose up --build\n\n# FastAPI: http://localhost:8000\n# Swagger API docs: http://localhost:8000/docs\n# Grafana: http://localhost:3000\n# Prometheus: http://localhost:9090\n# Alertmanager: http://localhost:9093',
      links: [
        {label:'Production API documentation',url:'https://real-time-trade-settlement-risk.onrender.com/docs'},
        {label:'GitHub repository',url:'https://github.com/Revanth6699/Real-Time-Trade-Settlement-Risk-Monitoring-System'}
      ],
      note: 'The deployed production link currently exposes the API documentation. Local Grafana, Prometheus and Alertmanager interfaces are available when the Docker Compose stack is running.'
    },
    payments: {
      title: 'Idempotent Payment Processing & Reconciliation Engine',
      description: 'A payment-backend reference implementation designed around a core financial invariant: one logical payment intent should result in at most one financial execution.',
      about: 'The system models payment requests, transaction states and processor outcomes. It is designed to handle retries safely, reconcile uncertain processor responses before retrying execution, and preserve transaction records.',
      features: [
        'Use merchant-scoped idempotency keys and request fingerprints to recognize safe retries and reject conflicting reuse.',
        'Model payment states including processing, success, failed and unknown outcomes.',
        'Reconcile unknown processor outcomes before attempting another execution.',
        'Record successful transactions in a transaction ledger with database-backed integrity.',
        'Keep anomaly and risk analysis separate from the payment execution correctness path.'
      ],
      stack: ['React', 'Python', 'FastAPI', 'PostgreSQL', 'SQLAlchemy', 'Alembic', 'Redpanda', 'MLflow', 'scikit-learn', 'Docker'],
      run: 'git clone https://github.com/Revanth6699/idempotent-payment-engine.git\ncd idempotent-payment-engine\n\n# Create and activate a Python environment\npython -m venv .venv\n.venv\\Scripts\\activate\npip install -r requirements.txt\n\n# Configure local environment values (for example DATABASE_URL\n# and SECRET_KEY) using the project environment instructions.\n\n# Apply database migrations after PostgreSQL is configured\nalembic upgrade head\n\n# Start the API from the repository root\nuvicorn backend.app.main:app --reload\n\n# In another terminal, start the React frontend\ncd frontend\nnpm install\nnpm run dev\n\n# Use Docker Compose for local PostgreSQL, Redpanda and MLflow\n# services when required by your environment.',
      links: [
        {label:'GitHub repository',url:'https://github.com/Revanth6699/idempotent-payment-engine'}
      ],
      note: 'This project is under active development and does not have a public production deployment yet. Follow the repository README for the current environment variables and service prerequisites.'
    }
  };

  const escapeHtml = (value) => String(value).replace(/[&<>"]/g, (char) => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'
  })[char]);

  function renderProject(project) {
    title.textContent = project.title;
    description.textContent = project.description;
    links.innerHTML = project.links.map((link) =>
      '<a class="project-modal-link" href="' + escapeHtml(link.url) + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(link.label) + ' <span aria-hidden="true">↗</span></a>'
    ).join('');
    body.innerHTML =
      '<section class="project-modal-section"><h3>What is this project?</h3><p>' + escapeHtml(project.about) + '</p></section>' +
      '<section class="project-modal-section"><h3>What it does</h3><ul>' + project.features.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul></section>' +
      '<section class="project-modal-section"><h3>Technology</h3><div class="project-modal-tags">' + project.stack.map((item) => '<span>' + escapeHtml(item) + '</span>').join('') + '</div></section>' +
      '<section class="project-modal-section"><h3>How to run locally</h3><p>Clone the repository, configure the required local services and environment variables, then run the commands below.</p><pre><code>' + escapeHtml(project.run) + '</code></pre></section>' +
      (project.note ? '<p class="project-modal-note">' + escapeHtml(project.note) + '</p>' : '');
  }

  function openProject(card) {
    const project = projects[card.dataset.projectCard];
    if (!project) return;
    previousFocus = document.activeElement;
    renderProject(project);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('project-modal-open');
    closeButton.focus();
  }

  function closeProject() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('project-modal-open');
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
  }

  cards.forEach((card) => {
    card.addEventListener('click', (event) => {
      const trigger = event.target.closest('.project-open-trigger');
      const outboundLink = event.target.closest('a, button');
      if (outboundLink && !trigger) return;
      if (trigger) event.preventDefault();
      openProject(card);
    });
    card.addEventListener('keydown', (event) => {
      if (event.target !== card || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      openProject(card);
    });
  });

  modal.querySelectorAll('[data-project-close]').forEach((element) => {
    element.addEventListener('click', closeProject);
  });
  document.addEventListener('keydown', (event) => {
    if (!modal.classList.contains('is-open')) return;
    if (event.key === 'Escape') { closeProject(); return; }
    if (event.key === 'Tab') {
      const focusable = Array.from(modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
})();
