// All game actions go through the MCP stdio client, including the automated scenario.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const dependencies = require('./dependencies.cjs');
const { BOT_NAMES, sleep } = require('./bot.cjs');
const { Client } = dependencies('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = dependencies('@modelcontextprotocol/sdk/client/stdio.js');
const mode = process.argv[2]; assert(['enroll', 'play', 'solo', 'duo', 'controls', 'votes', 'profession'].includes(mode));
const evidence = path.join(__dirname, 'evidence'); fs.mkdirSync(evidence, { recursive: true });
const results = { started: new Date().toISOString(), mode, checks: [] };
const client = new Client({ name: 'oscar-p4-playtest', version: '0.1.0' });
const transport = new StdioClientTransport({ command: process.execPath, args: [path.join(__dirname, 'mcp.cjs')], stderr: 'inherit', env: process.env.MDF_BOT_DEPENDENCIES ? { MDF_BOT_DEPENDENCIES: process.env.MDF_BOT_DEPENDENCIES } : {} });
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
  if (mode === 'profession') { await profession(); return; }
  if (['solo', 'duo'].includes(mode)) { await solo(mode === 'solo' ? [BOT_NAMES[1]] : BOT_NAMES.slice(1)); return; }
  const enrollment = {};
  for (const name of BOT_NAMES) {
    const connected = await action(name, 'connect');
    check(`${name} Hello34`, connected.state.welcome.protocol === 34, connected.state.welcome);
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
async function solo(names) {
  for (const name of names) {
    const connected = await action(name, 'connect');
    check(`${name} Hello34`, connected.state.welcome.protocol === 34, connected.state.welcome);
    await action(name, 'town');
    const list = await action(name, 'list'); const character = list.characters.find(c => c.name === name);
    assert(character); assert((await action(name, 'select', character.id)).accepted);
    const loadout = await action(name, 'configureWarrior'); check(`${name} native warrior/skills/loadout`, loadout.slots[0] === 'skill.warrior.sweep', loadout);
  }
  const name = names[0];
  for (const other of names.slice(1)) { await action(name, 'partyInvite', other); const accepted = await action(other, 'partyAccept'); assert(accepted.message.includes('파티에 참가')); }
  const ready = await action(name, 'enter', 'FIRST_STEP'); check(`${names.length}-player READY`, ready.accepted && ready.partySize === names.length, ready); assert(ready.accepted, ready.status);
  const before = (await observe(name)).seq;
  for (const member of names) await action(member, 'ready');
  const entered = await until(name, 'run_response', r => r.state !== 'READY', before); assert(entered.accepted, entered.status);
  check(`${names.length}-player ACTIVE`, entered.accepted, entered);
  const state = await observe(name); results.instanceEntry = state; results.entryPartySize = names.length;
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
  const deadline = Date.now() + 15 * 60 * 1000;
  let braziersDone = false, deathObserved = false;
  const exhausted = new Set();
  const lastDodge = {};
  const bossesSeen = new Set();
  for (const name of names) await action(name, 'fight');
  while (Date.now() < deadline) {
    const serverLog = fs.readFileSync(path.join(evidence, `server-${mode}.log`), 'utf8');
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
          const mail = mails.find(m => m.character_id === character && m.source_run_id === state.state.run_response.runId && !m.claimed_at);
          assert(mail, `${member}: no own completion mail`);
          const receipt = await action(member, 'claimMail', mail.event_id);
          check(`${member} reward mail`, ['pending_recovery', 'completed'].includes(receipt.state), receipt);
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
        if (revive.clickTicks === 0) { await action(name, 'revive'); await sleep(500); await action(name, 'fight'); }
        continue;
      }
      if (o.state.combat_state_response?.dodgeCharges > 0 && o.position.health < 20 && Date.now() - (lastDodge[name] ?? 0) > 2500) {
        await action(name, 'dodge', Math.floor(Date.now() / 2500) % 2 + 2); lastDodge[name] = Date.now();
      }
      const hud = o.state.p4_brazier_hud;
      if (hud?.bosses) {
        const fields = hud.bosses.split('|')[0].split('/');
        const maximum = Number(fields[1]);
        if (!bossesSeen.has(maximum)) {
          bossesSeen.add(maximum);
          const size = results.entryPartySize ?? names.length, tier = size >= 3 ? 2 : size - 1;
          const expectedHP = [[9300, 16740, 30225], [14400, 25920, 46800]];
          const phase = expectedHP[0][tier] === maximum ? 0 : 1;
          check('Boss HP/posture scaling', maximum === expectedHP[phase][tier] && Number(fields[3]) === [[650, 1105, 1820], [900, 1530, 2520]][phase][tier], { maximum, posture: fields[3], size, raw: hud.bosses });
        }
      }
      if (hud?.total > 0 && !hud.bosses && !braziersDone && !o.entities.some(e => ['husk', 'zombie'].includes(e.name) && Math.abs(e.position.y - origin.y) < 5)) {
        for (const member of names) await action(member, 'stop');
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
        for (const position of positions) {
          await alive(names[0]); await action(names[0], 'move', position.x, position.z - 1);
          const startedAt = Date.now();
          const channel = await action(names[0], 'brazier', 'start_brazier', position);
          assert.equal(channel.result, 'STARTED', `Channel refused: ${channel.result}`);
          const seq = (await observe(names[0])).seq;
          await brazierLit(names[0], seq, channel.lit);
          check('Brazier completed 80 ticks', channel.remaining === 80 && Date.now() - startedAt >= 3500, { position, remainingAtStart: channel.remaining, elapsedMs: Date.now() - startedAt });
        }
        braziersDone = true;
        for (const member of names) await action(member, 'fight');
        break;
      }
      // Use only learned, equipped skills, at server-reported cooldown and stamina.
      for (let slot = 1; slot <= 2; slot++) if (o.state.combat_state_response?.slots[slot - 1]?.skill && o.state.combat_state_response.slots[slot - 1].cooldown === 0 && o.state.combat_state_response.stamina > 30) await action(name, 'skill', slot);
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
