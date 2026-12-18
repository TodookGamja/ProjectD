const test = require('node:test');
const assert = require('node:assert/strict');
const { Hazards, hull, contains } = require('./hazards.cjs');
test('actual particle outlines produce a safe reachable destination and expire', () => {
  const h = new Hazards();
  for (let i = 0; i < 32; i++) h.add('soul_fire_flame', { x: 5 * Math.cos(i * Math.PI / 16), z: 5 * Math.sin(i * Math.PI / 16) }, 0);
  const goal = h.escape({ x: 0, z: 0 }, 50, p => p.x > -1);
  assert(goal && Math.hypot(goal.x, goal.z) > 5.5);
  assert(!contains(h.active(50)[0].poly, goal));
  assert.equal(h.active(1800).length, 0);
});
test('rotated spear band and sector hull keep their safe sides', () => {
  const band = hull([{ x: -1, z: 1 }, { x: 1, z: -1 }, { x: 13, z: 11 }, { x: 11, z: 13 }]);
  assert(contains(band, { x: 6, z: 6 }));
  assert(!contains(band, { x: 3, z: 7 }));
  const wedge = hull([{ x: 0, z: 0 }, { x: 6, z: -3 }, { x: 7, z: 0 }, { x: 6, z: 3 }]);
  assert(contains(wedge, { x: 4, z: 0 }));
  assert(!contains(wedge, { x: -2, z: 0 }));
});
