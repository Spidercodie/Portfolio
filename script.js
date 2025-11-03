// --- patched script.js (theme-stability + theme-refresh fixes) ---
// projects list
const projects = [
  { path: "projects/Netflix-Data-Analysis/summary.json", category: "analysis" }
];

// DOM refs (safe queries)
const container = document.getElementById("projects-container");
const loader = document.getElementById("site-loader");
const modal = document.getElementById("project-modal");
const modalBody = document.getElementById("modal-body");
const closeModalBtn = document.getElementById("close-modal");
const themeToggle = document.getElementById("theme-toggle");
const openGalleryBtn = document.getElementById("open-gallery");

// show/hide loader with smooth fade
function showLoader(){ 
  if(!loader) return;
  loader.classList.remove("hidden");
  loader.style.display = "flex";
}
function hideLoader(){ 
  if(!loader) return;
  loader.classList.add("hidden");
  setTimeout(()=>{ if(loader) loader.style.display = "none"; }, 320);
}

// fetch helper
async function fetchJson(path){
  try{
    const res = await fetch(path);
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }catch(e){
    console.error("fetchJson error:", e);
    return null;
  }
}

// focus-trap simple util for modal
function trapFocus(modalElement) {
  const focusable = modalElement.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  function keyHandler(e){
    if (e.key !== 'Tab') return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  modalElement.addEventListener('keydown', keyHandler);
  // return remover to detach when closing modal
  return () => modalElement.removeEventListener('keydown', keyHandler);
}

let removeTrap = null;

// ** Theme refresh helper **
// Apply base colors (using CSS variables) to key containers as inline styles.
// This ensures elements update immediately when CSS variables change (fixes stubborn panels).
function refreshThemeAppliedStyles() {
  const selectors = [
    'body', '.nav', '.hero', '.projects-header', '#projects', '.projects-grid',
    '.project-card', '.profile-card', '.modal-content', '.contact-grid', '.achievements'
  ];
  selectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      // apply only base properties - safe and updates with var().
      el.style.background = 'var(--card)';
      el.style.color = 'var(--text)';
      el.style.borderColor = 'var(--border)';
    });
  });
  // small forced repaint trick
  void document.body.offsetWidth;
}

// load projects with optional category
async function loadProjects(category = "all"){
  if(!container) return;
  container.innerHTML = "";
  showLoader();

  // small UX delay so loader is visible briefly
  await new Promise(r => setTimeout(r, 180));

  const filtered = projects.filter(p => category === "all" ? true : p.category === category);

  try {
    for(let i=0;i<filtered.length;i++){
      const p = filtered[i];
      const data = await fetchJson(p.path);
      if(!data){
        const err = document.createElement("div");
        err.className = "project-card";
        err.innerHTML = `<p style="color:#ff6b6b">Failed to load: ${p.path}</p>`;
        container.appendChild(err);
        continue;
      }

      const card = document.createElement("div");
      card.className = "project-card";
      card.style.animationDelay = `${i * 80}ms`;

      // card content
      card.innerHTML = `
        <h3 class="project-title">${data.project_name}</h3>
        <p class="project-desc">${data.description}</p>
        <p class="project-updated"><strong>Last Updated:</strong> ${data.last_updated || "—"}</p>
        <div class="card-actions">
          <button class="view-details">View Details</button>
          ${data.github_link ? `<a class="github-link" href="${data.github_link}" target="_blank" rel="noopener noreferrer">Repo</a>` : `<span class="no-link" style="color:var(--muted)">No repo</span>`}
        </div>
      `;

      // view details handler
      const viewBtn = card.querySelector(".view-details");
      viewBtn.addEventListener("click", () => {
        const visuals = (data.visuals || []).map(v => {
          const ext = v.split('.').pop().toLowerCase();
          // dynamic base path: projects/YourProject/
          const base = p.path.replace(/summary\.json$/, '');
          const path = `${base}visuals/${v}`;
          if(ext === "html") return `<iframe src="${path}" height="420" class="project-iframe" title="${v}"></iframe>`;
          return `<img src="${path}" alt="${v}" class="project-img" />`;
        }).join("");

        modalBody.innerHTML = `
          <h2 id="modal-title">${data.project_name}</h2>
          <p>${data.description}</p>
          <p><strong>Last Updated:</strong> ${data.last_updated || "—"}</p>
          ${data.key_insights ? `<p><strong>Key Insights:</strong> ${data.key_insights}</p>` : ''}
          <div class="project-visuals">${visuals}</div>
        `;

        modal.setAttribute("aria-hidden","false");
        modal.style.display = "block";
        document.body.style.overflow = "hidden";
        // focus trap
        if(removeTrap) removeTrap(); // remove old if any
        removeTrap = trapFocus(modal);
        // focus first actionable element inside modal
        const firstFocusable = modal.querySelector('button, [href], input, select, textarea');
        if(firstFocusable) firstFocusable.focus();
      });

      container.appendChild(card);
    }
  } catch (e) {
    console.error("Error in loadProjects:", e);
  } finally {
    hideLoader();
  }
}

// close modal utility
function closeModal(){
  if(!modal) return;
  modal.style.display = "none";
  modal.setAttribute("aria-hidden","true");
  modalBody.innerHTML = "";
  document.body.style.overflow = "";
  if(removeTrap) { removeTrap(); removeTrap = null; }
}

// theme init + toggle with improved handling and forced reflow + refresh helper
function initTheme(){
  const saved = localStorage.getItem("theme");
  const isLight = saved === "light";
  if(isLight) document.body.classList.add("light");
  updateThemeToggle();

  // ensure base inline styles are applied on init too
  refreshThemeAppliedStyles();

  if(themeToggle){
    themeToggle.addEventListener("click", ()=>{
      const nowLight = document.body.classList.toggle("light");
      localStorage.setItem("theme", nowLight ? "light" : "dark");
      updateThemeToggle();

      // Force a small reflow so all elements repaint correctly (fixes leftover dark panels)
      void document.body.offsetWidth;

      // Re-apply base inline styles so everything follows the CSS variables immediately.
      refreshThemeAppliedStyles();

      // Safety: run a short delayed re-apply for stubborn browsers (rare)
      setTimeout(refreshThemeAppliedStyles, 160);
    });
  }
}

function updateThemeToggle(){
  if(!themeToggle) return;
  const isLight = document.body.classList.contains("light");
  themeToggle.textContent = isLight ? "🌞" : "🌙";
  themeToggle.setAttribute("aria-pressed", isLight ? "true" : "false");
}

// filters init
function initFilters(){
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      loadProjects(btn.dataset.category);
      const projectsSection = document.getElementById("projects");
      if(projectsSection) window.scrollTo({ top: projectsSection.offsetTop - 80, behavior: "smooth" });
    });
  });

  if(openGalleryBtn){
    openGalleryBtn.addEventListener("click", ()=>{
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      const allBtn = document.querySelector('.filter-btn[data-category="all"]');
      if(allBtn) allBtn.classList.add("active");
      loadProjects("all");
      const projectsSection = document.getElementById("projects");
      if(projectsSection) window.scrollTo({ top: projectsSection.offsetTop - 80, behavior: "smooth" });
    });
  }
}

// modal events
if(closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
window.addEventListener("keydown", (e)=>{ if(e.key === "Escape") closeModal(); });
window.addEventListener("click", (e)=>{ if(e.target === modal) closeModal(); });

// init
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initFilters();
  loadProjects();
  // fallback hide loader in case of long blocking
  setTimeout(()=>{ hideLoader(); }, 4200);
});
