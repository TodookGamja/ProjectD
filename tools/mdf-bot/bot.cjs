const { EventEmitter } = require('node:events');
const { randomUUID } = require('node:crypto');
const assert = require('node:assert/strict');
const c = require('./codec.cjs');
const dependencies = require('./dependencies.cjs');
const { Hazards, contains } = require('./hazards.cjs');
const PORT = Number(process.env.MDF_BOT_PORT || 25569);
assert([25569, 25571, 25581].includes(PORT), 'Approved isolated test ports only');
const BOT_NAMES = ['P4BotA_1020', 'P4BotB_1020', 'P4BotC_1020'];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const committed = receipt => ['pending_recovery', 'completed'].includes(receipt.state) && receipt.eventId !== '00000000-0000-0000-0000-000000000000';
class DalmaruBot extends EventEmitter {
  constructor(name, record = () => {}) {
    super(); assert(BOT_NAMES.includes(name), 'Only the three approved fresh test accounts are allowed');
    this.name = name; this.record = record; this.sequence = 0; this.events = []; this.state = {};
    this.requestId = BigInt(Date.now()); this.bot = null; this.task = null; this.hazards = new Hazards();
  }
  event(type, data) {
    const event = { seq: ++this.sequence, time: new Date().toISOString(), bot: this.name, type, data };
    this.events.push(event); if (this.events.length > 4096) this.events.shift();
    this.state[type] = data; this.record(event); this.emit('observation', event); return event;
  }
  wait(type, predicate = () => true, after = this.sequence, timeout = 15000) {
    const seen = this.events.find(e => e.seq > after && e.type === type && predicate(e.data));
    if (seen) return Promise.resolve(seen.data);
    return new Promise((resolve, reject) => {
      const cleanup = () => { clearTimeout(timer); this.off('observation', listener); };
      const listener = event => {
        if (event.seq > after && event.type === type && predicate(event.data)) { cleanup(); resolve(event.data); }
        else if (['end', 'decode_error', 'error', 'protocol_error'].includes(event.type)) { cleanup(); reject(new Error(`${this.name}: ${event.type}: ${JSON.stringify(event.data)}`)); }
      };
      const timer = setTimeout(() => { cleanup(); reject(new Error(`${this.name}: timeout waiting for ${type}`)); }, timeout);
      this.on('observation', listener);
    });
  }
  async connect() {
    assert(!this.bot, 'Already connected');
    this.state = {}; const after = this.sequence;
    const bot = dependencies('mineflayer').createBot({ host: '127.0.0.1', port: PORT, username: this.name, auth: 'offline', version: false, respawn: false });
    this.bot = bot;
    this.hazards = new Hazards();
    bot.on('particle', particle => {
      if (!['flame', 'smoke', 'soul_fire_flame'].includes(particle.name) || particle.count !== 1 ||
          particle.offset.norm() > .001 || particle.movementSpeed !== 0 || !this.state.p4_brazier_hud?.bosses ||
          Math.abs(particle.position.y - bot.entity?.position.y) > .5) return;
      const before = this.hazards.groups.get(particle.name)?.started;
      this.hazards.add(particle.name, particle.position, Date.now());
      if (before !== this.hazards.groups.get(particle.name)?.started) this.event('telegraph_seen', { kind: particle.name, position: particle.position });
    });
    const { pathfinder, Movements } = dependencies('mineflayer-pathfinder');
    bot.loadPlugin(pathfinder);
    bot.on('spawn', () => {
      const movements = new Movements(bot);
      movements.canDig = false; movements.allow1by1towers = false; movements.scafoldingBlocks = [];
      bot.pathfinder.setMovements(movements);
    });
    bot.on('path_update', path => { if (path.status !== this.state.path?.status) this.event('path', { status: path.status }); });
    // Keep the normal swim-up key pressed in the generated test lake, including idle.
    bot.on('physicsTick', () => { if (bot.entity?.isInWater && bot.health > 0) bot.setControlState('jump', true); });
    bot._client.on('custom_payload', packet => {
      if (!packet.channel.startsWith('dalmaru:')) return;
      const channel = packet.channel.slice(8);
      try {
        const data = c.decode(channel, packet.data);
        this.event(channel, data);
        if (channel === 'welcome' && data.protocol !== c.PROTOCOL) this.event('protocol_error', { expected: c.PROTOCOL, actual: data.protocol });
      } catch (error) { this.event('decode_error', { channel, message: error.message, hex: packet.data.toString('hex') }); }
    });
    bot.once('login', () => { this.event('login', { uuid: bot.player?.uuid }); this.send('hello', c.vi(c.PROTOCOL)); });
    bot.on('spawn', () => this.event('spawn', this.position()));
    bot.on('messagestr', message => this.event('chat', { message }));
    bot.on('health', () => this.event('health', { health: bot.health, food: bot.food }));
    bot.on('death', () => { this.stop(); this.event('death', this.position()); });
    bot.on('entityDead', entity => this.event('entity_dead', { id: entity.id, name: entity.name, position: entity.position }));
    bot.on('kicked', reason => this.event('kicked', { reason }));
    bot.on('error', error => this.event('error', { message: error.message }));
    bot.once('end', reason => { this.stop(); this.bot = null; this.event('end', { reason }); });
    try {
      const welcome = await this.wait('welcome', () => true, after);
      assert.equal(welcome.protocol, c.PROTOCOL, 'Unexpected Dalmaru protocol');
      await this.wait('character_selection_ready', data => data.ready, after);
      if (bot.health === undefined) await this.wait('health', () => true, after);
      if (bot.health <= 0) {
        let revive = await this.wait('run_revive_state', () => true, after);
        if (revive.dead && !revive.failed && revive.clickTicks > 0) revive = await this.wait('run_revive_state', data => data.clickTicks === 0, this.sequence, 7000);
        assert(!revive.failed, 'Cannot resume a failed run as a living player');
        bot.respawn(); this.event('login_respawn_requested', revive);
      }
      await this.wait('spawn', () => true, after);
      return this.snapshot();
    } catch (error) { await this.disconnect(); throw error; }
  }
  send(channel, data) {
    assert(this.bot && !this.bot._client.ended, 'Bot is disconnected');
    this.bot._client.write('custom_payload', { channel: `dalmaru:${channel}`, data });
    this.event('sent', { channel, hex: data.toString('hex') });
  }
  async request(channel, parts, response, predicate = () => true) {
    const id = ++this.requestId, after = this.sequence;
    this.send(channel, c.join(c.vl(id), ...parts));
    return this.wait(response, data => data.requestId === id && predicate(data), after);
  }
  async list() {
    await sleep(1100);
    const response = await this.request('character_list_request', [], 'character_list_response');
    assert(!response.status?.includes('요청이 너무 빠릅니다'), response.status);
    return response;
  }
  create() { return this.request('character_create_request', [c.vi(1), c.str(this.name)], 'character_create_response'); }
  async guideCreate() {
    assert.equal(this.name, BOT_NAMES[0], 'Fresh P1/P2 character belongs to bot A only');
    const list = await this.list(), name = this.name + '_P2';
    let character = list.characters.find(c => c.name === name && !c.pendingDeletion);
    if (!character) {
      const slot = [1, 2, 3].find(slot => !list.characters.some(c => c.slot === slot));
      assert(slot, 'No free slot; never overwrite a fixture character');
      const created = await this.request('character_create_request', [c.vi(slot), c.str(name)], 'character_create_response');
      assert(created.accepted, created.status);
      character = { id: created.id, name, slot };
    }
    this.guideCharacterId = character.id;
    assert((await this.select(character.id)).accepted);
    return character;
  }
  guideOperation(operation, body = {}) {
    assert.equal(this.name, BOT_NAMES[0]);
    assert(['reset_stats', 'accept_quest', 'refine_item', 'inherit_equipment', 'delete_character', 'restore_character', 'list_villages', 'open_village', 'quest_stage', 'invest_stat'].includes(operation));
    if (['delete_character', 'restore_character'].includes(operation)) assert.equal(body.characterId, this.guideCharacterId);
    else assert.equal(this.state.request_context.characterId, this.guideCharacterId, 'Never modify the combat fixture through guide tests');
    return this.operation(operation, body);
  }
  async select(id) {
    const after = this.sequence;
    const result = await this.request('character_select_request', [c.uuidVar(id)], 'character_select_response');
    if (result.accepted) {
      await this.wait('character_profile_response', p => p.id === id, after);
      await this.wait('request_context', p => p.characterId === id, after);
      await this.request('loadout_request', [], 'loadout_response');
    }
    return result;
  }
  async enroll() {
    const list = await this.list();
    assert(list.characters.length === 0, 'Enrollment requires a fresh test account; no existing character will be overwritten');
    const result = await this.create(); assert(result.accepted, result.status);
    const selected = await this.select(result.id); assert(selected.accepted, selected.status);
    return { characterId: result.id, profile: this.state.character_profile_response.profile };
  }
  p4(action, body = {}) {
    assert(['party_menu', 'invite', 'accept', 'kick_vote', 'kick_yes', 'kick_no', 'leave'].includes(action), 'Unsupported party action');
    return this.request('p4_request', [c.str(action, 64), c.str(JSON.stringify(body), 256)], 'p4_state');
  }
  async partyInvite(target) {
    assert(BOT_NAMES.includes(target) && target !== this.name);
    const after = this.sequence; this.bot.chat(`/party invite ${target}`);
    return this.wait('chat', data => /파티 초대|초대를 보낼 수/.test(data.message), after);
  }
  async partyAccept() {
    const after = this.sequence; this.bot.chat('/party accept');
    return this.wait('chat', data => /파티에 참가|수락할 파티/.test(data.message), after);
  }
  enter(difficulty = 'FIRST_STEP') {
    assert(['FIRST_STEP', 'TRAINING'].includes(difficulty));
    return this.request('run_enter_request', [c.str(difficulty)], 'run_response');
  }
  ready(ready = true) {
    assert.equal(typeof ready, 'boolean');
    const run = this.state.run_response; assert(run?.accepted && run.state === 'READY', 'No active ready check');
    this.send('run_ready_request', c.join(c.uuidVar(run.runId), c.bool(ready)));
  }
  async brazier(action, position = {}) {
    assert(['start_brazier', 'cancel_brazier'].includes(action));
    if (action === 'start_brazier') for (const k of ['x', 'y', 'z']) assert(Number.isInteger(position[k]), 'Block coordinates must be integers');
    const after = this.sequence;
    this.send('p4_request', c.join(c.vl(++this.requestId), c.str(action, 64), c.str(JSON.stringify(position), 256)));
    return this.wait('p4_brazier_hud', data => !!data.result, after);
  }
  async operation(operation, body) {
    assert(['claim_mail', 'invest_stat', 'select_profession', 'learn_skill', 'move_equipment', 'update_loadout', 'story_interact', 'story_report', 'reset_stats', 'accept_quest', 'refine_item', 'inherit_equipment', 'delete_character', 'restore_character', 'list_villages', 'open_village', 'quest_stage'].includes(operation), 'Unsupported journal operation');
    const context = this.state.request_context; assert(context, 'No active character context');
    const id = ++this.requestId, operationId = randomUUID(), after = this.sequence;
    this.send('operation_request', c.join(c.vl(id), c.uuid(operationId), c.vl(context.generation), c.uuid(context.characterId), c.str(operation, 64), c.str(JSON.stringify(body), 8192)));
    // Match ClientRequestState: pending_recovery includes a durable DB result;
    // accepted alone and zero-event receipts are not successful operations.
    return this.wait('operation_receipt', data => data.requestId === id && data.operationId === operationId && (data.state === 'rejected' || committed(data)), after);
  }
  claimMail(eventId) { c.uuid(eventId); return this.operation('claim_mail', { eventId }); }
  async storyState() {
    const context = this.state.request_context; assert(context);
    // DalmaruNetworking silently drops story queries less than one second apart.
    await sleep(1100);
    return this.request('story_state_request', [c.uuidVar(context.characterId)], 'story_state_response');
  }
  async storyAction(action) {
    assert.equal(this.name, BOT_NAMES[0], 'Actual P2 progression is assigned to bot A');
    assert(['interact', 'report'].includes(action));
    const data = (await this.storyState()).state;
    assert(data.chapterId && data.npcs?.length, 'No active story chapter');
    return this.operation(`story_${action}`, { chapterId: data.chapterId, npcId: data.npcs[0] });
  }
  chooseWarrior() { return this.operation('select_profession', { profession: 'WARRIOR' }); }
  async configureStats() {
    let profile = this.state.character_profile_response?.profile;
    assert(profile?.level === 15 && ['', 'WARRIOR'].includes(profile.profession) && profile.dexterity + profile.arcana + profile.spirit === 0 && profile.strength <= 35 && profile.vitality <= 35 && profile.strength + profile.vitality + profile.points === 70, 'Configure only the approved Lv15 fixture');
    // The UI/server accepts one stat point per request, not a bulk investment.
    for (const [key, statId] of [['strength', 0], ['vitality', 3]]) {
      while (profile[key] < 35) {
        const receipt = await this.operation('invest_stat', { statId, amount: 1 });
        assert(committed(receipt), receipt.result);
        profile = this.state.character_profile_response.profile;
      }
    }
    return profile;
  }
  async configureWarrior() {
    let profile = this.state.character_profile_response?.profile;
    if (profile?.profession !== 'WARRIOR') profile = await this.configureStats();
    assert(profile.level >= 15, 'Lv15 warrior required');
    if (profile.profession === '') {
      const receipt = await this.operation('select_profession', { profession: 'WARRIOR' });
      assert(committed(receipt), receipt.result);
    }
    const ranks = await this.request('skill_ranks_request', [], 'skill_ranks_response');
    for (const skillId of ['skill.warrior.sweep', 'skill.warrior.rising_strike']) {
      if (ranks.ranks.some(r => r.skill === skillId && r.rank >= 1)) continue;
      const operation = 'learn_skill', body = { skillId };
      const receipt = await this.operation(operation, body);
      assert(committed(receipt), `${operation}: ${receipt.result}`);
    }
    // Best effort: extra skills only when points allow; the two core skills above stay mandatory.
    const bonus = [];
    for (const skillId of ['skill.warrior.body_training', 'skill.warrior.martial_mastery', 'skill.warrior.advance', 'skill.warrior.battle_cry']) {
      if (ranks.ranks.some(r => r.skill === skillId && r.rank >= 1)) { bonus.push(skillId); continue; }
      try { const receipt = await this.operation('learn_skill', { skillId }); if (committed(receipt)) bonus.push(skillId); } catch { /* not enough points */ }
    }
    const actives = ['skill.warrior.advance', 'skill.warrior.battle_cry'].filter(id => bonus.includes(id));
    const loadout = await this.request('loadout_request', [], 'loadout_response');
    const result = await this.operation('update_loadout', { revision: Number(loadout.revision), slots: ['skill.warrior.sweep', 'skill.warrior.rising_strike', actives[0] ?? '', actives[1] ?? '', ''] });
    assert(committed(result), result.result);
    return this.request('loadout_request', [], 'loadout_response');
  }
  async waypointList() {
    const context = this.state.request_context; assert(context);
    await sleep(1100);
    return this.request('waypoint_request', [c.uuidVar(context.characterId), c.str('list'), c.str('')], 'waypoint_response');
  }
  async verifySkillCap() {
    assert.equal(this.name, BOT_NAMES[1]);
    assert.equal(this.state.character_profile_response?.profile.profession, 'WARRIOR');
    const loadout = await this.request('loadout_request', [], 'loadout_response');
    assert(loadout.editable, 'Skill guide runs only after leaving the dungeon');
    const ranks = await this.request('skill_ranks_request', [], 'skill_ranks_response');
    const skillId = 'skill.warrior.sweep';
    const initial = ranks.ranks.find(r => r.skill === skillId)?.rank || 0;
    const before = this.state.character_profile_response.profile.skillPoints;
    assert(before >= 5 - initial);
    for (let rank = initial; rank < 5; rank++) {
      const receipt = await this.operation('learn_skill', { skillId });
      assert(committed(receipt), receipt.result);
    }
    const maximum = await this.request('skill_ranks_request', [], 'skill_ranks_response');
    assert.equal(maximum.ranks.find(r => r.skill === skillId).rank, 5);
    const capped = await this.operation('learn_skill', { skillId });
    assert.equal(capped.state, 'rejected');
    const after = this.state.character_profile_response.profile.skillPoints;
    assert.equal(before - after, 5 - initial);
    return { initial, maximum, before, after, capped };
  }
  skill(slot) {
    const loadout = this.state.loadout_response; assert(loadout, 'No loadout');
    assert(Number.isInteger(slot) && slot >= 1 && slot <= 5);
    this.send('skill_use_request', c.join(c.vl(++this.requestId), c.uuid(loadout.characterId), c.vl(loadout.revision), c.vi(slot)));
  }
  revive() {
    const state = this.state.run_revive_state;
    assert(state?.dead && !state.failed && state.clickTicks === 0, 'Revive is not allowed yet');
    this.bot.respawn(); this.event('revive_requested', state);
  }
  spectate() {
    const state = this.state.run_revive_state;
    assert(state?.dead && state.failed, 'Spectate only after the server disables revival');
    this.stop(); this.bot.respawn(); this.event('spectate_requested', state);
  }
  dodge(direction) {
    assert(Number.isInteger(direction) && direction >= 0 && direction <= 3);
    this.send('dodge_request', c.vi(direction));
  }
  position() { const p = this.bot?.entity?.position; return p ? { x: p.x, y: p.y, z: p.z, health: this.bot.health } : null; }
  snapshot() { return { name: this.name, connected: !!this.bot && !this.bot._client.ended, gameMode: this.bot?.game?.gameMode, timeOfDay: this.bot?.time?.timeOfDay, position: this.position(), entities: Object.values(this.bot?.entities ?? {}).filter(e => e !== this.bot.entity && e.position && this.bot.entity?.position.distanceTo(e.position) <= 32).slice(0, 32).map(e => ({ id: e.id, name: e.name, position: e.position })), state: this.state, seq: this.sequence }; }
  stop() {
    clearInterval(this.task); this.task = null; this.bot?.clearControlStates();
    this.bot?.pathfinder?.setGoal(null);
    if (this.guarding && this.bot && !this.bot._client?.ended) this.send('guard_request', c.bool(false));
    this.guarding = false;
  }
  async move(x, z, timeout = 20000) {
    assert(Number.isFinite(x) && Number.isFinite(z));
    const p = this.position(); assert(p && Math.hypot(x - p.x, z - p.z) <= 256, 'Movement must stay within 256 blocks');
    this.stop();
    const until = Date.now() + timeout;
    let nextReport = 0;
    try {
      while (Date.now() < until) {
        const position = this.bot?.entity?.position;
        assert(position && this.bot.health > 0, 'Cannot move a disconnected or dead bot');
        if (Math.hypot(position.x - x, position.z - z) < 0.9) { this.event('arrived', this.position()); return; }
        // Same direct walking pattern as tools/autoplay; no block changes or teleport packets.
        await this.bot.lookAt(position.offset(x - position.x, this.bot.entity.height, z - position.z), true);
        this.bot.setControlState('forward', true);
        this.bot.setControlState('jump', !!(this.bot.entity.isInWater || this.bot.entity.isCollidedHorizontally));
        if (Date.now() > nextReport) { this.event('moving', { target: { x, z }, position: this.position() }); nextReport = Date.now() + 5000; }
        await sleep(100);
      }
      throw new Error(`Walking timed out: ${x},${z}; last=${JSON.stringify(this.position())}`);
    } finally { this.stop(); }
  }
  async town() {
    assert(this.bot?.entity && this.bot.health > 0, 'A live bot is required');
    const bot = this.bot;
    await bot.waitForChunksToLoad();
    // The server returns a player left in a finished run to town asynchronously after join; give it time before judging position.
    for (let i = 0; i < 40 && (Math.abs(bot.entity.position.x) > 256 || Math.abs(bot.entity.position.z) > 256); i++) await sleep(500);
    await bot.waitForChunksToLoad();
    if (Math.abs(bot.entity.position.x) > 32 || Math.abs(bot.entity.position.z) > 32) {
      // The playtest server sends a short view distance. Walk to the town edge
      // before scanning blocks that the server has not sent to the client yet.
      const x = Math.max(-28, Math.min(28, bot.entity.position.x));
      const z = Math.max(-28, Math.min(28, bot.entity.position.z));
      await this.move(x + .5, z + .5, 60000);
      await bot.waitForChunksToLoad();
    }
    const point = bot.entity.position.offset(-bot.entity.position.x, 64 - bot.entity.position.y, -bot.entity.position.z);
    // The generated world has water at (0,0). Do not park or idle bots there.
    // Coordinate-dependent matching must bypass Mineflayer's palette-only prefilter.
    const candidates = bot.findBlocks({ point, maxDistance: 48, count: 64, useExtraInfo: true, matching: block => {
      const p = block.position;
      if (!p || Math.abs(p.x) > 28 || Math.abs(p.z) > 28 || p.y < 32 || p.y > 94 || block.boundingBox !== 'block') return false;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        const floor = bot.blockAt(p.offset(dx, 0, dz));
        const above = [bot.blockAt(p.offset(dx, 1, dz)), bot.blockAt(p.offset(dx, 2, dz))];
        if (!floor || floor.boundingBox !== 'block' || above.some(b => !b || b.boundingBox !== 'empty' || ['water', 'lava'].includes(b.name))) return false;
      }
      return true;
    } });
    if (!candidates.length) {
      this.event('town_survey', this.townSurvey());
      // The whole registered town is a lake in this test world. Hold the normal
      // swim-up control rather than moving the player/world or bypassing entry.
      bot.setControlState('jump', true);
      await sleep(2000);
      const p = this.position();
      assert(p && p.health > 0 && Math.abs(p.x) <= 32 && Math.abs(p.z) <= 32 && p.y >= 32 && p.y <= 96, 'Cannot wait alive inside town');
      this.event('town_surface_wait', p); return p;
    }
    candidates.sort((a, b) => a.distanceTo(bot.entity.position) - b.distanceTo(bot.entity.position));
    this.event('town_ground', candidates[0]);
    await this.move(candidates[0].x + .5, candidates[0].z + .5, 90000);
    return this.position();
  }
  townSurvey() {
    const surface = [];
    for (let x = -24; x <= 24; x += 8) for (let z = -24; z <= 24; z += 8) {
      const point = this.bot.entity.position.offset(x - this.bot.entity.position.x, 96 - this.bot.entity.position.y, z - this.bot.entity.position.z);
      let found = null;
      for (let y = 96; y >= 32; y--) {
        point.y = y; const block = this.bot.blockAt(point);
        if (!block) { found = { x, z, unloaded: true }; break; }
        if (block.name !== 'air') { found = { x, z, y, name: block.name, boundingBox: block.boundingBox }; break; }
      }
      surface.push(found ?? { x, z, empty: true });
    }
    return surface;
  }
  fieldFight() { assert.equal(this.name, BOT_NAMES[0]); return this.fight(true); }
  evadeTelegraph() {
    const bot = this.bot, now = Date.now(), pos = bot.entity.position;
    if (!this.hazards.active(now).length) return false;
    const walkable = p => {
      const point = pos.offset(p.x - pos.x, 0, p.z - pos.z);
      const foot = bot.blockAt(point), head = bot.blockAt(point.offset(0, 1, 0)), ground = bot.blockAt(point.offset(0, -.5, 0));
      return foot?.boundingBox === 'empty' && head?.boundingBox === 'empty' && ground?.boundingBox === 'block';
    };
    const goal = this.hazards.escape(pos, now, walkable);
    bot.pathfinder.setGoal(null);
    bot.clearControlStates();
    if (goal) {
      if (this.guarding) { this.send('guard_request', c.bool(false)); this.guarding = false; }
      const point = pos.offset(goal.x - pos.x, 1.3, goal.z - pos.z);
      bot.lookAt(point, true).catch(error => this.event('error', { message: error.message }));
      bot.setControlState('forward', true);
      bot.setControlState('sprint', true);
      if (!this.evading) this.event('telegraph_evade', { from: this.position(), goal });
      this.evading = true;
      const imminent = this.hazards.active(now).some(g => now - g.started > 1150);
      if (imminent && this.state.combat_state_response?.dodgeCharges > 0 && now - (this.lastHazardDodge || 0) > 900) {
        this.dodge(0); this.lastHazardDodge = now;
      }
    } else if (this.evading) {
      this.event('telegraph_safe', this.position()); this.evading = false;
    }
    return goal ? 'moving' : this.hazards.active(now).some(g => contains(g.poly, pos)) ? 'blocked' : 'safe';
  }
  eatIfNeeded() {
    if (this.eating || this.bot.food >= 18 || this.bot.health >= 20 || Date.now() - (this.lastEat || 0) < 8000) return;
    const food = this.bot.inventory.items().find(item => ['bread', 'cooked_beef', 'cooked_porkchop', 'baked_potato', 'cooked_chicken', 'apple', 'golden_apple'].includes(item.name));
    if (!food) return;
    this.lastEat = Date.now(); this.eating = true;
    const held = this.bot.heldItem;
    this.bot.equip(food, 'hand').then(() => this.bot.consume())
      .then(() => this.event('food_consumed', { item: food.name }))
      .catch(error => this.event('food_unavailable', { message: error.message }))
      .finally(async () => { if (held && this.bot?.inventory.items().some(i => i.type === held.type)) await this.bot.equip(held, 'hand').catch(() => {}); this.eating = false; });
  }
  fight(field = false, origin) {
    this.stop(); const initial = origin || this.position(); assert(initial);
    assert(Math.hypot(initial.x - this.position().x, initial.z - this.position().z) <= 128);
    assert.notEqual(this.bot.game?.gameMode, 'spectator', 'A spectator cannot fight');
    this.send('combat_mode_request', c.bool(true));
    let lastAttack = 0, pendingLook = false, targetId = null, nextScan = 0;
    const { goals } = dependencies('mineflayer-pathfinder');
    // Attack only visible run husks/zombies inside the current run corridor.
    this.task = setInterval(() => {
      try {
      const bot = this.bot;
      if (!bot?.entity || bot.health <= 0) { this.stop(); return; }
        const hazard = !field && this.evadeTelegraph();
        if (hazard === 'moving' || hazard === 'blocked') { targetId = null; return; }
        this.eatIfNeeded();
        if (this.eating) return;
      const eye = bot.entity.position.offset(0, bot.entity.height, 0);
      const visible = e => { const d = e.position.offset(0, e.height * .7, 0).minus(eye); return !bot.world.raycast(eye, d.unit(), d.norm()); };
      const target = bot.nearestEntity(e => ['zombie', 'husk', 'drowned', 'skeleton', 'spider', 'stray', 'creeper', 'witch'].includes(e.name) && Math.abs(e.position.y - initial.y) < (field ? 16 : 5) && Math.abs(e.position.x - initial.x) < (field ? 24 : 8.6) && (field ? Math.abs(e.position.z - initial.z) < 24 : e.position.z > initial.z - 6 && e.position.z < initial.z + 75));
      if (Date.now() >= nextScan) {
        nextScan = Date.now() + 5000;
        this.event('combat_scan', { position: this.position(), target: target && { name: target.name, position: target.position, visible: visible(target), height: target.height, distance: bot.entity.position.distanceTo(target.position) }, gate: bot.blockAt?.(new (dependencies('vec3').Vec3)(Math.floor(initial.x), Math.floor(initial.y), Math.floor(initial.z) + 45))?.name });
      }
      if (!target) { bot.pathfinder.setGoal(null); targetId = null; bot.clearControlStates(); return; }
        const followRange = visible(target) ? 1 : 0;
        const gate = !field && !visible(target) && [27, 45, 64].find(offset => {
          const z = Math.floor(initial.z) + offset;
          return bot.entity.position.z < z + 1 && target.position.z > z + .5 && bot.blockAt?.(new (dependencies('vec3').Vec3)(Math.floor(initial.x), Math.floor(initial.y), z))?.name === 'air';
        });
        const followKey = gate ? `gate:${gate}` : `${target.id}:${followRange}`;
        if (!hazard && followKey !== targetId) {
          // The goal must cross the open centre; a mob beside iron bars can occupy an unwalkable goal block.
          bot.pathfinder.setGoal(gate ? new goals.GoalBlock(Math.floor(initial.x), Math.floor(initial.y), Math.floor(initial.z) + gate + 2) : new goals.GoalFollow(target, followRange), !gate);
          targetId = followKey;
        }
      const distance = bot.entity.position.distanceTo(target.position);
        if (hazard === 'safe') {
          targetId = null;
          const p = bot.entity.position, dx = target.position.x - p.x, dz = target.position.z - p.z, length = Math.hypot(dx, dz);
          const next = { x: p.x + dx / Math.max(length, .01) * .7, z: p.z + dz / Math.max(length, .01) * .7 };
          if (distance > 2.5 && !this.hazards.active(Date.now()).some(g => contains(g.poly, next))) {
            bot.lookAt(target.position.offset(0, target.height * .7, 0), true).catch(error => this.event('error', { message: error.message }));
            bot.setControlState('forward', true);
          }
        }
      if (distance < 3.1 && visible(target) && !pendingLook) {
        pendingLook = true;
        bot.lookAt(target.position.offset(0, target.height * 0.7, 0), true).catch(error => this.event('error', { message: error.message })).finally(() => { pendingLook = false; });
      }
      const guard = Date.now() - lastAttack >= 250;
      if (guard !== this.guarding) { this.send('guard_request', c.bool(guard)); this.guarding = guard; }
      // Conservative for both 20-tick two-handed and 16-tick sword/shield fixtures.
          // Approved B/C fixtures use 16-tick swords; retain one tick of network margin.
          const interval = this.name === BOT_NAMES[0] ? 1050 : 850;
        if (distance < 3.1 && visible(target) && Date.now() - lastAttack >= interval) { this.send('guard_request', c.bool(false)); this.guarding = false; bot.attack(target); this.event('attack_attempt', { targetId: target.id, metadata: target.metadata, weapon: bot.heldItem?.name, distance }); lastAttack = Date.now(); }
      } catch (error) { this.stop(); this.event('error', { message: error.message }); }
    }, 100);
    this.event('fight_started', initial);
  }
  async dropSocket() {
    const bot = this.bot; if (!bot) return;
    this.stop(); const after = this.sequence;
    bot._client.socket.destroy();
    try { await this.wait('end', () => true, after, 3000); } catch { bot._client.end('P4 test timeout'); }
  }
  async disconnect() {
    const bot = this.bot; if (!bot) return;
    this.stop(); const after = this.sequence;
    bot.quit('P4 test session finished');
    try { await this.wait('end', () => true, after, 3000); }
    catch { bot._client.end('P4 test timeout'); }
  }
}
module.exports = { DalmaruBot, BOT_NAMES, sleep, committed };
