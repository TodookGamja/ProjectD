// DalmaruPayloads at a5aa5ff. Composite UUIDs are two signed VarLongs;
// readUUID/writeUUID in operation/loadout codecs instead use 16 fixed bytes.
const assert = require('node:assert/strict');
const PROTOCOL = 35;
const join = (...parts) => Buffer.concat(parts);
function integer(value, bits) {
  value = BigInt.asUintN(bits, BigInt(value));
  const out = [];
  do { let byte = Number(value & 127n); value >>= 7n; if (value) byte |= 128; out.push(byte); } while (value);
  return Buffer.from(out);
}
const vl = value => integer(value, 64);
const vi = value => integer(value, 32);
const bool = value => Buffer.from([value ? 1 : 0]);
function str(value, max = 32767) {
  assert.equal(typeof value, 'string');
  assert(value.length <= max, 'String exceeds Java UTF-16 limit');
  const bytes = Buffer.from(value, 'utf8');
  assert(bytes.length <= max * 3, 'Encoded string too long');
  return join(vi(bytes.length), bytes);
}
function uuid(value) {
  assert.match(value, /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i);
  return Buffer.from(value.replaceAll('-', ''), 'hex');
}
const uuidVar = value => { const b = uuid(value); return join(vl(b.readBigInt64BE()), vl(b.readBigInt64BE(8))); };
class Reader {
  constructor(bytes) { this.bytes = bytes; this.offset = 0; }
  take(size) { assert(Number.isInteger(size) && size >= 0 && this.offset + size <= this.bytes.length, 'Truncated payload'); const b = this.bytes.subarray(this.offset, this.offset + size); this.offset += size; return b; }
  integer(bits) {
    let value = 0n;
    for (let i = 0; i < Math.ceil(bits / 7); i++) {
      const byte = this.take(1)[0]; value |= BigInt(byte & 127) << BigInt(i * 7);
      if (!(byte & 128)) {
        assert(value < (1n << BigInt(bits)), 'Integer overflow');
        return BigInt.asIntN(bits, value);
      }
    }
    throw new Error('Overlong VarInt/VarLong');
  }
  vl() { return this.integer(64); }
  vi() { return Number(this.integer(32)); }
  bool() { const n = this.take(1)[0]; assert(n <= 1, 'Invalid boolean'); return n === 1; }
  str(max = 32767) { const n = this.vi(); assert(n >= 0 && n <= max * 3, 'Invalid string length'); const s = this.take(n).toString('utf8'); assert(s.length <= max && !s.includes('\ufffd'), 'Invalid UTF-8'); return s; }
  uuid(fixed = false) { const b = fixed ? this.take(16) : join(fixedLong(this.vl()), fixedLong(this.vl())); const h = b.toString('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; }
  list(read) { const n = this.vi(); assert(n >= 0 && n <= 4096, 'Invalid collection length'); return Array.from({ length: n }, () => read(this)); }
  end() { assert.equal(this.offset, this.bytes.length, 'Unexpected trailing bytes'); }
}
function fixedLong(n) { const b = Buffer.alloc(8); b.writeBigInt64BE(n); return b; }
function profile(r) {
  return { level: r.vi(), experience: r.vl(), points: r.vi(), strength: r.vi(), dexterity: r.vi(), arcana: r.vi(), vitality: r.vi(), spirit: r.vi(), freeReset: r.bool(), skillPoints: r.vi(), profession: r.str(), branch: r.str(32), advance30: r.bool(), advance50: r.bool(), advance60: r.bool(), rogueReset: r.bool(), revision: r.vl() };
}
const decoders = {
  story_state_response: r => ({ requestId: r.vl(), characterId: r.uuid(), state: JSON.parse(r.str(16384)) }),
  welcome: r => ({ protocol: r.vi() }),
  character_selection_ready: r => ({ ready: r.bool() }),
  character_list_response: r => ({ requestId: r.vl(), status: r.str(), characters: r.list(r => ({ id: r.uuid(), slot: r.vi(), name: r.str(), active: r.bool(), pendingDeletion: r.bool() })) }),
  character_create_response: r => ({ requestId: r.vl(), id: r.uuid(), slot: r.vi(), name: r.str(), accepted: r.bool(), replayed: r.bool(), status: r.str() }),
  character_select_response: r => ({ requestId: r.vl(), id: r.uuid(), accepted: r.bool(), replayed: r.bool(), status: r.str() }),
  character_profile_response: r => ({ id: r.uuid(), profile: profile(r) }),
  request_context: r => ({ generation: r.vl(), characterId: r.uuid(true) }),
  operation_receipt: r => ({ requestId: r.vl(), operationId: r.uuid(true), eventId: r.uuid(true), state: r.str(32), result: r.str(8192), replayed: r.bool() }),
  waypoint_response: r => ({ requestId: r.vl(), characterId: r.uuid(), status: r.str(), waypoints: r.list(r => r.str(128)) }),
  run_response: r => ({ requestId: r.vl(), accepted: r.bool(), runId: r.uuid(), partySize: r.vi(), scalingTier: r.vi(), state: r.str(), status: r.str(), difficulty: r.str() }),
  run_revive_state: r => ({ dead: r.bool(), remaining: r.vi(), clickTicks: r.vi(), autoTicks: r.vi(), failed: r.bool() }),
  p4_state: r => ({ requestId: r.vl(), status: r.str(16), rosterRevision: r.vi(), stageRevision: r.vi(), reason: r.str(256) }),
  p4_brazier_hud: r => ({ revision: r.vl(), lit: r.vi(), total: r.vi(), remaining: r.vi(), result: r.str(32), neglect: r.str(16), neglectTicks: r.vi(), bosses: r.str(256) }),
  loadout_response: r => ({ requestId: r.vl(), characterId: r.uuid(true), revision: r.vl(), slots: Array.from({ length: 5 }, () => r.str(128)), editable: r.bool(), status: r.str(512) }),
  skill_learn_response: r => ({ requestId: r.vl(), accepted: r.bool(), status: r.str(), profile: profile(r) }),
  skill_ranks_response: r => ({ requestId: r.vl(), ranks: r.list(r => ({ skill: r.str(), rank: r.vi() })) }),
  combat_state_response: r => ({ stamina: r.vi(), maxStamina: r.vi(), inCombat: r.bool(), combatMode: r.bool(), remainingTicks: r.vi(), slots: Array.from({ length: 5 }, () => ({ cooldown: r.vi(), skill: r.str(128) })), dodgeCharges: r.vi(), guard: r.vi(), resourceKind: r.str(32), resourceCurrent: r.vi(), resourceMaximum: r.vi() })
};
function decode(channel, bytes) {
  const decoder = decoders[channel];
  if (!decoder) return { rawHex: bytes.toString('hex') };
  const r = new Reader(bytes); const result = decoder(r); r.end(); return result;
}
module.exports = { PROTOCOL, join, vl, vi, bool, str, uuid, uuidVar, Reader, decode };
