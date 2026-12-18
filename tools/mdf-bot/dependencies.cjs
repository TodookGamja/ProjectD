const { createRequire } = require('node:module');
const path = require('node:path');
// Reuse the reviewed Minecraft MCP install without changing its configuration.
module.exports = process.env.MDF_BOT_DEPENDENCIES
  ? createRequire(path.resolve(process.env.MDF_BOT_DEPENDENCIES, 'package.json'))
  : require;
