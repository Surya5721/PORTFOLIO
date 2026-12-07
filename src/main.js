import './styles/main.css';
import { RESUME_DATA } from './data/resume.js';
import { PortfolioScene } from './scene/PortfolioScene.js';

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2600);
}

function hydrateContent() {
  document.getElementById('hero-summary').textContent = RESUME_DATA.summary;
  document.getElementById('about-summary').textContent = RESUME_DATA.summary;

  // Hero metrics
  const metricsEl = document.getElementById('hero-metrics');
  metricsEl.innerHTML = RESUME_DATA.highlights
    .map(
      (h) => `
      <div class="metric-box">
        <div class="metric-value">${h.value}</div>
        <div class="metric-label">${h.label}</div>
        <div class="metric-detail">${h.detail}</div>
      </div>
    `
    )
    .join('');

  // Experience
  const expEl = document.getElementById('experience-list');
  expEl.innerHTML = RESUME_DATA.experience
    .map(
      (exp) => `
      <article class="glass-card timeline-card">
        <div class="exp-header">
          <div>
            <div class="exp-company">${exp.company}</div>
            <div class="exp-role">${exp.role}</div>
          </div>
          <div class="exp-meta">
            <div>${exp.period}</div>
            <div style="color: var(--text-muted);">${exp.location}</div>
          </div>
        </div>
        <ul class="bullet-list">
          ${exp.bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>
      </article>
    `
    )
    .join('');

  // Projects cards
  const projectsEl = document.getElementById('projects-cards');
  projectsEl.innerHTML = RESUME_DATA.projects
    .map(
      (proj, idx) => `
      <article class="glass-card project-card tilt-card" data-project-idx="${idx}">
        <h3>${proj.title}</h3>
        <div class="project-subtitle">${proj.subtitle}</div>
        <div class="tag-row">
          ${proj.technologies.map((t) => `<span class="tag">${t}</span>`).join('')}
        </div>
        <ul class="bullet-list">
          ${proj.bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>
      </article>
    `
    )
    .join('');

  // Skills grid
  const skillsEl = document.getElementById('skills-grid');
  skillsEl.innerHTML = RESUME_DATA.skills
    .map(
      (group) => `
      <div class="glass-card skill-group tilt-card">
        <h3>${group.group}</h3>
        <div class="skill-pills">
          ${group.items
            .map((item) => `<button type="button" class="skill-pill" data-skill="${item}">${item}</button>`)
            .join('')}
        </div>
      </div>
    `
    )
    .join('');

  // Education & Languages
  const eduEl = document.getElementById('edu-grid');
  const edu = RESUME_DATA.education;
  eduEl.innerHTML = `
    <article class="glass-card tilt-card">
      <div class="section-kicker" style="margin-bottom: 6px;">Degree</div>
      <h3 style="font-family: var(--font-display); font-size: 1.45rem;">${edu.institution}</h3>
      <p style="color: var(--cyan); font-weight: 600; margin-top: 4px;">${edu.degree}</p>
      <p style="color: var(--text-secondary); margin-top: 8px;">${edu.period} · ${edu.location}</p>
      <span class="edu-score">${edu.score}</span>
    </article>
    <article class="glass-card tilt-card">
      <div class="section-kicker" style="margin-bottom: 6px;">Languages</div>
      <h3 style="font-family: var(--font-display); font-size: 1.25rem;">Fluent Communication</h3>
      <div class="lang-list">
        ${RESUME_DATA.languages
          .map(
            (lang, i) => `
          <div class="lang-item">
            <strong>${lang}</strong>
            <span class="tag ${i === 0 ? 'tag-amber' : ''}">${i === 0 ? 'Native' : 'Professional'}</span>
          </div>
        `
          )
          .join('')}
      </div>
    </article>
  `;
}

function setupTiltCards() {
  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateY = x * 10;
      const rotateX = -y * 10;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(6px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    });
  });
}

function initApp() {
  hydrateContent();
  setupTiltCards();

  const inspector = document.getElementById('hud-inspector');
  const hudKicker = document.getElementById('hud-kicker');
  const hudTitle = document.getElementById('hud-title');
  const hudDesc = document.getElementById('hud-desc');
  const hudTags = document.getElementById('hud-tags');
  const tooltip = document.getElementById('node-tooltip');
  const sectionLabel = document.getElementById('hud-section-label');

  function openInspector(kind, payload) {
    if (kind === 'tech') {
      hudKicker.textContent = `3D TECH NODE · ${payload.category}`;
      hudTitle.textContent = payload.label;
      hudDesc.textContent = payload.summary;
      hudTags.innerHTML = (payload.tags || []).map((t) => `<span class="tag">${t}</span>`).join('');
    } else if (kind === 'pipeline') {
      hudKicker.textContent = `STAGE ${payload.step} · ${payload.projectTitle}`;
      hudTitle.textContent = payload.name;
      hudDesc.textContent = payload.desc;
      hudTags.innerHTML = `<span class="tag tag-amber">Live 3D Stage</span>`;
    }
    inspector.classList.add('is-visible');
  }

  document.getElementById('hud-close').addEventListener('click', () => {
    inspector.classList.remove('is-visible');
  });

  // Initialize Three.js 3D Scene
  let scene3D = null;
  const container = document.getElementById('canvas-container');
  try {
    scene3D = new PortfolioScene(container, RESUME_DATA, {
      onPointerMove: (cx, cy) => {
        tooltip.style.left = `${cx}px`;
        tooltip.style.top = `${cy}px`;
      },
      onNodeHover: (userData) => {
        if (!userData) {
          tooltip.classList.remove('is-visible');
          return;
        }
        const label =
          userData.kind === 'tech'
            ? `Click to inspect: ${userData.payload.label}`
            : `Stage ${userData.payload.step}: ${userData.payload.name}`;
        tooltip.textContent = label;
        tooltip.classList.add('is-visible');
      },
      onNodeSelect: (kind, payload) => {
        openInspector(kind, payload);
        if (kind === 'tech' && scene3D) {
          scene3D.focusTechNode(payload.id);
        }
      },
    });
  } catch (err) {
    console.warn('WebGL 3D scene fallback:', err);
  }

  // Project 3D pipeline tabs & stage cards
  const tabsEl = document.getElementById('project-tabs');
  const stagesEl = document.getElementById('pipeline-stages');

  function renderProjectPipelineUI(activeIdx) {
    tabsEl.innerHTML = RESUME_DATA.projects
      .map(
        (p, idx) => `
        <button type="button" class="tab-btn ${idx === activeIdx ? 'is-active' : ''}" data-tab-idx="${idx}">
          ${p.title}
        </button>
      `
      )
      .join('');

    const project = RESUME_DATA.projects[activeIdx];
    stagesEl.innerHTML = project.pipeline
      .map(
        (st) => `
        <div class="stage-mini" data-stage-step="${st.step}">
          <div class="stage-step">STAGE ${st.step}</div>
          <div class="stage-name">${st.name}</div>
          <div class="stage-desc">${st.desc}</div>
        </div>
      `
      )
      .join('');

    tabsEl.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.tabIdx);
        renderProjectPipelineUI(idx);
        if (scene3D) {
          scene3D.setProjectPipeline(idx);
          scene3D.triggerTelemetryPulse();
        }
      });
    });

    stagesEl.querySelectorAll('.stage-mini').forEach((card, i) => {
      card.addEventListener('click', () => {
        const st = project.pipeline[i];
        openInspector('pipeline', { ...st, projectTitle: project.title });
        if (scene3D) scene3D.triggerTelemetryPulse();
      });
    });
  }

  renderProjectPipelineUI(0);

  // Skill pills trigger matching 3D crystal pulse
  document.querySelectorAll('.skill-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const skillName = pill.dataset.skill.toLowerCase();
      let matchId = 'java';
      if (skillName.includes('selenium') || skillName.includes('browser') || skillName.includes('pagination') || skillName.includes('retries')) {
        matchId = 'selenium';
      } else if (skillName.includes('rest') || skillName.includes('scheduled')) {
        matchId = 'rest';
      } else if (skillName.includes('mysql') || skillName.includes('sql')) {
        matchId = 'mysql';
      } else if (skillName.includes('android')) {
        matchId = 'android';
      } else if (skillName.includes('php') || skillName.includes('html') || skillName.includes('css') || skillName.includes('javascript')) {
        matchId = 'php';
      }
      const node = RESUME_DATA.techNodes.find((n) => n.id === matchId);
      if (node) openInspector('tech', node);
      if (scene3D) scene3D.focusTechNode(matchId);
    });
  });

  // Free 3D Orbit Toggle
  const freeOrbitBtn = document.getElementById('btn-free-orbit');
  const heroOrbitBtn = document.getElementById('hero-orbit-btn');
  let isFreeOrbit = false;

  function setOrbitMode(enabled) {
    isFreeOrbit = enabled;
    document.body.classList.toggle('free-orbit', enabled);
    freeOrbitBtn.classList.toggle('is-active', enabled);
    freeOrbitBtn.textContent = enabled ? '✕ Exit 3D Explore' : '🛰️ Explore 3D Scene';
    if (scene3D) scene3D.setFreeOrbit(enabled);
    if (enabled) {
      showToast('3D Explore active: drag to rotate, scroll to zoom, click crystals!');
    }
  }

  freeOrbitBtn.addEventListener('click', () => setOrbitMode(!isFreeOrbit));
  heroOrbitBtn.addEventListener('click', () => setOrbitMode(true));

  document.getElementById('btn-reset-view').addEventListener('click', () => {
    setOrbitMode(false);
    if (scene3D) scene3D.resetView();
    showToast('3D camera reset to guided view');
  });

  const pulseHandler = () => {
    if (scene3D) scene3D.triggerTelemetryPulse();
    showToast('Telemetry pulse transmitted across 3D nodes ⚡');
  };
  document.getElementById('btn-pulse-top').addEventListener('click', pulseHandler);
  document.getElementById('btn-pipeline-pulse').addEventListener('click', pulseHandler);

  // Section scroll choreography
  const sections = document.querySelectorAll('section[data-section]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const sectionTitles = {
    hero: 'VIEW: HERO TELEMETRY',
    about: 'VIEW: DEVELOPER PROFILE',
    experience: 'VIEW: FLEET EXPERIENCE',
    projects: 'VIEW: 3D SYSTEM PIPELINE',
    skills: 'VIEW: TECH CONSTELLATION',
    education: 'VIEW: ACADEMIC CORE',
    contact: 'VIEW: DIRECT UPLINK',
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.dataset.section;
          if (scene3D) scene3D.setSection(id);
          sectionLabel.textContent = sectionTitles[id] || `VIEW: ${id.toUpperCase()}`;
          navLinks.forEach((a) => {
            a.classList.toggle('active', a.dataset.nav === id);
          });
        }
      });
    },
    { threshold: 0.42 }
  );

  sections.forEach((sec) => observer.observe(sec));

  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(`Contact: ${value}`);
      }
    });
  });

  // Contact form
  const form = document.getElementById('contact-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('sender-name').value.trim();
    const email = document.getElementById('sender-email').value.trim();
    const msg = document.getElementById('sender-msg').value.trim();

    if (scene3D) scene3D.triggerTelemetryPulse();
    showToast(`Thanks ${name}! Opening email client to reach Surya...`);

    const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
    const body = encodeURIComponent(`From: ${name} (${email})\n\n${msg}`);
    setTimeout(() => {
      window.location.href = `mailto:${RESUME_DATA.email}?subject=${subject}&body=${body}`;
    }, 650);
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', initApp);
