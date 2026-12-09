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
        ${kids.length ? `<ul>${kids.map(node).join("")}</ul>` : ""}</li>`;
    };
    this.root.innerHTML = `<ul>${model.roots().map(node).join("")}</ul>`;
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
