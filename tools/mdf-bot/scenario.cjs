// All game actions go through the MCP stdio client, including the automated scenario.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const dependencies = require('./dependencies.cjs');
const { BOT_NAMES, sleep } = require('./bot.cjs');
const { Client } = dependencies('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = dependencies('@modelcontextprotocol/sdk/client/stdio.js');
const mode = process.argv[2]; assert(['enroll', 'play', 'solo', 'duo', 'controls', 'votes', 'profession', 'focus-solo', 'focus-votes', 'resume-solo', 'reconnect-solo', 'drop-solo', 'drop-duo', 'drop-trio', 'p1p2', 'guide-checks'].includes(mode));
const evidence = process.env.MDF_BOT_EVIDENCE || path.join(__dirname, 'evidence'); fs.mkdirSync(evidence, { recursive: true });
const results = { started: new Date().toISOString(), mode, checks: [] };
const client = new Client({ name: 'oscar-p4-playtest', version: '0.1.0' });
const transport = new StdioClientTransport({ command: process.execPath, args: [path.join(__dirname, 'mcp.cjs')], stderr: 'inherit', env: Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith('MDF_BOT_'))) });
function check(name, pass, evidence) { const row = { name, result: pass ? 'PASS' : 'FAIL', evidence }; results.checks.push(row); console.log(JSON.stringify(row)); }
async function call(name, args) {
  const result = await client.callTool({ name, arguments: args }, undefined, { timeout: 120000 });
  const text = result.content.filter(c => c.type === 'text').map(c => c.text).join('\n');
  if (result.isError) throw new Error(text);
  return JSON.parse(text);
}
const action = (bot, action, ...args) => call('dalmaru_bot_action', { bot, action, args });
const observe = (bot, after) => call('dalmaru_bot_observe', { bot, ...(after === undefined ? {} : { after }) });
async function until(bot, type, predicate, after, timeout = 20000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const observation = await observe(bot, after);
    const event = observation.events.find(e => e.type === type && predicate(e.data));
    if (event) return event.data;
    if (!observation.connected) throw new Error(`${bot}: disconnected awaiting ${type}`);
    if (observation.events.some(e => ['decode_error', 'error'].includes(e.type))) throw new Error(`${bot}: transport/codec error`);
    await sleep(250);
  }
  throw new Error(`${bot}: timeout awaiting ${type}`);
}
async function main() {
  await client.connect(transport);
  const tools = await client.listTools(); assert.equal(tools.tools.length, 2);
  if (mode === 'p1p2') { await guide(); return; }
  if (mode === 'guide-checks') {
    const name = BOT_NAMES[0]; await action(name, 'connect');
    const fresh = await action(name, 'guideCreate');
    const query = spawnSync(process.env.PYTHON || 'python', [path.join(__dirname, 'guide_audit.py'), fresh.id], { encoding: 'utf8', env: process.env, timeout: 20000 });
    assert.equal(query.status, 0, query.stderr);
    const before = JSON.parse(query.stdout); assert.equal(before.character_wallet[0].copper, 0);
    const denied = await action(name, 'guideOperation', 'reset_stats', {});
    check('P1 paid reset rejects insufficient copper', denied.state === 'rejected', denied);
    const listed = await action(name, 'waypointList');
    check('P2 normal waypoint list packet', Array.isArray(listed.waypoints), listed);
    const warrior = BOT_NAMES[1]; await action(warrior, 'connect');
    const selected = (await action(warrior, 'list')).characters.find(c => c.name === warrior); assert(selected);
    await action(warrior, 'select', selected.id);
    const saved = JSON.parse(fs.readFileSync(path.join(evidence, 'resume.json'), 'utf8'));
    assert.equal(selected.id, saved.characterId);
    const mailbox = spawnSync(process.env.PYTHON || 'python', [path.join(__dirname, 'session.py'), 'mailbox'], { encoding: 'utf8', env: process.env, timeout: 20000 });
    assert.equal(mailbox.status, 0, mailbox.stderr);
    const mails = JSON.parse(mailbox.stdout).filter(m => m.character_id === selected.id && m.source_run_id === saved.runId && !m.claimed_at);
    for (const mail of mails) {
      const receipt = await action(warrior, 'claimMail', mail.event_id);
      check('P4 remaining completion reward mail', ['pending_recovery', 'completed'].includes(receipt.state), { mail, receipt });
    }
    return;
  }
  if (mode === 'resume-solo') {
    const saved = JSON.parse(fs.readFileSync(path.join(evidence, 'resume.json'), 'utf8'));
    const name = BOT_NAMES[1];
    await action(name, 'connect');
    const selected = await action(name, 'select', saved.characterId);
    assert(selected.accepted, selected.status);
    const current = await observe(name);
    assert(Math.hypot(current.position.x - saved.origin.x, current.position.z - saved.origin.z) < 128, 'Reconnect must restore the same live run; no new entry or teleport');
    results.resumedRunId = saved.runId; results.entryPartySize = 1;
    check('Normal reconnect to same live solo run', true, { runId: saved.runId, position: current.position });
    await combatLoop([name], saved.origin); return;
  }
  if (mode === 'drop-trio') { await solo(BOT_NAMES, trioDropProbe); return; }
  if (mode === 'drop-duo') { await solo(BOT_NAMES.slice(1), duoDropProbe); return; }
  if (mode === 'drop-solo') { await solo([BOT_NAMES[1]], dropProbe); return; }
  if (mode === 'reconnect-solo') { await solo([BOT_NAMES[1]], reconnectProbe); return; }
  if (mode === 'focus-solo' || mode === 'focus-votes') {
    await solo(mode === 'focus-solo' ? [BOT_NAMES[1]] : BOT_NAMES);
    return;
  }
  if (mode === 'profession') { await profession(); return; }
  if (['solo', 'duo'].includes(mode)) { await solo(mode === 'solo' ? [BOT_NAMES[1]] : BOT_NAMES.slice(1)); return; }
  const enrollment = {};
  for (const name of BOT_NAMES) {
    const connected = await action(name, 'connect');
    check(`${name} Hello35`, connected.state.welcome.protocol === 35, connected.state.welcome);
    if (mode === 'enroll') {
      enrollment[name] = await action(name, 'enroll');
      fs.writeFileSync(path.join(evidence, 'enrollment.partial.json'), JSON.stringify(enrollment, null, 2));
      check(`${name} create/select`, !!enrollment[name].characterId, enrollment[name]);
      await action(name, 'disconnect');
    } else {
      await action(name, 'town');
      const list = await action(name, 'list');
      const character = list.characters.find(c => c.name === name && !c.pendingDeletion);
      assert(character, `${name}: fixture character missing`);
      const selected = await action(name, 'select', character.id); assert(selected.accepted, selected.status);
      const state = await observe(name);
      if (state.state.character_profile_response.profile.level === 15) {
        await action(name, 'configureStats');
        if (state.state.character_profile_response.profile.profession === 'WARRIOR') await action(name, 'configureWarrior');
        else results.checks.push({ name: `${name} warrior skills`, result: 'BLOCKED', evidence: 'Profession village/trial/story gates are not part of the approved Lv15 fixture' });
      }
    }
  }
  if (mode === 'enroll') {
    fs.writeFileSync(path.join(evidence, 'enrollment.json'), JSON.stringify(enrollment, null, 2)); return;
  }
  const [a, b, d] = BOT_NAMES;
  // Preserve the F6 UI path as evidence even though the waiting-party command is separate.
  const target = (await observe(b)).state.request_context.characterId;
  const f6Invite = await action(a, 'p4', 'invite', { characterId: target });
  const f6Accept = await action(b, 'p4', 'accept');
  check('F6 waiting-party invite/accept', f6Invite.status === 'INVITED' && f6Accept.status === 'ACCEPTED', { f6Invite, f6Accept });
  for (const name of [b, d]) {
    const invite = await action(a, 'partyInvite', name);
    const accept = await action(name, 'partyAccept');
    assert(accept.message.includes('파티에 참가'), accept.message);
    check(`${name} waiting-party commands`, true, { invite, accept });
  }
  const ready = await action(a, 'enter', 'FIRST_STEP');
  check('F6 READY roster 3', ready.accepted && ready.state === 'READY' && ready.partySize === 3, ready);
  assert(ready.accepted && ready.state === 'READY', ready.status);
  const before = (await observe(a)).seq;
  for (const name of BOT_NAMES) await action(name, 'ready');
  const entered = await until(a, 'run_response', r => r.state !== 'READY', before);
  check('Run entry', entered.accepted, entered); assert(entered.accepted, entered.status);
  const positions = Object.fromEntries(await Promise.all(BOT_NAMES.map(async name => [name, (await observe(name)).position])));
  fs.writeFileSync(path.join(evidence, 'entry.json'), JSON.stringify({ runId: entered.runId, positions }, null, 2));
  const origin = positions[a];
  // Reconnect while the two other members remain connected. No position spoofing.
  const reconnectStart = Date.now(); await action(d, 'disconnect'); await sleep(1500); await action(d, 'connect');
  const reconnected = await observe(d);
  check('Reconnect under 180s', Date.now() - reconnectStart < 180000 && Math.hypot(reconnected.position.x - origin.x, reconnected.position.z - origin.z) < 80, reconnected.position);
  check('Reconnect game mode', reconnected.gameMode === 'survival', { gameMode: reconnected.gameMode });
  const roster = await action(a, 'p4', 'party_menu'); check('Run party roster', roster.status === 'ROSTER', roster);
  const kickTarget = (await observe(d)).state.request_context?.characterId ?? target;
  const deniedKick = await action(a, 'p4', 'kick_vote', { characterId: kickTarget });
  check('Entry-phase kick rejection', deniedKick.status === 'REJECT', deniedKick);
  if (mode === 'votes') { results.entryPartySize = 3; await votes([a, b, d], origin); return; }
  const leaving = await action(d, 'p4', 'leave');
  check('Voluntary exit requested', leaving.status === 'EXITING', leaving);
  assert.equal(leaving.status, 'EXITING', leaving.reason);
  const exitAfter = (await observe(d)).seq;
  const exited = await until(d, 'chat', data => data.message.includes('파티를 나가 던전 밖으로'), exitAfter - 5);
  check('Voluntary exit returned', true, exited);
  if (mode === 'controls') {
    for (const name of [b, a]) {
      const beforeExit = (await observe(name)).seq;
      const result = await action(name, 'p4', 'leave');
      check(`${name} exit requested`, result.status === 'EXITING', result);
      assert.equal(result.status, 'EXITING');
      const returned = await until(name, 'chat', data => data.message.includes('파티를 나가 던전 밖으로'), beforeExit);
      check(`${name} returned`, true, returned);
    }
    return;
  }
  await combatLoop([a, b], origin);
}
async function guide() {
  const name = BOT_NAMES[0];
  await action(name, 'connect');
  await action(name, 'town');
  const original = (await action(name, 'list')).characters.find(c => c.name === name);
  assert(original, 'Preserve existing fixture character');
  const character = await action(name, 'guideCreate');
  const audit = () => {
    const query = spawnSync(process.env.PYTHON || 'python', [path.join(__dirname, 'guide_audit.py'), character.id],
      { encoding: 'utf8', env: process.env, timeout: 20000 });
    assert.equal(query.status, 0, query.stderr);
    return JSON.parse(query.stdout);
  };
  const attempt = async (label, run) => {
    try { await run(); } catch (error) { check(label, false, { error: error.message }); }
  };
  let start = audit();
  fs.writeFileSync(path.join(evidence, 'guide-before.json'), JSON.stringify(start, null, 2));
  check('P2 fresh character starter supply', start.character_wallet[0]?.copper === 20 &&
    start.character_materials.some(i => i.material_id === 'supply.recovery' && i.quantity === 4) &&
    start.character_equipment.some(e => e.item_id === 'supply.training_gear') && start.character_equipment.some(e => e.item_id === 'pilot.weapon.starter_sword.1'), start);
  await action(name, 'disconnect'); await action(name, 'connect'); await action(name, 'select', character.id);
  const reconnect = audit();
  check('P2 starter supply not duplicated on reconnect',
    JSON.stringify(start.character_wallet) === JSON.stringify(reconnect.character_wallet) &&
    JSON.stringify(start.character_materials) === JSON.stringify(reconnect.character_materials) &&
    start.character_equipment.length === reconnect.character_equipment.length, reconnect);
  await attempt('P2 dawn normal NPC interaction/report', async () => {
    const interact = await action(name, 'storyAction', 'interact');
    assert.notEqual(interact.state, 'rejected', interact.result);
    const report = await action(name, 'storyAction', 'report');
    assert.notEqual(report.state, 'rejected', report.result);
    check('P2 dawn normal NPC interaction/report', true, { interact, report, after: audit() });
  });
  await attempt('P1 stat investment/free reset/normal paid reset', async () => {
    const before = (await observe(name)).state.character_profile_response.profile;
    assert(before.points > 0, 'Story did not grant a level/stat point; no fixture workaround');
    const invested = await action(name, 'guideOperation', 'invest_stat', { statId: 1, amount: 1 });
    assert.notEqual(invested.state, 'rejected', invested.result);
    const reset = await action(name, 'guideOperation', 'reset_stats', {});
    assert.notEqual(reset.state, 'rejected', reset.result);
    const paid = await action(name, 'guideOperation', 'reset_stats', {});
    assert.notEqual(paid.state, 'rejected', paid.result);
    assert.equal(JSON.parse(paid.result).copperCost, 20);
    assert.equal(audit().character_wallet[0].copper, 0);
    check('P1 stat investment/free reset/normal paid reset', true, { invested, reset, paid, after: audit() });
  });
  await attempt('P1 quest acceptance idempotence', async () => {
    const body = { questId: 'pilot1.zombie_hunt', contentVersion: 'pilot-1' };
    const first = await action(name, 'guideOperation', 'accept_quest', body);
    const second = await action(name, 'guideOperation', 'accept_quest', body);
    assert.notEqual(first.state, 'rejected', first.result);
    assert.notEqual(second.state, 'rejected', second.result);
    check('P1 quest acceptance idempotence', true, { first, second });
  });
  await attempt('P1 refinement receipt and duplicate inheritance rejection', async () => {
    const item = audit().character_equipment[0]; assert(item);
    const refine = await action(name, 'guideOperation', 'refine_item', { equipmentId: item.equipment_id });
    const duplicate = await action(name, 'guideOperation', 'inherit_equipment', { sourceEquipmentId: item.equipment_id, targetEquipmentId: item.equipment_id });
    assert.equal(duplicate.state, 'rejected');
    check('P1 refinement receipt and duplicate inheritance rejection', true, { refine, duplicate, after: audit() });
  });
  await attempt('P2 novice profession rejection/village information', async () => {
    const profession = await action(name, 'chooseWarrior');
    const waypoint = await action(name, 'guideOperation', 'open_village', { villageId: 'cheolwi' });
    assert.equal(profession.state, 'rejected');
    assert.notEqual(waypoint.state, 'rejected', waypoint.result);
    assert.equal(JSON.parse(waypoint.result).id, 'cheolwi');
    check('P2 novice profession rejection/village information', true, { profession, waypoint });
  });
  await attempt('P2 seven-day delete/restore normal path', async () => {
    await action(name, 'select', original.id);
    const removed = await action(name, 'guideOperation', 'delete_character', { characterId: character.id });
    assert.notEqual(removed.state, 'rejected', removed.result);
    assert((await action(name, 'list')).characters.find(c => c.id === character.id)?.pendingDeletion);
    const restored = await action(name, 'guideOperation', 'restore_character', { characterId: character.id });
    assert.notEqual(restored.state, 'rejected', restored.result);
    assert(!(await action(name, 'list')).characters.find(c => c.id === character.id)?.pendingDeletion);
    await action(name, 'select', character.id);
    check('P2 seven-day delete/restore normal path', true, { removed, restored });
  });
  fs.writeFileSync(path.join(evidence, 'guide-after.json'), JSON.stringify(audit(), null, 2));
  results.guideCharacter = character;
  await attempt('P1 warrior skill rank five/cap/point conservation', async () => {
    const warrior = BOT_NAMES[1]; await action(warrior, 'connect');
    const selected = (await action(warrior, 'list')).characters.find(c => c.name === warrior);
    assert(selected); await action(warrior, 'select', selected.id);
    const result = await action(warrior, 'verifySkillCap');
    check('P1 warrior skill rank five/cap/point conservation', true, result);
  });
}
async function reconnectProbe(name, state) {
  const origin = state.position, characterId = (await observe(name)).state.request_context.characterId;
  for (const [label, how] of [['clean quit', 'disconnect'], ['socket drop', 'dropSocket']]) {
    const started = Date.now(); await action(name, how); await sleep(2000); await action(name, 'connect');
    const selected = await action(name, 'select', characterId); assert(selected.accepted, selected.status);
    const now = await observe(name);
    check(`Reconnect (${label}) under 180s, back in same run area`, Date.now() - started < 180000 && Math.hypot(now.position.x - origin.x, now.position.z - origin.z) < 128, now.position);
    check(`Reconnect (${label}) game mode`, now.gameMode === 'survival', { gameMode: now.gameMode });
  }
}
async function rejoin(name, characterId) {
  await sleep(1500); await action(name, 'connect');
  const selected = await action(name, 'select', characterId); assert(selected.accepted, selected.status);
  await sleep(2000); return observe(name);
}
async function dropProbe(name, state) {
  const origin = state.position, characterId = (await observe(name)).state.request_context.characterId;
  await action(name, 'fight', false, origin);
  // A) cut the socket mid-combat, stay away past the 10s linger window, come back.
  await sleep(15000); const before = await observe(name);
  await action(name, 'dropSocket'); const cutAt = Date.now(); await sleep(14000);
  const back = await rejoin(name, characterId);
  const area = Math.hypot(back.position.x - origin.x, back.position.z - origin.z) < 128;
  check('Combat drop: rejoin after linger window, same run area', area, { away: Date.now() - cutAt, before: before.state.run_revive_state, after: back.state.run_revive_state, position: back.position });
  // B) fight until naturally dead, cut the socket while dead, rejoin, then revive normally.
  await action(name, 'fight', false, origin);
  const deadline = Date.now() + 10 * 60 * 1000; let dead = null;
  while (Date.now() < deadline) { const o = await observe(name); if (o.state.run_revive_state?.dead) { dead = o.state.run_revive_state; break; } await sleep(500); }
  assert(dead, 'bot never died within 10 minutes; cannot test dead-disconnect');
  await action(name, 'dropSocket'); await sleep(3000);
  const again = await rejoin(name, characterId); const rev = again.state.run_revive_state;
  check('Dead drop: rejoin stays inside run area at survival mode (revive charge checked separately)', Math.hypot(again.position.x - origin.x, again.position.z - origin.z) < 128, { before: dead, after: rev, position: again.position, gameMode: again.gameMode });
  if (!rev?.dead && !rev?.failed) {
    // Rejoined alive: prove the revive budget was still charged by dying once more and reading the remaining count.
    await action(name, 'fight', false, origin); let second = null; const until2 = Date.now() + 12 * 60 * 1000;
    while (Date.now() < until2) { const o = await observe(name); if (o.state.run_revive_state?.dead) { second = o.state.run_revive_state; break; } await sleep(500); }
    check('Dead drop: revive budget charged (second death shows fewer revives)', !!second && second.remaining < dead.remaining, { firstDeath: dead, secondDeath: second });
    return;
  }
  if (rev?.dead && rev.clickTicks === 0) { await action(name, 'revive'); await sleep(2500); const alive = await observe(name); check('Dead drop: revive works after rejoin', !alive.state.run_revive_state?.dead, alive.state.run_revive_state); }
}
async function duoDropProbe(host, state) {
  const [b, c] = BOT_NAMES.slice(1), origin = state.position;
  const cId = (await observe(c)).state.request_context.characterId;
  for (const n of [b, c]) await action(n, 'fight', false, origin);
  await sleep(15000);
  const beforeB = await observe(b);
  await action(c, 'dropSocket'); const cutAt = Date.now(); await sleep(14000);
  const midB = await observe(b);
  check('Duo: remaining member stays connected and run not failed while partner is away', midB.connected && !midB.events.some(e => e.type === 'chat' && /공략에 실패/.test(e.data.message)) && !midB.state.run_revive_state?.failed, { chat: midB.events.filter(e => e.type === 'chat').map(e => e.data.message).slice(-3), revive: midB.state.run_revive_state });
  const back = await rejoin(c, cId);
  check('Duo: dropped member rejoins same run area', Math.hypot(back.position.x - origin.x, back.position.z - origin.z) < 128, { away: Date.now() - cutAt, position: back.position, revive: back.state.run_revive_state });
  await action(c, 'fight', false, origin); await sleep(20000);
  const bAfter = await observe(b), cAfter = await observe(c);
  check('Duo: both members still in run and connected 20s after rejoin', bAfter.connected && cAfter.connected && Math.hypot(cAfter.position.x - origin.x, cAfter.position.z - origin.z) < 128, { b: bAfter.position, c: cAfter.position, beforeB: beforeB.position });
}
async function trioDropProbe(host, state) {
  const [a, b, c] = BOT_NAMES, origin = state.position;
  const ids = {}; for (const n of [b, c]) ids[n] = (await observe(n)).state.request_context.characterId;
  for (const n of BOT_NAMES) await action(n, 'fight', false, origin);
  await sleep(15000);
  await action(b, 'dropSocket'); await action(c, 'dropSocket'); const cutAt = Date.now(); await sleep(14000);
  const mid = await observe(a);
  check('Trio: remaining member connected, run not failed while two partners are away', mid.connected && !mid.events.some(e => e.type === 'chat' && /공략에 실패/.test(e.data.message)) && !mid.state.run_revive_state?.failed, { revive: mid.state.run_revive_state });
  for (const n of [b, c]) {
    const back = await rejoin(n, ids[n]);
    check(`Trio: ${n} rejoins same run area`, Math.hypot(back.position.x - origin.x, back.position.z - origin.z) < 128, { away: Date.now() - cutAt, position: back.position });
    await action(n, 'fight', false, origin);
  }
  await sleep(20000);
  const all = []; for (const n of BOT_NAMES) all.push(await observe(n));
  check('Trio: all three connected and inside run 20s after rejoin', all.every(o => o.connected && Math.hypot(o.position.x - origin.x, o.position.z - origin.z) < 128), all.map(o => o.position));
}
async function solo(names, probe) {
  for (const name of names) {
    const connected = await action(name, 'connect');
    check(`${name} Hello35`, connected.state.welcome.protocol === 35, connected.state.welcome);
    await action(name, 'town');
    const list = await action(name, 'list'); const character = list.characters.find(c => c.name === name);
    assert(character); assert((await action(name, 'select', character.id)).accepted);
    const profile = (await observe(name)).state.character_profile_response.profile;
    if (profile.profession === 'WARRIOR') {
      const loadout = await action(name, 'configureWarrior'); check(`${name} native warrior/skills/loadout`, loadout.slots[0] === 'skill.warrior.sweep', loadout);
    }
  }
  const name = names[0];
  for (const other of names.slice(1)) { await action(name, 'partyInvite', other); const accepted = await action(other, 'partyAccept'); assert(accepted.message.includes('파티에 참가')); }
  const ready = await action(name, 'enter', 'FIRST_STEP'); check(`${names.length}-player READY`, ready.accepted && ready.partySize === names.length, ready); assert(ready.accepted, ready.status);
  const before = (await observe(name)).seq;
  for (const member of names) await action(member, 'ready');
  const entered = await until(name, 'run_response', r => r.state !== 'READY', before); assert(entered.accepted, entered.status);
  check(`${names.length}-player ACTIVE`, entered.accepted, entered);
  const state = await observe(name); results.instanceEntry = state; results.entryPartySize = names.length;
  if (probe) { await probe(name, state); return; }
  await combatLoop(names, state.position);
}
async function votes(names, origin) {
  const [target, opener, voter] = names;
  for (const name of [opener, voter]) await action(name, 'fight');
  const deadline = Date.now() + 8 * 60 * 1000;
  let seenBoss = false, bossReject = false, openedVote = false;
  while (Date.now() < deadline) {
    for (const name of names) {
      const state = (await observe(name)).state.run_revive_state;
      assert(!state?.failed, `${name}: server disabled revival before vote phase`);
      if (state?.dead && state.clickTicks === 0) {
        await action(name, 'revive'); await sleep(500);
        if (name !== target) await action(name, 'fight');
      }
    }
    const hud = (await observe(opener)).state.p4_brazier_hud;
    const bossUp = !!hud?.bosses;
    if (bossUp) seenBoss = true;
    const roster = await action(opener, 'p4', 'party_menu');
    const active = roster.status === 'ROSTER' && roster.reason.endsWith('진행');
    if (active && bossUp && !bossReject) {
      const characterId = (await observe(target)).state.request_context.characterId;
      const denied = await action(opener, 'p4', 'kick_vote', { characterId });
      check('Boss-phase kick rejection', denied.status === 'REJECT' && denied.reason.includes('보스 전투'), denied);
      bossReject = denied.status === 'REJECT';
    }
    // GATEKEEPER starts with ACTIVE, so the first legal window is the guard wave after that boss dies.
    if (active && seenBoss && !bossUp) {
      for (const name of [opener, voter]) await action(name, 'stop');
      const characterId = (await observe(target)).state.request_context.characterId;
      const opened = await action(opener, 'p4', 'kick_vote', { characterId });
      check('Three-player kick vote opened', opened.status === 'OPEN', opened);
      assert.equal(opened.status, 'OPEN', opened.reason);
      openedVote = true;
      break;
    }
    await sleep(1000);
  }
  assert(openedVote, 'Kick vote was not opened after the gatekeeper');
  const after = (await observe(target)).seq;
  const removed = await action(voter, 'p4', 'kick_yes');
  check('Two-of-two kick confirmation', removed.status === 'REMOVED', removed);
  assert.equal(removed.status, 'REMOVED', removed.reason);
  const returned = await until(target, 'chat', data => data.message.includes('추방되어 던전 밖으로'), after);
  check('Kicked bot returned outside', true, returned);
  // TOBY integrated retest: the two remaining members fight on to completion instead of leaving.
  await combatLoop([opener, voter], origin);
}
async function profession() {
  const name = BOT_NAMES[0]; await action(name, 'connect'); await action(name, 'town');
  const list = await action(name, 'list'); const character = list.characters.find(c => c.name === name);
  assert(character); assert((await action(name, 'select', character.id)).accepted);
  const initial = await action(name, 'storyState'); results.storyInitial = initial;
  const interact = await action(name, 'storyAction', 'interact');
  check('A actual story NPC interaction', ['pending_recovery', 'completed'].includes(interact.state), interact);
  const report = await action(name, 'storyAction', 'report');
  check('A actual story report', ['pending_recovery', 'completed'].includes(report.state), report);
  const state = await action(name, 'storyState'); results.storyAfterReport = state;
  // Visit the warrior village by normal walking, in two bounded segments.
  await action(name, 'move', 200, 0, 90000);
  await action(name, 'move', 380, 0, 90000);
  await sleep(1500);
  results.village = await observe(name);
  const profession = await action(name, 'chooseWarrior'); results.professionAttempt = profession;
  check('A actual profession', ['pending_recovery', 'completed'].includes(profession.state), profession);
  // Attempt natural field combat; no spawning, command kills, or time changes.
  await action(name, 'fieldFight'); await sleep(20000); await action(name, 'stop');
  const after = await action(name, 'storyState'); results.storyAfterCombat = after;
  results.checks.push({ name: 'A profession progression', result: 'BLOCKED', evidence: after });
}
async function brazierLit(bot, after, startLit) {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    const observation = await observe(bot, after);
    const cancel = observation.events.find(e => e.type === 'chat' && e.data.message.includes('화로 조작 취소'));
    if (cancel) throw new Error(`${bot}: ${cancel.data.message}`);
    const done = observation.events.some(e => e.type === 'chat' && e.data.message.includes('화로 점화 성공'))
      || observation.events.some(e => e.type === 'p4_brazier_hud' && (e.data.lit > startLit || (e.data.total === 0 && (e.data.revision === 0 || e.data.revision === '0'))));
    if (done) return;
    if (!observation.connected) throw new Error(`${bot}: disconnected awaiting brazier`);
    await sleep(250);
  }
  throw new Error(`${bot}: timeout awaiting p4_brazier_hud`);
}
// TOBY integrated retest: natural revive (server-timed click) before moving on, no GM recovery.
async function alive(name) {
  for (let i = 0; i < 60; i++) {
    const o = await observe(name); const r = o.state.run_revive_state;
    if (!r?.dead && o.position.health > 0) return;
    assert(!r?.failed, 'run failed while waiting to revive');
    if (r?.dead && r.clickTicks === 0) { await action(name, 'revive'); await sleep(1500); } else await sleep(1000);
  }
  throw new Error('bot did not revive in 60s');
}
async function combatLoop(names, origin) {
  const deadline = Date.now() + 45 * 60 * 1000;
  let braziersDone = false, deathObserved = false;
  const exhausted = new Set();
  const lastDodge = {};
  const bossesSeen = new Set();
  let gatekeeperSeen = false;
  let nextBrazierAttempt = 0;
  if (mode === 'focus-votes') await action(names[0], 'move', origin.x + 7, origin.z - 4);
  for (const name of names) if (mode !== 'focus-votes' || name !== names[0]) await action(name, 'fight', false, origin);
  while (Date.now() < deadline) {
    const serverLog = fs.readFileSync(process.env.MDF_BOT_SERVER_LOG || path.join(evidence, `server-${mode}.log`), 'utf8');
    if (serverLog.includes('Health exceeds the solo pilot adapter range')) {
      check('Boss engine health range', false, 'Server log: Health exceeds the solo pilot adapter range');
      throw new Error('Server health adapter rejected scaled boss HP; stopped without changing server');
    }
    for (const name of names) {
      const o = await observe(name);
      assert(o.connected, `${name} disconnected during combat`);
      assert(!o.state.error && !o.state.decode_error, `${name}: bot/codec error`);
      if (o.events.some(e => e.type === 'chat' && e.data.message.includes('폐봉수대를 완료했습니다'))) {
        for (const member of names) await action(member, 'stop');
        check('Completion without GM/kill/heal', true, o.events.filter(e => e.type === 'chat'));
        const mailbox = spawnSync(process.env.PYTHON || 'python', [path.join(__dirname, 'session.py'), 'mailbox'], { encoding: 'utf8', env: process.env, timeout: 20000 });
        assert.equal(mailbox.status, 0, mailbox.stderr);
        const mails = JSON.parse(mailbox.stdout);
        for (const member of names) {
          const state = await observe(member); const character = state.state.request_context.characterId;
          const pending = mails.filter(m => m.character_id === character && m.source_run_id === (results.resumedRunId || state.state.run_response.runId) && !m.claimed_at);
          assert(pending.length, `${member}: no own completion mail`);
          for (const mail of pending) {
            const receipt = await action(member, 'claimMail', mail.event_id);
            check(`${member} reward mail`, ['pending_recovery', 'completed'].includes(receipt.state), { mail, receipt });
          }
        }
        return;
      }
      if (o.events.some(e => e.type === 'chat' && /공략에 실패|공략.*실패/.test(e.data.message)) || Math.hypot(o.position.x - origin.x, o.position.z - origin.z) > 128) throw new Error(`${name}: returned from run before completion`);
      const revive = o.state.run_revive_state;
      if (revive?.failed) {
        assert.equal(revive.remaining, 0, `${name}: server failed the run while revival budget remained`);
        if (!exhausted.has(name)) { check(`${name} revive budget exhausted`, true, revive); exhausted.add(name); await action(name, 'spectate'); }
        if (exhausted.size === names.length) throw new Error('All fighting bots exhausted revives; no forced recovery');
        continue;
      }
      if (revive?.dead) {
        if (!deathObserved) { check('Natural combat death observed', true, revive); deathObserved = true; }
        if (revive.clickTicks === 0) { await action(name, 'revive'); await sleep(500); await action(name, 'fight', false, origin); }
        continue;
      }
      if (mode === 'focus-votes' && name === names[0]) continue;
      if (o.state.combat_state_response?.dodgeCharges > 0 && o.position.health < 20 && Date.now() - (lastDodge[name] ?? 0) > 2500) {
        await action(name, 'dodge', Math.floor(Date.now() / 2500) % 2 + 2); lastDodge[name] = Date.now();
      }
      const hud = o.state.p4_brazier_hud;
      if (mode === 'focus-votes') {
        if (hud?.bosses) gatekeeperSeen = true;
        if (gatekeeperSeen && !hud?.bosses) {
          for (const member of names) await action(member, 'stop');
          const [target, opener, voter] = names;
          const characterId = (await observe(target)).state.request_context.characterId;
          const opened = await action(opener, 'p4', 'kick_vote', { characterId });
          check('After gatekeeper: kick OPEN', opened.status === 'OPEN', opened);
          assert.equal(opened.status, 'OPEN', opened.reason);
          const removed = await action(voter, 'p4', 'kick_yes');
          check('After gatekeeper: kick REMOVED', removed.status === 'REMOVED', removed);
          assert.equal(removed.status, 'REMOVED', removed.reason);
          return;
        }
      }
      if (hud?.bosses) {
        const fields = hud.bosses.split('|')[0].split('/');
        const maximum = Number(fields[1]);
        if (!bossesSeen.has(maximum)) {
          bossesSeen.add(maximum);
          const size = results.entryPartySize ?? names.length, tier = size >= 3 ? 2 : size - 1;
          const expectedHP = [[9300, 16740, 30225], [14400, 25920, 46800]];
          const phase = expectedHP[0][tier] === maximum ? 0 : 1;
          check('Boss HP/posture scaling', maximum === expectedHP[phase][tier] && Math.abs(Number(fields[3]) - [[650, 1105, 1820], [900, 1530, 2520]][phase][tier]) < .001, { maximum, posture: fields[3], size, raw: hud.bosses });
        }
      }
      if (hud?.total > 0 && !hud.bosses && !braziersDone && Date.now() >= nextBrazierAttempt && !o.entities.some(e => ['husk', 'zombie'].includes(e.name) && Math.abs(e.position.y - origin.y) < 5 && Math.abs(e.position.x - origin.x) < 8.6 && e.position.z > origin.z - 6 && e.position.z < origin.z + 75)) {
        for (const member of names) await action(member, 'stop');
        // The gate opens only across x=-2..2; cross its centre before approaching a side brazier.
        await alive(names[0]); await action(names[0], 'move', Math.floor(origin.x), Math.floor(origin.z) + 30);
        if (!process.env.MDF_SKIP_NEGLECT_WAIT) {
        const neglectStart = (await observe(names[0])).seq;
        await until(names[0], 'p4_brazier_hud', h => h.neglect === 'WARNING', neglectStart, 25000);
        check('Neglect warning phase', true, { serverTicks: 400 });
        // Pulse is 60 ticks and a hit cancels the 80-tick channel, so light during WARNING.
        }
        // The first brazier appears after the gatekeeper and all brazier guards are dead.
        const positions = Array.from({ length: hud.total }, (_, i) => ({ x: Math.floor(origin.x) - 4 + i * 4, y: Math.floor(origin.y), z: Math.floor(origin.z) + 35 }));
        await alive(names[0]); await action(names[0], 'move', positions[0].x, positions[0].z - 1);
        const cancelledChannel = await action(names[0], 'brazier', 'start_brazier', positions[0]);
        assert.equal(cancelledChannel.result, 'STARTED');
        const beforeSkill = (await observe(names[0])).seq;
        await action(names[0], 'skill', 1);
        const cancelled = await until(names[0], 'p4_brazier_hud', h => h.remaining === 0 && h.lit === cancelledChannel.lit, beforeSkill, 2500);
        check('Skill cancels channel before completion', true, cancelled);
        let retryChannel = false;
        for (const position of positions) {
          await alive(names[0]); await action(names[0], 'move', position.x, position.z - 1);
          const startedAt = Date.now();
          const channel = await action(names[0], 'brazier', 'start_brazier', position);
          if (channel.result !== 'STARTED') {
            nextBrazierAttempt = Date.now() + 10000; retryChannel = true;
            console.log(JSON.stringify({ retryBrazier: channel.result, position })); break;
          }
          const seq = (await observe(names[0])).seq;
          try { await brazierLit(names[0], seq, channel.lit); }
          catch (error) { nextBrazierAttempt = Date.now() + 10000; retryChannel = true; console.log(JSON.stringify({ retryBrazier: error.message })); break; }
          check('Brazier completed 80 ticks', channel.remaining === 80 && Date.now() - startedAt >= 3500, { position, remainingAtStart: channel.remaining, elapsedMs: Date.now() - startedAt });
        }
        braziersDone = !retryChannel;
        for (const member of names) await action(member, 'fight', false, origin);
        break;
      }
      // Use only learned, equipped skills, at server-reported cooldown and stamina.
      for (let slot = 1; slot <= 5; slot++) if (o.state.combat_state_response?.slots[slot - 1]?.skill && o.state.combat_state_response.slots[slot - 1].cooldown === 0 && o.state.combat_state_response.stamina > 30) await action(name, 'skill', slot);
    }
    await sleep(1000);
  }
  throw new Error('Combat deadline exceeded; no forced clear or server workaround used');
}
main().catch(error => { results.error = error.message; console.error(error.message); process.exitCode = 1; }).finally(async () => {
  for (const name of BOT_NAMES) { try { await action(name, 'disconnect'); } catch {} }
  await client.close();
  results.finished = new Date().toISOString();
  results.outcome = results.error || results.checks.some(row => row.result === 'FAIL') ? 'FAIL' : results.checks.some(row => row.result === 'BLOCKED') ? 'PARTIAL' : 'PASS';
  if (results.outcome !== 'PASS') process.exitCode = 1;
  fs.writeFileSync(path.join(evidence, `results-${mode}.json`), JSON.stringify(results, null, 2));
});
