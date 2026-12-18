const assert = require('node:assert/strict');
const cross = (a, b, c) => (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);
function hull(points) {
  const sorted = [...new Map(points.map(p => [p.x.toFixed(3) + '/' + p.z.toFixed(3), p])).values()]
    .sort((a, b) => a.x - b.x || a.z - b.z);
  if (sorted.length < 3) return [];
  const half = list => {
    const out = [];
    for (const p of list) {
      while (out.length > 1 && cross(out.at(-2), out.at(-1), p) <= 0) out.pop();
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return half(sorted).concat(half([...sorted].reverse()));
}
function contains(poly, p, margin = .65) {
  if (poly.length < 3) return false;
  let inside = true;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    if (cross(a, b, p) < 0) inside = false;
    const dx = b.x - a.x, dz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)));
    if (Math.hypot(p.x - a.x - t * dx, p.z - a.z - t * dz) < margin) return true;
  }
  return inside;
}
class Hazards {
  constructor() { this.groups = new Map(); }
  add(name, position, now) {
    assert(Number.isFinite(position.x) && Number.isFinite(position.z));
    let group = this.groups.get(name);
    if (!group || now - group.started > 1900) {
      group = { started: now, points: [], poly: [] };
      this.groups.set(name, group);
    }
    if (group.points.length < 800) {
      group.points.push({ x: position.x, z: position.z });
      group.dirty = true;
    }
  }
  active(now) {
    for (const [name, g] of this.groups) {
      if (now - g.started > 1750) { this.groups.delete(name); continue; }
      if (g.dirty) { g.poly = hull(g.points); g.dirty = false; }
    }
    return [...this.groups.values()].filter(g => g.poly.length >= 3);
  }
  escape(position, now, walkable) {
    const groups = this.active(now);
    if (!groups.some(g => contains(g.poly, position))) return null;
    for (let radius = 1; radius <= 9; radius += .5) {
      for (let i = 0; i < 24; i++) {
        const angle = i * Math.PI / 12;
        const p = { x: position.x + Math.cos(angle) * radius, z: position.z + Math.sin(angle) * radius };
        if (groups.some(g => contains(g.poly, p)) || !walkable(p)) continue;
        let clear = true;
        for (let d = .5; d < radius; d += .5) {
          if (!walkable({ x: position.x + Math.cos(angle) * d, z: position.z + Math.sin(angle) * d })) { clear = false; break; }
        }
        if (clear) return p;
      }
    }
    return null;
  }
}
module.exports = { Hazards, hull, contains };
