const test = require('node:test');
const assert = require('node:assert/strict');
const { DalmaruBot } = require('./bot.cjs');
test('Grok P3 port25570 is rejected before a bot can connect', () => {
  const { spawnSync } = require('node:child_process');
  const child = spawnSync(process.execPath, ['-e', "require('./bot.cjs')"], { cwd: __dirname, env: { ...process.env, MDF_BOT_PORT: '25570' }, encoding: 'utf8' });
  assert.notEqual(child.status, 0); assert.match(child.stderr, /Approved isolated test ports only/);
});
test('throttled character list is not treated as an empty account', async () => {
  const bot = new DalmaruBot('P4BotA_1020');
  bot.request = async () => ({ status: '요청이 너무 빠릅니다. 잠시 후 다시 시도하세요.', characters: [] });
  await assert.rejects(bot.guideCreate(), /요청이 너무 빠릅니다/);
});
test('skill cap guide conserves points and uses normal capped operation', async () => {
  const bot = new DalmaruBot('P4BotB_1020'); let rank = 1;
  bot.state.character_profile_response = { profile: { profession: 'WARRIOR', skillPoints: 9 } };
  bot.request = async channel => channel === 'loadout_request' ? { editable: true } : { ranks: [{ skill: 'skill.warrior.sweep', rank }] };
  bot.operation = async () => {
    if (rank === 5) return { state: 'rejected' };
    rank++; bot.state.character_profile_response.profile.skillPoints--;
    return { state: 'completed', eventCount: 1 };
  };
  const result = await bot.verifySkillCap();
  assert.equal(result.after, 5); assert.equal(result.capped.state, 'rejected');
});
test('guide actions cannot mutate the old fixture or a different deletion target', async () => {
  const bot = new DalmaruBot('P4BotA_1020');
  bot.guideCharacterId = 'fresh';
  bot.state.request_context = { characterId: 'old-fixture' };
  assert.throws(() => bot.guideOperation('reset_stats', {}));
  assert.throws(() => bot.guideOperation('delete_character', { characterId: 'old-fixture' }));
  bot.state.request_context.characterId = 'fresh';
  bot.operation = async (operation, body) => ({ operation, body });
  assert.equal((await bot.guideOperation('reset_stats', {})).operation, 'reset_stats');
  assert.throws(() => new DalmaruBot('P4BotB_1020').guideOperation('reset_stats', {}));
});
test('fresh guide character uses a free slot and preserves the fixture', async () => {
  const bot = new DalmaruBot('P4BotA_1020');
  bot.list = async () => ({ characters: [{ id: 'fixture', slot: 1, name: 'P4BotA_1020' }] });
  bot.request = async (channel, args) => {
    assert.equal(channel, 'character_create_request');
    assert.deepEqual(args[0], Buffer.from([2]));
    return { accepted: true, id: 'new-guide' };
  };
  bot.select = async id => ({ accepted: id === 'new-guide' });
  assert.equal((await bot.guideCreate()).id, 'new-guide');
});
