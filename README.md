# 🌳 Family Heritage Tree: A JSON-Driven Web App with Vanilla JavaScript and MVC

**Course:** ITT588 · **Lab Work 4** · **Author:** MUHAMMAD SYAZWAN 2026124393
**Live demo:** _https://your-username.github.io/family-tree/_ (enable GitHub Pages)

> Replace the placeholder names, links and screenshots below with your own before submitting.

## 1. Introduction

This lab builds a front-end application that reads a family heritage dataset from a JSON file and shows members and their relationships (parents, spouses, children, siblings) dynamically in the browser. It uses plain HTML, CSS and JavaScript (ES modules) organised with the **MVC** pattern, and no framework or build step.

### Objectives covered

| Objective | Where it is met |
|---|---|
| Retrieve and process family data from JSON | `fetch()` in `js/model.js` |
| Display members and relationships dynamically | `js/view.js` builds the tree and profile pages |
| Visualise parents, spouses and children | Nested tree with ♥ couple links, plus profile page |
| Filtering and navigation | Search, gender, address and alive/deceased filters; click a card to open a profile |

## 2. Dataset

The JSON follows the structure of the sample `people.json` provided in the lab (a `title` plus a `people` array). Each person has:

```json
{
  "id": "p3",
  "name": "Hassan Rahman",
  "gender": "male",
  "photo": "",
  "phone": "",
  "address": "Melaka",
  "dob": "1968-01-15",
  "dateOfDeath": "",
  "profession": "Teacher",
  "bloodGroup": "O+",
  "fatherId": "p1",
  "motherId": "p2",
  "spouses": [{ "id": "p4", "status": "married" }],
  "isInLaw": false
}
```

Relationships are stored as **ids**, not nested objects. Parents come from `fatherId`/`motherId`, children and siblings are derived by lookup, and `isInLaw` tells the tree which people are bloodline roots. The file in `data/people.json` has 9 members across 3 generations; swap in your own family.

## 3. Architecture (MVC)

```
family-tree/
├── index.html          # Page 1: interactive tree + filters
├── person.html         # Page 2: member profile + relatives
├── css/style.css
├── data/people.json    # Dataset
└── js/
    ├── model.js        # M: load JSON, relationships, filtering
    ├── view.js         # V: DOM/HTML rendering only
    ├── controller.js   # C: tree page, wires events
    └── profile.js      # C: profile page, reads ?id=
```

| Layer | Responsibility | Key functions |
|---|---|---|
| **Model** | Data and rules, no DOM | `load()`, `children()`, `siblings()`, `spouses()`, `roots()`, `filter()` |
| **View** | Turns data into HTML | `TreeView.render()`, `highlight()`, `renderProfile()` |
| **Controller** | Connects user input to model and view | `applyFilters()`, URL `?id=` handling |

### Core logic

**Finding children.** A child belongs to a person if either parent id matches the person or any of their spouses:

```js
children(p) {
  const ids = new Set([p.id, ...p.spouses.map(s => s.id)]);
  return this.people.filter(c => ids.has(c.fatherId) || ids.has(c.motherId));
}
```

**Building the tree.** `TreeView.render()` starts at the roots (non-in-law people with no parents) and recursively draws each couple with their children as a nested `<ul>`. A `seen` set stops anyone appearing twice. CSS pseudo-elements (`::before`/`::after`) draw the connector lines.

**Filtering.** `model.filter()` returns the set of matching ids. The view dims everyone else and outlines matches in gold, so the tree structure stays visible instead of disappearing.

## 4. Features

- 🌳 Hierarchical tree with spouse pairing (♥) and generations
- 🔎 Live search by name or profession
- 🎛️ Filters: gender, address, alive/deceased, with a match counter and reset button
- 🔗 Click any card for a **profile page** showing details, parents, spouse(s), children and siblings
- 🎨 Blue/pink borders by gender, greyed cards with ✝ for deceased members
- 🌗 Automatic light and dark mode, responsive horizontal scroll for wide trees

## 5. Screenshots

| Tree page | Filter | Profile page |
|---|---|---|
| ![tree](screenshots/tree.png) | ![filter](screenshots/filter.png) | ![profile](screenshots/profile.png) |

_Add your own screenshots to a `screenshots/` folder._

## 6. How to run

`fetch()` cannot read local files via `file://`, so serve the folder over HTTP:

```bash
git clone https://github.com/your-username/family-tree.git
cd family-tree
python3 -m http.server 8000      # or: npx serve
# open http://localhost:8000
```

To publish: **Settings → Pages → Deploy from branch → main / root**.

## 7. Customising with your own family

1. Edit `data/people.json`. Give each person a unique `id`.
2. Set `fatherId` and `motherId` for children, and add both partners to each other's `spouses`.
3. Mark partners who married into the family with `"isInLaw": true`.
4. Optionally put an image path in `photo`.

## 8. Reflection

- Storing relationships by id keeps the JSON flat and avoids duplication, at the cost of lookups, which the Model hides from the rest of the app.
- Separating Model, View and Controller meant the filter logic and the tree drawing could change independently.
- **Limitations:** one marriage chain per branch is drawn in the tree; multiple marriages with children from each are listed, but complex remarriage layouts would need a graph layout library such as D3.
- **Future work:** photos, timeline view, export to PDF, and an add-member form.

## 9. References

- Sample dataset: <https://github.com/geoseiden/Family-Tree/blob/main/public/data/people.json>
- MDN: [Fetch API](https://developer.mozilla.org/docs/Web/API/Fetch_API), [JavaScript modules](https://developer.mozilla.org/docs/Web/JavaScript/Guide/Modules)
