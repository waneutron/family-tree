/* CONTROLLER (person page): reads ?id= and renders that member with relatives. */
import { FamilyModel } from "./model.js";
import { renderProfile } from "./view.js";
const id = new URLSearchParams(location.search).get("id");
new FamilyModel().load().then(m => {
  const p = m.get(id);
  const root = document.getElementById("profile");
  if (!p) return (root.textContent = "Member not found.");
  document.title = p.name;
  renderProfile(root, p, m);
});
