// No connection on MCP startup. Connections use only the explicitly approved local test ports.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dependencies = require('./dependencies.cjs');
const { DalmaruBot, BOT_NAMES } = require('./bot.cjs');
const { Server } = dependencies('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = dependencies('@modelcontextprotocol/sdk/server/stdio.js');
const { ListToolsRequestSchema, CallToolRequestSchema } = dependencies('@modelcontextprotocol/sdk/types.js');
const stringify = value => JSON.stringify(value, (_, v) => typeof v === 'bigint' ? v.toString() : v);
const evidence = process.env.MDF_BOT_EVIDENCE || path.join(__dirname, 'evidence'); fs.mkdirSync(evidence, { recursive: true });
const log = path.join(evidence, `packets-${new Date().toISOString().replace(/[:.]/g, '-')}-${process.pid}.jsonl`);
const bots = new Map(BOT_NAMES.map(name => [name, new DalmaruBot(name, event => fs.appendFileSync(log, stringify(event) + '\n'))]));
const methods = ['connect', 'list', 'enroll', 'select', 'guideCreate', 'guideOperation', 'configureStats', 'dropSocket', 'configureWarrior', 'verifySkillCap', 'waypointList', 'storyState', 'storyAction', 'chooseWarrior', 'fieldFight', 'partyInvite', 'partyAccept', 'p4', 'enter', 'ready', 'brazier', 'claimMail', 'skill', 'dodge', 'revive', 'spectate', 'town', 'move', 'fight', 'stop', 'disconnect'];
const server = new Server({ name: 'dalmaru-p4-test-bot', version: '0.1.0' }, { capabilities: { tools: {} } });
server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: [
  { name: 'dalmaru_bot_action', description: 'Approved three test accounts on isolated localhost test ports only. No raw packets, console/GM commands, or arbitrary accounts.', inputSchema: { type: 'object', properties: { bot: { type: 'string', enum: BOT_NAMES }, action: { type: 'string', enum: methods }, args: { type: 'array' } }, required: ['bot', 'action'], additionalProperties: false } },
  { name: 'dalmaru_bot_observe', description: 'Read decoded protocol 34 state and recent events. Does not connect or move.', inputSchema: { type: 'object', properties: { bot: { type: 'string', enum: BOT_NAMES }, after: { type: 'integer', minimum: 0 } }, required: ['bot'], additionalProperties: false } }
] }));
let busy = false;
server.setRequestHandler(CallToolRequestSchema, async request => {
  try {
    const args = request.params.arguments ?? {};
    const bot = bots.get(args.bot); assert(bot, 'Unapproved bot account');
    let result;
    if (request.params.name === 'dalmaru_bot_observe') {
      assert(args.after === undefined || (Number.isSafeInteger(args.after) && args.after >= 0));
      result = { ...bot.snapshot(), events: bot.events.filter(e => e.seq > (args.after ?? bot.sequence - 50)), evidence: log };
    } else {
      assert.equal(request.params.name, 'dalmaru_bot_action');
      assert(methods.includes(args.action), 'Unsupported action');
      assert(Array.isArray(args.args ?? []) && (args.args?.length ?? 0) <= 3, 'Invalid arguments');
      if (args.action === 'p4' && ['invite', 'kick_vote'].includes(args.args?.[0])) {
        const target = args.args?.[1]?.characterId;
        assert([...bots.values()].some(member => member.state.request_context?.characterId === target), 'Party target must be one of the three selected test characters');
      }
      assert(!busy, 'Another bot action is running'); busy = true;
      try { result = await bot[args.action](...(args.args ?? [])); } finally { busy = false; }
      result ??= bot.snapshot();
    }
    return { content: [{ type: 'text', text: stringify(result) }] };
  } catch (error) { return { isError: true, content: [{ type: 'text', text: error.message }] }; }
});
let closing = false;
async function close() {
  if (closing) return; closing = true;
  await Promise.allSettled([...bots.values()].map(bot => bot.disconnect()));
  await server.close(); process.exit(0);
}
process.stdin.on('end', close); process.on('SIGINT', close); process.on('SIGTERM', close);
setTimeout(close, 30 * 60 * 1000).unref();
server.connect(new StdioServerTransport()).catch(error => { console.error(error.message); close(); });
