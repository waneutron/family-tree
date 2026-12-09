/* MODEL: loads JSON and answers relationship questions. No DOM code here. */
export class FamilyModel {
  async load(url = "data/people.json") {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Cannot load " + url);
    const data = await res.json();
    this.title = data.title;
    this.people = data.people;
    this.byId = new Map(this.people.map(p => [p.id, p]));
    return this;
  }
  get(id) { return this.byId.get(id) || null; }
  father(p) { return this.get(p.fatherId); }
  mother(p) { return this.get(p.motherId); }
  spouses(p) { return p.spouses.map(s => ({ person: this.get(s.id), status: s.status })); }
  children(p) {
    const ids = new Set([p.id, ...p.spouses.map(s => s.id)]);
    return this.people.filter(c => ids.has(c.fatherId) || ids.has(c.motherId));
  }
  siblings(p) {
    return this.people.filter(o => o.id !== p.id &&
      ((p.fatherId && o.fatherId === p.fatherId) || (p.motherId && o.motherId === p.motherId)));
  }
  roots() { return this.people.filter(p => !p.isInLaw && !p.fatherId && !p.motherId); }
  age(p) {
    const end = p.dateOfDeath ? new Date(p.dateOfDeath) : new Date();
    return Math.floor((end - new Date(p.dob)) / 31557600000);
  }
  isAlive(p) { return !p.dateOfDeath; }
  stats() {
    const g = p => { const a = [this.father(p), this.mother(p)].filter(Boolean).map(g); return a.length ? 1 + Math.max(...a) : 0; };
    const living = this.people.filter(p => this.isAlive(p)).length;
    return { Members: this.people.length, Generations: Math.max(...this.people.map(g)) + 1, Living: living, Remembered: this.people.length - living, Places: this.values("address").length };
  }
  relatives(p) { return [this.father(p), this.mother(p), ...this.spouses(p).map(s => s.person), ...this.children(p), ...this.siblings(p)].filter(Boolean); }
  values(key) { return [...new Set(this.people.map(p => p[key]).filter(Boolean))].sort(); }
  /* returns Set of ids matching all active filters */
  filter({ q = "", gender = "", address = "", status = "" }) {
    q = q.trim().toLowerCase();
    return new Set(this.people.filter(p =>
      (!q || (p.name + " " + p.profession).toLowerCase().includes(q)) &&
      (!gender || p.gender === gender) &&
      (!address || p.address === address) &&
      (!status || (status === "alive") === this.isAlive(p))
    ).map(p => p.id));
  }
}
