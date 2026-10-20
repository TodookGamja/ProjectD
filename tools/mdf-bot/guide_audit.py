"""Read-only audit of the fresh bot-A guide character. No fixture mutation."""
import hashlib
import json
import sys
import uuid
import session

character = str(uuid.UUID(sys.argv[1]))
digest = bytearray(hashlib.md5(b"OfflinePlayer:P4BotA_1020").digest())
digest[6] = digest[6] & 15 | 48
digest[8] = digest[8] & 63 | 128
account = str(uuid.UUID(bytes=bytes(digest)))
owner = session.pg("psql", ["-Atc", f"SELECT count(*) FROM dalmaru.characters WHERE character_id='{character}' AND account_id='{account}' AND display_name='P4BotA_1020_P2'"])
assert owner.strip() == "1", "Read only the fresh guide character"
result = {}
for table in ["character_profiles", "character_wallet", "character_materials", "character_equipment", "character_supply_grants", "character_quest_progress", "character_professions"]:
    sql = f"SELECT coalesce(json_agg(t),'[]'::json) FROM (SELECT * FROM dalmaru.{table} WHERE character_id='{character}') t"
    result[table] = json.loads(session.pg("psql", ["-Atc", sql]))
print(json.dumps(result))
