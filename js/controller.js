/* CONTROLLER (index page): wires Model <-> View and handles user input. */
import { FamilyModel } from "./model.js";
import { TreeView } from "./view.js";

const model = new FamilyModel();
const view = new TreeView(document.getElementById("tree"));
const ids = ["q", "gender", "address", "status"];

function applyFilters() {
  const f = Object.fromEntries(ids.map(i => [i, document.getElementById(i).value]));
  view.highlight(model.filter(f), Object.values(f).some(Boolean));
}

model.load().then(() => {
  document.getElementById("title").textContent = model.title;
  view.fillSelect("address", model.values("address"));
  view.render(model);
  ids.forEach(i => document.getElementById(i).addEventListener("input", applyFilters));
  document.getElementById("reset").addEventListener("click", () => {
    ids.forEach(i => (document.getElementById(i).value = ""));
    applyFilters();
  });
}).catch(e => (document.getElementById("tree").textContent = e.message));
