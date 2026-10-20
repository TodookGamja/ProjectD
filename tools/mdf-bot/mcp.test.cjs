const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const dependencies = require('./dependencies.cjs');
const { Client } = dependencies('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = dependencies('@modelcontextprotocol/sdk/client/stdio.js');
test('MCP initialize/list/observe does not connect to Minecraft; arbitrary account rejected', async () => {
  const client = new Client({ name: 'offline-unit-test', version: '1' });
  const transport = new StdioClientTransport({ command: process.execPath, args: [path.join(__dirname, 'mcp.cjs')], env: process.env.MDF_BOT_DEPENDENCIES ? { MDF_BOT_DEPENDENCIES: process.env.MDF_BOT_DEPENDENCIES } : {} });
  try {
    await client.connect(transport);
    const tools = await client.listTools(); assert.equal(tools.tools.length, 2);
    const response = await client.callTool({ name: 'dalmaru_bot_observe', arguments: { bot: 'P4BotA_1020' } });
    const observed = JSON.parse(response.content[0].text);
    assert.equal(observed.connected, false); assert.deepEqual(observed.events, []);
    const refused = await client.callTool({ name: 'dalmaru_bot_action', arguments: { bot: 'ClaudeBot', action: 'connect' } });
    assert.equal(refused.isError, true);
    const foreignTarget = await client.callTool({ name: 'dalmaru_bot_action', arguments: { bot: 'P4BotA_1020', action: 'p4', args: ['invite', { characterId: '00000000-0000-4000-8000-000000000001' }] } });
    assert.equal(foreignTarget.isError, true); assert.match(foreignTarget.content[0].text, /three selected test characters/);
  } finally { await client.close(); }
});
