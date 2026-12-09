/* CONTROLLER (index page): wires Model <-> View and handles all interaction. */
import { FamilyModel } from "./model.js";
import { TreeView, renderStats, renderDrawer } from "./view.js";

const $ = id => document.getElementById(id);
const model = new FamilyModel(), view = new TreeView($("tree"));
const fields = ["q", "gender", "address", "status"];
let selected = null, zoom = 1;

const related = id => new Set([id, ...model.relatives(model.get(id)).map(r => r.id)]);
const refocus = hoverId => { const id = hoverId || selected; view.focus(id ? related(id) : null, selected); };
const setZoom = z => { zoom = Math.min(1.6, Math.max(0.4, z)); $("tree").style.zoom = zoom; };
const allBranches = () => $("tree").querySelectorAll("li");

function select(id) {
  selected = id;
  renderDrawer($("drawer"), model.get(id), model);
  $("drawer").classList.add("open");
  refocus();
  const c = $("tree").querySelector(`[data-id="${id}"]`);
  for (let li = c?.closest("li"); li; li = li.parentElement.closest("li")) li.classList.remove("collapsed");
  c?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
}
function closeDrawer() { selected = null; $("drawer").classList.remove("open"); refocus(); }
function applyFilters() {
  const f = Object.fromEntries(fields.map(i => [i, $(i).value]));
  view.highlight(model.filter(f), Object.values(f).some(Boolean));
}

model.load().then(() => {
  $("title").textContent = model.title;
  view.fillSelect("address", model.values("address"));
  view.render(model);
  renderStats($("stats"), model.stats());
  fields.forEach(i => $(i).addEventListener("input", applyFilters));
  $("reset").onclick = () => { fields.forEach(i => ($(i).value = "")); applyFilters(); closeDrawer(); };

  // click: toggle branch or select a member (instead of leaving the page)
  $("tree").addEventListener("click", e => {
    const tog = e.target.closest(".tog"), card = e.target.closest(".card");
    if (tog) tog.parentElement.classList.toggle("collapsed");
    else if (card) { e.preventDefault(); select(card.dataset.id); }
  });
  // hover: preview a person's immediate relatives
  $("tree").addEventListener("mouseover", e => { const c = e.target.closest(".card"); if (c) refocus(c.dataset.id); });
  $("tree").addEventListener("mouseout", e => { if (e.target.closest(".card")) refocus(); });

  $("drawer").addEventListener("click", e => {
    if (e.target.closest("#close")) closeDrawer();
    const chip = e.target.closest(".chip"); if (chip) select(chip.dataset.id);
  });
  document.addEventListener("keydown", e => e.key === "Escape" && closeDrawer());

  $("zin").onclick = () => setZoom(zoom + 0.1);
  $("zout").onclick = () => setZoom(zoom - 0.1);
  $("expand").onclick = () => allBranches().forEach(li => li.classList.remove("collapsed"));
  $("collapse").onclick = () => allBranches().forEach(li => li.querySelector(":scope > ul") && li.classList.add("collapsed"));

  // drag to pan, ctrl+wheel to zoom
  const main = document.querySelector("main"); let drag = null;
  main.addEventListener("mousedown", e => { if (!e.target.closest(".card,.tog")) { drag = { x: e.clientX, y: e.clientY, l: main.scrollLeft, t: window.scrollY }; main.classList.add("panning"); } });
  window.addEventListener("mousemove", e => { if (drag) { main.scrollLeft = drag.l - (e.clientX - drag.x); window.scrollTo(0, drag.t - (e.clientY - drag.y)); } });
  window.addEventListener("mouseup", () => { drag = null; main.classList.remove("panning"); });
  main.addEventListener("wheel", e => { if (e.ctrlKey) { e.preventDefault(); setZoom(zoom - e.deltaY * 0.002); } }, { passive: false });
}).catch(e => ($("tree").textContent = e.message));
