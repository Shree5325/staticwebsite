/* ============================================================================
   Shreeyash — Data Science Portfolio Interactivity (Zero Dependencies)
   ============================================================================ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------------------
  // 1. Dynamic Year
  // ---------------------------------------------------------------------------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------------------------------------------------------------------------
  // 2. Theme Toggle (Persisted in localStorage)
  // ---------------------------------------------------------------------------
  const html = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const iconSun = document.getElementById('icon-sun');
  const iconMoon = document.getElementById('icon-moon');

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    if (iconSun && iconMoon) {
      iconSun.style.display = theme === 'light' ? 'none' : 'block';
      iconMoon.style.display = theme === 'light' ? 'block' : 'none';
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f8fafc' : '#080b11');
    }
    try {
      localStorage.setItem('shreeyash-theme', theme);
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('shreeyash-theme') || 'dark';
  } catch (_) {}
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Subtle Data Constellation Canvas Background
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById('hero-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const mouse = { x: -9999, y: -9999 };
    const count = window.innerWidth < 768 ? 28 : 52;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function initParticles() {
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.6 + 0.9
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const isLight = html.getAttribute('data-theme') === 'light';
      const nodeColor = isLight ? 'rgba(5, 150, 105, 0.28)' : 'rgba(52, 211, 153, 0.34)';
      const lineRGB = isLight ? '15, 23, 42' : '148, 163, 184';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Gentle mouse repulsion
        const dxm = p.x - mouse.x;
        const dym = p.y - mouse.y;
        const distM = Math.hypot(dxm, dym);
        if (distM < 120 && distM > 0) {
          p.x += (dxm / distM) * 0.45;
          p.y += (dym / distM) * 0.45;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * (isLight ? 0.08 : 0.11);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }

    resize();
    initParticles();
    draw();

    window.addEventListener('resize', () => {
      resize();
      initParticles();
    }, { passive: true });

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Header Scroll State, Reading Progress, Back-to-Top & Scroll Spy
  // ---------------------------------------------------------------------------
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navAnchors
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 24);
    if (backToTop) backToTop.classList.toggle('visible', y > 500);

    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docH > 0) {
      progressBar.style.width = `${Math.min(100, (y / docH) * 100).toFixed(2)}%`;
    }

    // Active nav link
    let currentId = '';
    for (const sec of sections) {
      if (y >= sec.offsetTop - 150) currentId = sec.id;
    }
    navAnchors.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Mobile Navigation Drawer
  // ---------------------------------------------------------------------------
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function setMenu(open) {
    if (!menuToggle || !mobileNav) return;
    mobileNav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      setMenu(!mobileNav.classList.contains('open'));
    });
    mobileNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => setMenu(false));
    });
  }

  // ---------------------------------------------------------------------------
  // 6. Scroll Reveal & Animated Metric Count-Up
  // ---------------------------------------------------------------------------
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach(el => revObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  function animateCounter(el) {
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals) + suffix;
    }
    requestAnimationFrame(tick);
  }

  const metricNums = document.querySelectorAll('.metric-num[data-count]');
  if ('IntersectionObserver' in window) {
    const cObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    metricNums.forEach(el => cObserver.observe(el));
  }

  // ---------------------------------------------------------------------------
  // 7. Interactive Flagship Model Benchmark Chart
  // ---------------------------------------------------------------------------
  const BENCHMARK_DATA = {
    auroc: {
      note: '<strong>AUROC (higher is better):</strong> Phase 6 stacking ensemble on exploratory held-out split (n=2,400, 342 deaths) reaches <code>0.90296</code>, outperforming individual tabular &amp; sequence models.',
      max: 1.0,
      items: [
        { name: 'Stack_LogReg_Logit (Phase 6*)', val: 0.90296, fmt: '0.90296', cls: '' },
        { name: 'XGBoost (Engineered_504)', val: 0.90121, fmt: '0.90121', cls: 'secondary' },
        { name: 'LSTM (Baseline_74)', val: 0.87878, fmt: '0.87878', cls: 'secondary' },
        { name: 'Simple RNN (Engineered_176)', val: 0.87744, fmt: '0.87744', cls: 'muted' },
        { name: '1D CNN (Engineered_176)', val: 0.87318, fmt: '0.87318', cls: 'muted' }
      ]
    },
    auprc: {
      note: '<strong>AUPRC (higher is better):</strong> Under class imbalance (14.25% mortality), logit-space stacking improves precision-recall balance to <code>0.62524</code> (+0.012 over XGBoost).',
      max: 0.72,
      items: [
        { name: 'Stack_LogReg_Logit (Phase 6*)', val: 0.62524, fmt: '0.62524', cls: '' },
        { name: 'XGBoost (Engineered_504)', val: 0.61287, fmt: '0.61287', cls: 'secondary' },
        { name: 'Simple RNN (Engineered_176)', val: 0.57045, fmt: '0.57045', cls: 'secondary' },
        { name: 'LSTM (Baseline_74)', val: 0.55610, fmt: '0.55610', cls: 'muted' },
        { name: '1D CNN (Engineered_176)', val: 0.53765, fmt: '0.53765', cls: 'muted' }
      ]
    },
    f1: {
      note: '<strong>F1 Score (higher is better):</strong> Evaluated using Dev-frozen thresholds (<code>0.30</code> Stack, <code>0.37</code> XGBoost, <code>0.20</code> LSTM) without peeking at test labels.',
      max: 0.72,
      items: [
        { name: 'Stack_LogReg_Logit (Phase 6*)', val: 0.59329, fmt: '0.59329', cls: '' },
        { name: 'XGBoost (Engineered_504)', val: 0.59028, fmt: '0.59028', cls: 'secondary' },
        { name: 'LSTM (Baseline_74)', val: 0.54306, fmt: '0.54306', cls: 'muted' }
      ]
    },
    ece: {
      note: '<strong>Expected Calibration Error (lower is better):</strong> Stacking dramatically reduces calibration error from <code>0.06927</code> (XGBoost) down to <code>0.01840</code> (Brier <code>0.07900</code>).',
      max: 0.08,
      invertLabel: true,
      items: [
        { name: 'Stack_LogReg_Logit (Phase 6*)', val: 0.01840, fmt: '0.01840 (best)', cls: '' },
        { name: 'LSTM (Baseline_74)', val: 0.03323, fmt: '0.03323', cls: 'secondary' },
        { name: 'XGBoost (Engineered_504)', val: 0.06927, fmt: '0.06927', cls: 'muted' }
      ]
    }
  };

  const benchBars = document.getElementById('bench-bars');
  const benchNote = document.getElementById('bench-note');
  const metricTabs = document.querySelectorAll('.metric-tab');

  function renderBenchmark(metricKey) {
    const data = BENCHMARK_DATA[metricKey];
    if (!data || !benchBars) return;

    benchBars.innerHTML = data.items.map(item => {
      const pct = Math.max(8, Math.min(100, (item.val / data.max) * 100));
      return `
        <div class="bench-row">
          <div class="bench-meta">
            <span class="bench-name">${item.name}</span>
            <span class="bench-val">${item.fmt}</span>
          </div>
          <div class="bench-track">
            <div class="bench-fill ${item.cls}" style="width: 0%" data-width="${pct.toFixed(1)}%"></div>
          </div>
        </div>
      `;
    }).join('');

    if (benchNote) benchNote.innerHTML = data.note;

    requestAnimationFrame(() => {
      benchBars.querySelectorAll('.bench-fill').forEach(bar => {
        bar.style.width = bar.dataset.width;
      });
    });
  }

  metricTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      metricTabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderBenchmark(tab.dataset.metric);
    });
  });

  renderBenchmark('auroc');

  // ---------------------------------------------------------------------------
  // 8. Project Category Filter
  // ---------------------------------------------------------------------------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      projectCards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  // ---------------------------------------------------------------------------
  // 9. Skills Tabs
  // ---------------------------------------------------------------------------
  const skillTabs = document.querySelectorAll('.skill-tab');
  const skillPanels = document.querySelectorAll('.skill-panel');

  skillTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = `panel-${tab.dataset.skillTab}`;
      skillTabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      skillPanels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) targetPanel.classList.add('active');
    });
  });

  // ---------------------------------------------------------------------------
  // 10. Rich Case-Study Modal
  // ---------------------------------------------------------------------------
  const PROJECT_MODALS = {
    icu: {
      eyebrow: 'Flagship B.Tech Research Prototype',
      title: 'Agentic AI-Assisted ICU Mortality Risk Prediction',
      tags: ['Python', 'XGBoost', 'Keras 3 (PyTorch)', 'LangGraph', 'TreeSHAP', 'Integrated Gradients', 'FastAPI', 'Streamlit'],
      summary: 'An auditable, end-to-end research pipeline predicting in-hospital mortality from the first 48 hours of ICU stays (PhysioNet / Computing in Cardiology Challenge 2012, n = 12,000 patients). Strictly labeled as a non-clinical academic prototype.',
      metricsTable: [
        ['Stack_LogReg_Logit (Exploratory Test)', '0.90296', '0.62524', '0.59329', '0.01840'],
        ['XGBoost (Engineered_504)', '0.90121', '0.61287', '0.59028', '0.06927'],
        ['LSTM (Baseline_74)', '0.87878', '0.55610', '0.54306', '0.03323'],
        ['Simple RNN (Engineered_176)', '0.87744', '0.57045', '—', '—'],
        ['1D CNN (Engineered_176)', '0.87318', '0.53765', '—', '—']
      ],
      highlights: [
        'Engineered 504 tabular clinical features alongside 48×74 hourly temporal tensors with IQR-fenced preprocessing and leak-free patient splits.',
        'Phase 6 Dev 5-Fold OOF (n=9,600): Mean CV AUROC 0.87364, OOF AUROC 0.87176, OOF AUPRC 0.56576, OOF ECE 0.00835.',
        'Designed a deterministic 4-agent LangGraph StateGraph: Data Quality Agent (fail-closed HTTP 422 gate), Prediction Agent, Explanation Agent (TreeSHAP + 32-step IG + Occlusion), and self-verifying Report Agent.',
        'Decoupled FastAPI REST backend (~1.66 MB tracked inference payload) + 7-page Streamlit/Plotly UI with ReportLab PDF export and pytest verification suites.'
      ]
    },
    demand: {
      eyebrow: 'Time Series & Optimization',
      title: 'Multi-Horizon Retail Demand Forecaster',
      tags: ['LightGBM', 'Prophet', 'Pandas', 'Time Series CV', 'Streamlit'],
      summary: 'A forecasting suite built to predict 7-day, 14-day, and 28-day demand across retail SKUs using calendar signals, rolling lags, holiday encodings, and promotional indicators.',
      highlights: [
        'Implemented strict expanding-window backtesting to eliminate future data leakage across seasonal peaks.',
        'Blended LightGBM quantile forecasts with Prophet baseline decompositions, reducing WAPE to 11.4%.',
        'Built an interactive inventory buffer simulator showing safety-stock vs. stockout trade-offs.'
      ]
    },
    findoc: {
      eyebrow: 'NLP & Retrieval-Augmented Generation',
      title: 'FinDoc Citation-Grounded RAG Assistant',
      tags: ['FAISS', 'BM25', 'SentenceTransformers', 'FastAPI', 'Python'],
      summary: 'Document Q&A prototype over public annual reports and earnings filings designed to minimize hallucinations by requiring chunk-level citations on every answer.',
      highlights: [
        'Combined sparse BM25 keyword retrieval with dense FAISS cosine search via reciprocal rank fusion (Recall@5: 0.91).',
        'Enforced inline page and paragraph provenance checks before returning structured FastAPI JSON responses.',
        'Evaluated faithfulness and citation accuracy across a curated 60-question benchmark set.'
      ]
    },
    churn: {
      eyebrow: 'Imbalanced Classification & Explainability',
      title: 'Customer Churn & Uplift Modeler',
      tags: ['CatBoost', 'SHAP', 'Optuna', 'Scikit-Learn', 'SQL'],
      summary: 'Retention modeling framework identifying high-risk subscribers and prioritizing outreach campaigns using calibrated probabilities and profit curves.',
      highlights: [
        'Tuned CatBoost with Optuna and balanced class weights, achieving 0.78 PR-AUC on held-out accounts.',
        'Translated SHAP summary & waterfall plots into plain-English cohort retention levers for business teams.',
        'Simulated budget-constrained targeting to maximize expected net retention value.'
      ]
    },
    aqi: {
      eyebrow: 'Geospatial Analytics & Visualization',
      title: 'Urban Air Quality Spatiotemporal Atlas',
      tags: ['SQL', 'GeoPandas', 'Plotly', 'EDA', 'Python'],
      summary: 'Interactive analytics dashboard analyzing historical PM2.5, PM10, and NO2 readings across 42 urban monitoring stations.',
      highlights: [
        'Built SQL aggregation pipelines normalizing hourly station records and flagging missing-sensor outages.',
        'Visualized seasonal drift, weekday/weekend cycles, and meteorological correlation heatmaps with Plotly.',
        'Highlighted chronic hotspot clusters using rolling 7-day z-score spike detectors.'
      ]
    },
    anomaly: {
      eyebrow: 'MLOps & Service Engineering',
      title: 'Streaming Telemetry Anomaly Service',
      tags: ['Isolation Forest', 'FastAPI', 'Docker', 'Pydantic', 'Pytest'],
      summary: 'Low-latency inference microservice flagging anomalous sensor readings from live telemetry payloads with strict schema validation.',
      highlights: [
        'Combined Isolation Forest scores with adaptive rolling thresholds to handle non-stationary drift (<18ms p95 latency).',
        'Enforced strict Pydantic input contracts returning clear structured error codes for malformed events.',
        'Containerized with Docker and verified using automated pytest unit & integration tests.'
      ]
    }
  };

  const modal = document.getElementById('project-modal');
  const modalContent = document.getElementById('modal-content');
  const modalClose = document.getElementById('modal-close');

  function openModal(key) {
    const data = PROJECT_MODALS[key];
    if (!data || !modal || !modalContent) return;

    const tagsHtml = data.tags.map(t => `<span class="tag">${t}</span>`).join('');
    const listHtml = data.highlights.map(h => `<li>${h}</li>`).join('');
    const tableHtml = data.metricsTable ? `
      <div style="overflow-x:auto;margin:1.1rem 0">
        <table class="modal-table">
          <thead>
            <tr>
              <th>Model</th>
              <th>AUROC</th>
              <th>AUPRC</th>
              <th>F1</th>
              <th>ECE&darr;</th>
            </tr>
          </thead>
          <tbody>
            ${data.metricsTable.map(row => `
              <tr>
                <td>${row[0]}</td>
                <td class="num">${row[1]}</td>
                <td class="num">${row[2]}</td>
                <td class="num">${row[3]}</td>
                <td class="num">${row[4]}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    ` : '';

    modalContent.innerHTML = `
      <div class="section-eyebrow" style="margin-bottom:0.5rem">${data.eyebrow}</div>
      <h2 id="modal-title" style="font-family:var(--font-display);font-size:clamp(1.45rem,2.6vw,1.95rem);line-height:1.2;margin-bottom:0.75rem">${data.title}</h2>
      <div class="tag-list" style="margin-bottom:1rem">${tagsHtml}</div>
      <p style="color:var(--text-secondary);font-size:0.96rem;margin-bottom:1rem">${data.summary}</p>
      ${tableHtml}
      <h4 style="font-family:var(--font-display);font-size:1rem;margin-top:0.8rem">Key Engineering Highlights</h4>
      <ul class="modal-list">${listHtml}</ul>
      <div style="display:flex;flex-wrap:wrap;gap:0.7rem;padding-top:0.8rem;border-top:1px solid var(--border)">
        <a href="resume.html" class="btn btn-primary btn-sm">Open Resume Entry</a>
        <a href="#contact" class="btn btn-ghost btn-sm" id="modal-contact-link">Discuss This Project</a>
      </div>
    `;

    const cLink = document.getElementById('modal-contact-link');
    if (cLink) cLink.addEventListener('click', closeModal);

    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('open'));
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { modal.hidden = true; }, 240);
  }

  document.querySelectorAll('[data-modal-project]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.modalProject));
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeModal();
    }
  });

  // ---------------------------------------------------------------------------
  // 11. Copy Email & Toast Notification
  // ---------------------------------------------------------------------------
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function handleCopyEmail(btn) {
    const email = btn.dataset.email || 'shreeyash.datascience@gmail.com';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email)
        .then(() => showToast(`Copied ${email} to clipboard`))
        .catch(() => showToast(`Email: ${email}`));
    } else {
      showToast(`Email: ${email}`);
    }
  }

  ['copy-email-hero', 'copy-email-contact'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => handleCopyEmail(el));
  });

  // ---------------------------------------------------------------------------
  // 12. Static Contact Form (Validation + mailto:)
  // ---------------------------------------------------------------------------
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cf-name').value.trim();
      const email = document.getElementById('cf-email').value.trim();
      const subject = document.getElementById('cf-subject').value.trim();
      const message = document.getElementById('cf-message').value.trim();

      if (!name || !email || !subject || !message) {
        if (formStatus) {
          formStatus.style.color = '#f59e0b';
          formStatus.textContent = 'Please complete all fields.';
        }
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (formStatus) {
          formStatus.style.color = '#f59e0b';
          formStatus.textContent = 'Please enter a valid email address.';
        }
        return;
      }

      const body = `Hi Shreeyash,\n\n${message}\n\n— ${name}\n${email}`;
      const mailto = `mailto:shreeyash.datascience@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;

      if (formStatus) {
        formStatus.style.color = 'var(--accent-bright)';
        formStatus.textContent = 'Opening your email client...';
      }
      showToast('Ready to send via your mail app!');
    });
  }
})();
