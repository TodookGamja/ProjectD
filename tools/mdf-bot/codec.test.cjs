const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const c = require('./codec.cjs');
const { DalmaruBot, committed } = require('./bot.cjs');
const A = '80000000-0000-0000-ffff-ffffffffffff';
test('waypoint list follows protocol34 split VarLong UUID and string collection', () => {
  const packet = c.join(c.vl(7), c.uuidVar(A), c.str('known'), c.vi(1), c.str('taepyeong'));
  assert.deepEqual(c.decode('waypoint_response', packet), { requestId: 7n, characterId: A, status: 'known', waypoints: ['taepyeong'] });
});
test('Java-compatible signed VarInt/VarLong golden byte sequences', () => {
  assert.equal(c.vi(34).toString('hex'), '22');
  assert.equal(c.vi(-1).toString('hex'), 'ffffffff0f');
  assert.equal(c.vl(-1).toString('hex'), 'ffffffffffffffffff01');
  assert.equal(c.vl(300).toString('hex'), 'ac02');
  for (const n of [0n, 127n, 128n, -1n, -(1n << 63n), (1n << 63n) - 1n]) assert.equal(new c.Reader(c.vl(n)).vl(), n);
});
test('UUID wire formats stay distinct and preserve sign bits', () => {
  assert.equal(c.uuid(A).toString('hex'), '8000000000000000ffffffffffffffff');
  assert.equal(c.uuidVar(A).toString('hex'), '80808080808080808001ffffffffffffffffff01');
  assert.equal(new c.Reader(c.uuid(A)).uuid(true), A);
  assert.equal(new c.Reader(c.uuidVar(A)).uuid(), A);
});
test('P4 character list consumes pendingDeletion for every character', () => {
  const row = name => c.join(c.uuidVar(A), c.vi(1), c.str(name), c.bool(true), c.bool(false));
  const data = c.decode('character_list_response', c.join(c.vl(1), c.str('OK'), c.vi(2), row('첫째'), row('둘째')));
  assert.equal(data.characters[1].name, '둘째'); assert.equal(data.characters[1].pendingDeletion, false);
});
test('Hello and HUD match P4 contract', () => {
  assert.deepEqual(c.decode('welcome', Buffer.from('23', 'hex')), { protocol: 35 });
  const hud = c.decode('p4_brazier_hud', c.join(c.vl(5), c.vi(1), c.vi(3), c.vi(80), c.str('STARTED'), c.str('WARNING'), c.vi(200), c.str('보스')));
  assert.equal(hud.remaining, 80); assert.equal(hud.bosses, '보스');
  const source = fs.readFileSync(path.join(__dirname, '../../server-project/src/main/java/kr/dalmaru/network/DalmaruNetworking.java'), 'utf8');
  assert.match(source, /PROTOCOL_VERSION = 35/);
});
test('bad/truncated/overlong network input is rejected', () => {
  assert.throws(() => new c.Reader(Buffer.from([0x80])).vl(), /Truncated/);
  assert.throws(() => new c.Reader(Buffer.alloc(11, 0x80)).vl(), /Overlong/);
  assert.throws(() => new c.Reader(Buffer.from('ffffffff7f', 'hex')).vi(), /overflow/);
  assert.throws(() => new c.Reader(c.vi(-1)).str(), /length/);
  assert.throws(() => c.decode('welcome', Buffer.from([34, 0])), /trailing/);
  assert.throws(() => c.uuid('not-a-uuid'));
});
test('fixed UUID request context and final journal receipt decoding', () => {
  const ctx = c.decode('request_context', c.join(c.vl(300), c.uuid(A)));
  assert.equal(ctx.generation, 300n); assert.equal(ctx.characterId, A);
  const receipt = c.decode('operation_receipt', c.join(c.vl(10), c.uuid(A), c.uuid(A), c.str('confirmed'), c.str('{"claimed":true}'), c.bool(false)));
  assert.equal(receipt.state, 'confirmed'); assert.equal(receipt.operationId, A);
});
test('only approved fresh accounts; no game connection on construction', () => {
  assert.throws(() => new DalmaruBot('M8Oscar_8bcc51'));
  const bot = new DalmaruBot('P4BotA_1020'); assert.equal(bot.bot, null);
});
test('requests correlate ID rather than accepting unrelated responses', async () => {
  const bot = new DalmaruBot('P4BotA_1020');
  bot.send = (channel, bytes) => {
    const id = new c.Reader(bytes).vl();
    bot.event('p4_state', { requestId: id - 1n, status: 'STALE' });
    bot.event('p4_state', { requestId: id, status: 'ROSTER' });
  };
  assert.equal((await bot.p4('party_menu')).status, 'ROSTER');
});
test('new character uses server slot 1, not the legacy bot slot 0', async () => {
  const bot = new DalmaruBot('P4BotA_1020');
  bot.send = (channel, bytes) => {
    const r = new c.Reader(bytes), id = r.vl(); assert.equal(r.vi(), 1);
    assert.equal(r.str(), bot.name); r.end(); bot.event('character_create_response', { requestId: id, accepted: true });
  };
  assert((await bot.create()).accepted);
});
test('no early revive and no unsupported raw party action', async () => {
  const bot = new DalmaruBot('P4BotA_1020');
  assert.throws(() => bot.revive(), /not allowed/);
  assert.throws(() => bot.p4('raw_console'), /Unsupported/);
  await assert.rejects(bot.brazier('start_brazier', { x: 1.5, y: 2, z: 3 }));
});
test('journal receipt uses actual ClientRequestState terminal states', () => {
  assert(committed({ state: 'pending_recovery', eventId: A }));
  assert(committed({ state: 'completed', eventId: A }));
  assert(!committed({ state: 'accepted', eventId: A }));
  assert(!committed({ state: 'pending_recovery', eventId: '00000000-0000-0000-0000-000000000000' }));
});
test('normal Lv15 stat allocation uses 70 single-point requests and resumes safely', async () => {
  const bot = new DalmaruBot('P4BotA_1020');
  bot.state.character_profile_response = { profile: { level: 15, points: 69, strength: 1, dexterity: 0, arcana: 0, vitality: 0, spirit: 0, profession: '' } };
  let calls = 0;
  bot.operation = async (name, body) => {
    assert.equal(name, 'invest_stat'); assert.equal(body.amount, 1); calls++;
    const p = bot.state.character_profile_response.profile;
    p[body.statId === 0 ? 'strength' : 'vitality']++; p.points--;
    return { state: 'pending_recovery', eventId: A };
  };
  const profile = await bot.configureStats();
  assert.equal(calls, 69); assert.equal(profile.points, 0); assert.equal(profile.strength, 35); assert.equal(profile.vitality, 35);
  await bot.configureStats(); assert.equal(calls, 69);
});
test('combat tick uses real Vec3 raycast direction and catches callback errors', async () => {
  const { Vec3 } = require('./dependencies.cjs')('vec3');
  const bot = new DalmaruBot('P4BotA_1020'); let hits = 0;
  // Continuous distant telegraphs must not disable attacks from a safe position.
  for (const p of [{ x: 20, z: 20 }, { x: 22, z: 20 }, { x: 22, z: 22 }, { x: 20, z: 22 }]) bot.hazards.add('flame', p, Date.now());
  const target = { id: 1, name: 'husk', position: new Vec3(2, 101, 0), height: 1.8 };
  bot.bot = { entity: { position: new Vec3(0, 101, 0), height: 1.8 }, health: 40,
    clearControlStates() {}, setControlState() {}, nearestEntity: predicate => predicate(target) ? target : null,
    pathfinder: { setGoal() {} }, lookAt: async () => {}, attack: () => { hits++; }, world: { raycast: (eye, direction) => { assert(Math.abs(direction.norm() - 1) < 1e-6); return null; } } };
  bot.send = () => {};
  bot.fight(); await new Promise(resolve => setTimeout(resolve, 150)); bot.stop();
  assert.equal(hits, 1); assert(!bot.state.error);
});
test('walking sends boolean controls when collision flags are absent', async () => {
  const { Vec3 } = require('./dependencies.cjs')('vec3');
  const bot = new DalmaruBot('P4BotB_1020');
  bot.bot = { entity: { position: new Vec3(0, 64, 0), height: 1.8 }, health: 40,
    clearControlStates() {}, lookAt: async () => {},
    setControlState(key, value) { assert.equal(typeof value, 'boolean'); if (key === 'forward') this.entity.position.x = 2; } };
  await bot.move(2, 0, 1000);
  assert.equal(bot.state.arrived.x, 2);
});

test('combat crosses the open gate centre when a mob goal occupies iron bars', async () => {
  const { Vec3 } = require('./dependencies.cjs')('vec3');
  const bot = new DalmaruBot('P4BotB_1020');
  const target = { id: 1, position: new Vec3(-3.3, 101, 45.86), height: 1.95 };
  const goals = [];
  bot.bot = { entity: { position: new Vec3(-3, 101, 45.1), height: 1.8 }, health: 40,
    world: { raycast: () => ({ name: 'iron_bars' }) }, blockAt: () => ({ name: 'air' }),
    nearestEntity: () => target, pathfinder: { setGoal(goal) { if (goal) goals.push(goal); } },
    clearControlStates() {}, setControlState() {}, lookAt: async () => {}, attack() { assert.fail('Cannot attack through iron bars'); } };
  bot.send = () => {};
  bot.fight(false, { x: .5, y: 101, z: .5 });
  await new Promise(resolve => setTimeout(resolve, 150)); bot.stop();
  assert(!bot.state.error);
  assert.equal(goals[0].constructor.name, 'GoalBlock');
  assert.equal(goals[0].x, 0); assert.equal(goals[0].z, 47);
});
test('protocol 35 profile, combat resource and run difficulty fields decode', () => {
  const id = '00000000-0000-4000-8000-000000000001';
  const profile = c.join(c.vi(15), c.vl(10), c.vi(2), c.vi(1), c.vi(2), c.vi(3), c.vi(4), c.vi(5), c.bool(true), c.vi(6), c.str('WARRIOR'), c.str('GUARD'), c.bool(true), c.bool(false), c.bool(false), c.bool(true), c.vl(9));
  const p = c.decode('character_profile_response', c.join(c.uuidVar(id), profile)).profile;
  assert.equal(p.branch, 'GUARD'); assert.equal(p.advance30, true); assert.equal(p.rogueReset, true); assert.equal(p.revision, 9n);
  const slots = Array.from({ length: 5 }, (_, i) => c.join(c.vi(i), c.str('s' + i)));
  const combat = c.decode('combat_state_response', c.join(c.vi(10), c.vi(20), c.bool(true), c.bool(false), c.vi(5), ...slots, c.vi(2), c.vi(3), c.str('FORCE'), c.vi(7), c.vi(8)));
  assert.equal(combat.resourceKind, 'FORCE'); assert.equal(combat.resourceCurrent, 7); assert.equal(combat.resourceMaximum, 8);
  const run = c.decode('run_response', c.join(c.vl(1), c.bool(true), c.uuidVar(id), c.vi(1), c.vi(1), c.str('READY'), c.str('OK'), c.str('TRAINING')));
  assert.equal(run.difficulty, 'TRAINING');
});
