const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
const ITSON_ID = "228536";

const qs = (s) => document.querySelector(s);
const qsa = (s) => Array.from(document.querySelectorAll(s));
const strip = (s) =>
  (s == null ? "" : String(s)).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (m) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        m
      ])
  );
const setMsg = (t, ok = false) => {
  const el = qs("#msg");
  if (el) {
    el.textContent = strip(t || "");
    el.style.color = ok ? "#22c55e" : "#94a3b8";
  }
};

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.projects)) return data.projects;
  return [];
}

function renderProjects(list) {
  const grid = qs("#grid");
  grid.innerHTML = "";
  if (!list.length) {
    const d = document.createElement("div");
    d.className = "card";
    d.innerHTML = `<h3>Sin proyectos</h3><p>Agrega proyectos en tu backoffice y marca como publicos.</p>`;
    grid.appendChild(d);
    return;
  }
  list.forEach((p) => {
    const techs = Array.isArray(p.technologies) ? p.technologies : [];
    const imgs = Array.isArray(p.images) ? p.images : [];
    const img0 = imgs[0] || "https://picsum.photos/seed/port/1200/675";
    const card = document.createElement("article");
    card.className = "card";
    card.setAttribute("data-aos", "fade-up");
    card.innerHTML = `
      <figure class="fig"><img src="${escapeHtml(
        img0
      )}" alt="preview de proyecto" loading="lazy" width="1200" height="675" onerror="this.src='https://picsum.photos/seed/fallback/1200/675'"></figure>
      <h3>${escapeHtml(p.title || "Proyecto")}</h3>
      <p>${escapeHtml(p.description || "")}</p>
      <div class="badges">${techs
        .map((t) => `<span class="badge">${escapeHtml(t)}</span>`)
        .join("")}</div>
      <div class="meta">${
        p.repository
          ? `<a href="${escapeHtml(
              p.repository
            )}" target="_blank" rel="noopener noreferrer">Repositorio</a>`
          : ""
      }</div>
    `;
    grid.appendChild(card);
  });
  if (window.AOS) AOS.refreshHard();
}

async function fetchPublicProjects(itsonId) {
  const res = await fetch(`${API_BASE}/publicProjects/${itsonId}`);
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    const msg =
      data && (data.message || data.error)
        ? data.message || data.error
        : "No se pudo cargar";
    throw new Error(strip(msg));
  }
  return normalizeList(data);
}

function applyFilter(list, term) {
  if (!term) return list;
  const q = term.toLowerCase();
  return list.filter((p) => {
    const t = (p.title || "").toLowerCase();
    const d = (p.description || "").toLowerCase();
    const te = (
      Array.isArray(p.technologies) ? p.technologies.join(" ") : ""
    ).toLowerCase();
    return t.includes(q) || d.includes(q) || te.includes(q);
  });
}

async function loadFlow() {
  setMsg("Cargando proyectos...");
  try {
    const list = await fetchPublicProjects(ITSON_ID);
    window.__list = list;
    renderProjects(list);
    setMsg(`Cargados ${list.length} proyectos`, true);
  } catch (err) {
    qs("#grid").innerHTML = "";
    setMsg(err.message);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (window.AOS)
    AOS.init({ once: true, offset: 12, duration: 450, easing: "ease-out" });
  qs("#search").addEventListener("input", (e) => {
    const term = e.target.value.trim();
    const base = window.__list || [];
    renderProjects(applyFilter(base, term));
  });
  loadFlow();
});
