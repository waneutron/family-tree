/* VIEW: builds DOM only. */
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const card = (p, m) => `
  <a class="card ${p.gender} ${m.isAlive(p) ? "" : "deceased"}" data-id="${p.id}" href="person.html?id=${p.id}">
    <span class="avatar">${p.photo ? `<img src="${esc(p.photo)}" alt="">` : esc(p.name[0])}</span>
    <strong>${esc(p.name)}</strong>
    <small>${esc(p.profession)} · ${m.age(p)} yrs${m.isAlive(p) ? "" : " ✝"}</small>
  </a>`;

export class TreeView {
  constructor(root) { this.root = root; }
  fillSelect(id, values) {
    document.getElementById(id).insertAdjacentHTML("beforeend", values.map(v => `<option>${esc(v)}</option>`).join(""));
  }
  render(model) {
    const seen = new Set();
    const node = p => {
      seen.add(p.id);
      const sp = model.spouses(p).map(s => s.person).filter(Boolean);
      sp.forEach(s => seen.add(s.id));
      const kids = model.children(p).filter(c => !seen.has(c.id));
      kids.forEach(k => seen.add(k.id));
      return `<li><div class="couple">${card(p, model)}${sp.map(s => `<span class="heart">♥</span>${card(s, model)}`).join("")}</div>
        ${kids.length ? `<button class="tog" title="Collapse / expand branch"></button><ul>${kids.map(node).join("")}</ul>` : ""}</li>`;
    };
    this.root.innerHTML = `<ul>${model.roots().map(node).join("")}</ul>`;
  }
  focus(ids, selId) {
    this.root.querySelectorAll(".card").forEach(c => {
      c.classList.toggle("fade", !!ids && !ids.has(c.dataset.id));
      c.classList.toggle("rel", !!ids && ids.has(c.dataset.id));
      c.classList.toggle("sel", c.dataset.id === selId);
    });
  }
  highlight(ids, active) {
    this.root.querySelectorAll(".card").forEach(c => {
      c.classList.toggle("dim", active && !ids.has(c.dataset.id));
      c.classList.toggle("hit", active && ids.has(c.dataset.id));
    });
    document.getElementById("count").textContent = active ? `${ids.size} match(es)` : "";
  }
}

export function renderProfile(root, p, m) {
  const list = (title, arr) => `<h3>${title}</h3><div class="row">${arr.length ? arr.map(x => card(x, m)).join("") : "<em>None recorded</em>"}</div>`;
  root.innerHTML = `
    <section class="profile ${p.gender}">
      <span class="avatar big">${esc(p.name[0])}</span>
      <h2>${esc(p.name)}</h2>
      <dl>
        <dt>Born</dt><dd>${esc(p.dob)}</dd>
        <dt>Status</dt><dd>${m.isAlive(p) ? "Alive, age " + m.age(p) : "Died " + esc(p.dateOfDeath) + " (aged " + m.age(p) + ")"}</dd>
        <dt>Profession</dt><dd>${esc(p.profession)}</dd>
        <dt>Address</dt><dd>${esc(p.address)}</dd>
        <dt>Blood group</dt><dd>${esc(p.bloodGroup)}</dd>
        <dt>Phone</dt><dd>${esc(p.phone) || "—"}</dd>
      </dl>
    </section>
    ${list("Parents", [m.father(p), m.mother(p)].filter(Boolean))}
    ${list("Spouse(s)", m.spouses(p).map(s => s.person).filter(Boolean))}
    ${list("Children", m.children(p))}
    ${list("Siblings", m.siblings(p))}`;
}

export function renderStats(el, s) {
  el.innerHTML = Object.entries(s).map(([k, n]) => `<div><b>${n}</b><span>${k}</span></div>`).join("");
}

export function renderDrawer(el, p, m) {
  const chip = x => `<button class="chip ${x.gender}" data-id="${x.id}">${esc(x.name)}</button>`;
  const sec = (t, a) => a.length ? `<h4>${t}</h4><div class="chips">${a.map(chip).join("")}</div>` : "";
  el.innerHTML = `<button class="x" id="close" aria-label="Close">✕</button>
    <div class="dhead ${p.gender}"><span class="avatar big">${esc(p.name[0])}</span><h2>${esc(p.name)}</h2>
    <p class="sub">${esc(p.profession)} · ${m.isAlive(p) ? "age " + m.age(p) : "died aged " + m.age(p) + " ✝"}</p></div>
    <dl><dt>Born</dt><dd>${esc(p.dob)}</dd><dt>Place</dt><dd>${esc(p.address)}</dd><dt>Blood</dt><dd>${esc(p.bloodGroup)}</dd></dl>
    ${sec("Parents", [m.father(p), m.mother(p)].filter(Boolean))}${sec("Spouse", m.spouses(p).map(s => s.person).filter(Boolean))}
    ${sec("Children", m.children(p))}${sec("Siblings", m.siblings(p))}
    <a class="full" href="person.html?id=${p.id}">Open full profile →</a>`;
}
