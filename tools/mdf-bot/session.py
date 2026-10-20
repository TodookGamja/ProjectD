"""P4-only backup/fixture/session runner. Never call before the app restart approval."""
import argparse
import contextlib
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import time
import uuid

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SERVER = Path(os.environ.get("MDF_BOT_SERVER", str(ROOT.parent / "p4-playtest" / "server"))).resolve()
EVIDENCE = Path(os.environ.get("MDF_BOT_EVIDENCE", str(HERE / "evidence"))).resolve()
PORT = int(os.environ.get("MDF_BOT_PORT", "25569"))
NAMES = [f"P4Bot{x}_1020" for x in "ABC"]
DATABASE = os.environ.get("MDF_BOT_DATABASE", "oscar_p4_playtest")
assert (PORT, DATABASE, SERVER.parent.name) in (
    (25569, "oscar_p4_playtest", "p4-playtest"),
    (25571, "oscar_p4_playtest_b", "p4-playtest-b"),
), "Only approved P4 test instances"


def now():
    return dt.datetime.now(dt.timezone.utc).isoformat()


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding="utf-8")


def preflight():
    assert (ROOT / "server-project").is_dir()
    assert SERVER.is_dir() and SERVER.parent.name in ("p4-playtest", "p4-playtest-b")
    properties = {}
    for line in (SERVER / "server.properties").read_text(encoding="utf-8").splitlines():
        if "=" in line and not line.startswith("#"):
            key, value = line.split("=", 1)
            properties[key.strip()] = value.strip()
    assert properties.get("server-port") == "25569", "Unexpected server port"
    assert properties.get("online-mode") == "false", "Unexpected authentication mode; do not change it"
    with socket.socket() as sock:
        assert sock.connect_ex(("127.0.0.1", PORT)) != 0, "P4 port already in use; refusing to adopt or stop another process"


@contextlib.contextmanager
def lock():
    hive = Path(os.environ["HIVE_ROOT"])
    file = hive / "locks" / "p3_full_regression.lock"
    inherited = os.environ.get("MDF_BOT_LOCK_TOKEN")
    if inherited:
        assert json.loads(file.read_text(encoding="utf-8")).get("token") == inherited
        yield
        return
    token = str(uuid.uuid4())
    with file.open("x", encoding="utf-8") as stream:
        json.dump({"owner": "oscar-mdf-bot", "token": token, "started": now()}, stream)
    try:
        os.environ["MDF_BOT_LOCK_TOKEN"] = token
        yield
    finally:
        os.environ.pop("MDF_BOT_LOCK_TOKEN", None)
        if file.exists() and json.loads(file.read_text(encoding="utf-8")).get("token") == token:
            file.unlink()


def pg(tool, args, sql=None):
    program = shutil.which(tool) or str(Path(os.environ.get("ProgramFiles", "C:/Program Files")) / "PostgreSQL/18/bin" / (tool + ".exe"))
    assert Path(program).is_file(), f"{tool} is required; no software will be installed automatically"
    password = os.environ.get("DALMARU_DB_PASSWORD")
    assert password, "DB credential unavailable; stop and report"
    env = {key: value for key, value in os.environ.items() if not key.startswith("PG")}
    env.update(PGPASSWORD=password, PGCONNECT_TIMEOUT="5", PGCLIENTENCODING="UTF8")
    command = [program, "-h", "127.0.0.1", "-p", "15432", "-U", os.environ.get("DALMARU_DB_USER", "postgres"), "-d", DATABASE] + args
    result = subprocess.run(command, input=sql, capture_output=True, text=True, encoding="utf-8", env=env, timeout=120)
    if result.returncode:
        # Authentication failure is terminal: never fetch another credential or retry.
        message = result.stderr.replace(password, "[redacted]")
        raise RuntimeError(f"{tool} failed; stop without retry: {message[-1000:]}")
    return result.stdout


def backup():
    file = EVIDENCE / "pre-bot.dump"
    assert not file.exists(), "Backup already exists; preserve it"
    started = now()
    pg("pg_dump", ["--format=custom", "--file", str(file)])
    restore = shutil.which("pg_restore") or "C:/Program Files/PostgreSQL/18/bin/pg_restore.exe"
    subprocess.run([restore, "--list", str(file)], stdout=subprocess.DEVNULL, check=True, timeout=30)
    assert file.stat().st_size > 0
    write_json(EVIDENCE / "backup.json", {"database": DATABASE, "started": started, "completed": now(), "file": str(file), "sha256": hashlib.sha256(file.read_bytes()).hexdigest(), "bytes": file.stat().st_size})


def fixture_sql(enrollment, started):
    assert set(enrollment) == set(NAMES), "Exactly three enrolled bots required"
    rows = []
    for name in NAMES:
        character = str(uuid.UUID(enrollment[name]["characterId"]))
        digest = bytearray(hashlib.md5(("OfflinePlayer:" + name).encode()).digest())
        digest[6] = (digest[6] & 15) | 48
        digest[8] = (digest[8] & 63) | 128
        account = str(uuid.UUID(bytes=bytes(digest)))
        rows.append(f"('{character}'::uuid,'{account}'::uuid,'{name}')")
    # Level 1 starts with five zero stats. Fourteen level-ups grant 14*5=70
    # unspent stat points; profession selection through the client grants skills.
    started = dt.datetime.fromisoformat(started).isoformat()
    return """BEGIN;
SET LOCAL lock_timeout='2s'; SET LOCAL statement_timeout='5s';
CREATE TEMP TABLE bot_fixture(character_id uuid,account_id uuid,name text) ON COMMIT DROP;
INSERT INTO bot_fixture VALUES """ + ",".join(rows) + f""";
DO $$ BEGIN
 IF current_database() <> '{DATABASE}' THEN RAISE EXCEPTION 'Wrong database'; END IF;
 IF (SELECT count(*) FROM bot_fixture b JOIN dalmaru.characters c USING(character_id,account_id)
 JOIN dalmaru.accounts a USING(account_id) JOIN dalmaru.character_profiles p USING(character_id)
 WHERE c.display_name=b.name AND c.slot=1 AND c.created_at >= '{started}'::timestamptz
 AND a.created_at >= '{started}'::timestamptz AND p.level=1 AND p.experience=0
 AND p.unspent_stat_points=0 AND p.strength+p.dexterity+p.arcana+p.vitality+p.spirit=0
 AND (SELECT count(*) FROM dalmaru.characters s WHERE s.account_id=b.account_id)=1) <> 3
 THEN RAISE EXCEPTION 'Fixture may only change the three fresh Lv1 characters'; END IF;
END $$;
UPDATE dalmaru.character_profiles p SET level=15,experience=0,unspent_stat_points=70
FROM bot_fixture b WHERE b.character_id=p.character_id;
-- Same placeholder equipment rule as EquipmentRepository.listOrCreate. No invented stats.
INSERT INTO dalmaru.character_equipment(equipment_id,character_id,slot_id,item_id,required_level,bound)
SELECT gen_random_uuid(),b.character_id,s,'starter.slot.'||s,1,TRUE
FROM bot_fixture b CROSS JOIN generate_series(0,8) s
ON CONFLICT(character_id,slot_id) DO NOTHING;
COMMIT;
"""


def fixture():
    data = json.loads((EVIDENCE / "backup.json").read_text(encoding="utf-8"))
    file = Path(data["file"])
    assert data["database"] == DATABASE and file.resolve() == (EVIDENCE / "pre-bot.dump").resolve()
    assert hashlib.sha256(file.read_bytes()).hexdigest() == data["sha256"], "Backup was changed"
    enrollment = json.loads((EVIDENCE / "enrollment.json").read_text(encoding="utf-8"))
    sql = fixture_sql(enrollment, data["started"])
    result = pg("psql", ["-X", "-v", "ON_ERROR_STOP=1", "-f", "-"], sql)
    write_json(EVIDENCE / "fixture.json", {"completed": now(), "database": DATABASE, "characters": enrollment, "method": "Lv15, XP0, 70 unspent points, base stats unchanged; starter.slot.0..8 unchanged rule", "psql": result})


def mailbox():
    enrollment = json.loads((EVIDENCE / "enrollment.json").read_text(encoding="utf-8"))
    assert set(enrollment) == set(NAMES)
    ids = ",".join("'" + str(uuid.UUID(enrollment[name]["characterId"])) + "'::uuid" for name in NAMES)
    sql = f"SELECT coalesce(json_agg(row_to_json(m)),'[]'::json) FROM (SELECT event_id,character_id,source_run_id,item_id,claimed_at FROM dalmaru.character_mailbox WHERE character_id IN ({ids}) ORDER BY event_id) m;"
    return json.loads(pg("psql", ["-X", "-t", "-A", "-v", "ON_ERROR_STOP=1", "-c", sql]).strip())


def bot_snapshot():
    enrollment = json.loads((EVIDENCE / "enrollment.json").read_text(encoding="utf-8"))
    ids = ",".join("'" + str(uuid.UUID(enrollment[name]["characterId"])) + "'::uuid" for name in NAMES)
    tables = ["character_profiles", "character_quest_progress", "character_professions", "character_equipment"]
    parts = [f"'{table}',(SELECT coalesce(json_agg(row_to_json(t)),'[]'::json) FROM (SELECT * FROM dalmaru.{table} WHERE character_id IN ({ids}) ORDER BY character_id) t)" for table in tables]
    sql = "SELECT json_build_object(" + ",".join(parts) + ");"
    return json.loads(pg("psql", ["-X", "-t", "-A", "-v", "ON_ERROR_STOP=1", "-c", sql]).strip())


def profession_fixture_sql(enrollment, catalog):
    ids = [str(uuid.UUID(enrollment[name]["characterId"])) for name in NAMES[1:]]
    assert len(set(ids)) == 2 and str(uuid.UUID(enrollment[NAMES[0]]["characterId"])) not in ids
    equipment = catalog["equipment"]
    assert equipment["levels"] == [10, 15, 20]
    weapon = next(w for w in equipment["weapons"] if w["id"] == "two_handed_sword")
    assert weapon["enabled"] and weapon["profession"] == "WARRIOR"
    gear = [(0, "pilot.weapon.two_handed_sword.15", "WARRIOR")]
    gear += [(part["slot"], f"pilot.armor.heavy.{part['id']}.15", "") for part in equipment["parts"]]
    gear += [(item["slot"], f"pilot.accessory.{item['id']}.15", "") for item in equipment["accessories"]]
    assert sorted(slot for slot, _, _ in gear) == [0, 2, 3, 4, 5, 6, 7, 8]
    char_rows = ",".join(f"('{value}'::uuid)" for value in ids)
    gear_rows = ",".join(f"({slot},'{item}',15,'{job}')" for slot, item, job in gear)
    return f"""-- god 6cb418: A actual route blocked; synthetic gate evidence for B/C only.
-- CharacterRepository.professionGateFlags/pilot-2 + ContentCatalog equipment IDs.
-- This is not evidence that B/C completed P2 gameplay. No A/clear/reward rows changed.
BEGIN;
SET LOCAL lock_timeout='2s'; SET LOCAL statement_timeout='5s';
CREATE TEMP TABLE target_bots(character_id uuid) ON COMMIT DROP;
INSERT INTO target_bots VALUES {char_rows};
DO $$ BEGIN
 IF current_database()<>'{DATABASE}' THEN RAISE EXCEPTION 'Wrong database'; END IF;
 IF (SELECT count(*) FROM target_bots b JOIN dalmaru.character_profiles p USING(character_id)
 WHERE p.level=15 AND p.strength=35 AND p.vitality=35 AND p.unspent_stat_points=0
 AND NOT EXISTS(SELECT 1 FROM dalmaru.character_professions j WHERE j.character_id=b.character_id))<>2
 THEN RAISE EXCEPTION 'Only the two unprofessioned Lv15 bot fixtures are allowed'; END IF;
END $$;
INSERT INTO dalmaru.character_quest_progress(character_id,quest_id,content_version,state,progress_count,claimed_at)
SELECT b.character_id,f.id,'pilot-2',f.state,f.progress,CASE WHEN f.state='REWARDED' THEN CURRENT_TIMESTAMP ELSE NULL END
FROM target_bots b CROSS JOIN (VALUES
 ('profession.warrior.village_visit','COMPLETED',0),
 ('profession.warrior.trial','COMPLETED',200),
 ('story.four_paths','REWARDED',300)) f(id,state,progress)
ON CONFLICT DO NOTHING;
-- A two-handed main weapon requires an empty equipped offhand.
UPDATE dalmaru.character_equipment e SET location='INVENTORY',slot_id=NULL
FROM target_bots b WHERE e.character_id=b.character_id AND e.location='EQUIPPED'
 AND e.slot_id=1 AND e.item_id='starter.slot.1';
UPDATE dalmaru.character_equipment e SET item_id=g.item,required_level=g.level,profession=g.profession
FROM target_bots b CROSS JOIN (VALUES {gear_rows}) g(slot,item,level,profession)
WHERE e.character_id=b.character_id AND e.location='EQUIPPED' AND e.slot_id=g.slot
 AND e.item_id LIKE 'starter.slot.%' AND e.enhancement=0 AND e.refinement_grade=0;
DO $$ BEGIN
 IF (SELECT count(*) FROM target_bots b JOIN dalmaru.character_equipment e USING(character_id)
 WHERE e.location='EQUIPPED' AND e.required_level=15)<>16
 THEN RAISE EXCEPTION 'Expected eight ordinary Lv15 equipment pieces per bot'; END IF;
END $$;
COMMIT;
"""


def profession_fixture():
    result = json.loads((EVIDENCE / "results-profession.json").read_text(encoding="utf-8"))
    assert result.get("error") or any(check["result"] == "BLOCKED" for check in result["checks"]), "A must have a recorded actual-route blocker"
    assert not any(check["name"] == "A actual profession" and check["result"] == "PASS" for check in result["checks"]), "Successful A must be copied rather than replaced by synthetic evidence"
    backup_info = json.loads((EVIDENCE / "backup.json").read_text(encoding="utf-8"))
    assert hashlib.sha256(Path(backup_info["file"]).read_bytes()).hexdigest() == backup_info["sha256"]
    enrollment = json.loads((EVIDENCE / "enrollment.json").read_text(encoding="utf-8"))
    catalog = json.loads((ROOT / "server-project/src/main/resources/content/pilot.json").read_text(encoding="utf-8"))
    before = bot_snapshot()
    write_json(EVIDENCE / "before-profession-fixture.json", before)
    sql = profession_fixture_sql(enrollment, catalog)
    fixture_file = HERE / "fixtures" / "BC_PROFESSION_FALLBACK.sql"
    fixture_file.parent.mkdir(exist_ok=True)
    fixture_file.write_text(sql, encoding="utf-8")
    pg("psql", ["-X", "-v", "ON_ERROR_STOP=1", "-f", "-"], sql)
    after = bot_snapshot()
    write_json(EVIDENCE / "after-profession-fixture.json", after)
    actor = enrollment[NAMES[0]]["characterId"]
    for table in before:
        original = sorted((row for row in before[table] if row["character_id"] == actor), key=lambda row: json.dumps(row, sort_keys=True))
        actual = sorted((row for row in after[table] if row["character_id"] == actor), key=lambda row: json.dumps(row, sort_keys=True))
        assert original == actual, "A rows must remain unchanged"
    write_json(EVIDENCE / "profession-fixture.json", {"completed": now(), "sql": str(fixture_file), "A_unchanged": True, "scope": NAMES[1:], "method": "synthetic gate3 + catalog Lv15 gear; profession/skill points still granted by normal client selection"})


def fix_offhand():
    assert (EVIDENCE / "profession-fixture.json").is_file()
    enrollment = json.loads((EVIDENCE / "enrollment.json").read_text(encoding="utf-8"))
    ids = ",".join("'" + str(uuid.UUID(enrollment[name]["characterId"])) + "'::uuid" for name in NAMES[1:])
    sql = f"""-- Correct the bot fixture, not the server. Preserve offhand items in inventory.
BEGIN;
DO $$ BEGIN IF current_database()<>'{DATABASE}' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
UPDATE dalmaru.character_equipment e SET location='INVENTORY',slot_id=NULL
WHERE e.character_id IN ({ids}) AND e.location='EQUIPPED' AND e.slot_id=1 AND e.item_id='starter.slot.1'
AND EXISTS(SELECT 1 FROM dalmaru.character_equipment w WHERE w.character_id=e.character_id AND w.location='EQUIPPED' AND w.slot_id=0 AND w.item_id='pilot.weapon.two_handed_sword.15');
COMMIT;
"""
    before = bot_snapshot()
    write_json(EVIDENCE / "before-twohand-fix.json", before)
    (HERE / "fixtures/BC_TWO_HAND_OFFHAND.sql").write_text(sql, encoding="utf-8")
    pg("psql", ["-X", "-v", "ON_ERROR_STOP=1", "-f", "-"], sql)
    after = bot_snapshot()
    write_json(EVIDENCE / "after-twohand-fix.json", after)
    a = enrollment[NAMES[0]]["characterId"]
    for table in before:
        assert sorted((r for r in before[table] if r["character_id"] == a), key=str) == sorted((r for r in after[table] if r["character_id"] == a), key=str)


def shield_fixture():
    assert (EVIDENCE / "profession-fixture.json").is_file()
    backup_info = json.loads((EVIDENCE / "backup.json").read_text(encoding="utf-8"))
    assert hashlib.sha256(Path(backup_info["file"]).read_bytes()).hexdigest() == backup_info["sha256"]
    enrollment = json.loads((EVIDENCE / "enrollment.json").read_text(encoding="utf-8"))
    sql = (HERE / "fixtures/BC_SWORD_SHIELD.sql").read_text(encoding="utf-8")
    assert set(enrollment) == set(NAMES)
    assert enrollment[NAMES[0]]["characterId"] not in sql
    assert all(enrollment[name]["characterId"] in sql for name in NAMES[1:])
    catalog = json.loads((ROOT / "server-project/src/main/resources/content/pilot.json").read_text(encoding="utf-8"))["equipment"]
    assert next(w for w in catalog["weapons"] if w["id"] == "sword_shield")["profession"] == "WARRIOR"
    assert "shield" in catalog["weaponSlots"]["sword_shield"]["offhands"] and 15 in catalog["levels"]
    before = bot_snapshot()
    write_json(EVIDENCE / "before-shield-fixture.json", before)
    pg("psql", ["-X", "-v", "ON_ERROR_STOP=1", "-f", "-"], sql)
    after = bot_snapshot()
    write_json(EVIDENCE / "after-shield-fixture.json", after)
    actor = enrollment[NAMES[0]]["characterId"]
    for table in before:
        original, actual = before[table], after[table]
        if table == "character_equipment":
            original = [row for row in original if row["character_id"] == actor]
            actual = [row for row in actual if row["character_id"] == actor]
        assert sorted(original, key=str) == sorted(actual, key=str), "Only B/C equipment may change"
    write_json(EVIDENCE / "shield-fixture.json", {"completed": now(), "scope": NAMES[1:], "method": "catalog Lv15 sword_shield + shield; no stat/profile/quest/profession changes"})


def run(mode):
    assert (EVIDENCE / "backup.json").is_file(), "Back up before the first bot connection"
    if mode != "enroll":
        assert (EVIDENCE / "fixture.json").is_file(), "Prepare the approved Lv15 fixture first"
    env = os.environ.copy()
    assert env.get("DALMARU_DB_PASSWORD"), "Missing credential; stop"
    env.update(DALMARU_DB_NAME=DATABASE, DALMARU_DB_HOST="localhost", DALMARU_DB_PORT="15432")
    server = client = None
    result = {"started": now(), "mode": mode, "database": DATABASE, "server_jar_sha256": hashlib.sha256((SERVER / "mods/dalmaru-0.1.0.jar").read_bytes()).hexdigest()}
    try:
        with (EVIDENCE / f"server-{mode}.log").open("w", encoding="utf-8") as log:
            server = subprocess.Popen(["java", "-Xmx2G", "-jar", "fabric-server-launch.jar", "--port", str(PORT), "nogui"], cwd=SERVER, env=env, stdin=subprocess.PIPE, stdout=log, stderr=subprocess.STDOUT, text=True, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
            result["server_pid"] = server.pid
            write_json(EVIDENCE / f"processes-{mode}.json", result)
            for _ in range(120):
                if server.poll() is not None:
                    raise RuntimeError("P4 server exited during startup; inspect the P4 log")
                if "Done (" in (EVIDENCE / f"server-{mode}.log").read_text(encoding="utf-8", errors="replace"):
                    break
                time.sleep(.5)
            else:
                raise RuntimeError("P4 server startup timeout")
            client = subprocess.Popen([shutil.which("node"), str(HERE / "scenario.cjs"), mode], cwd=HERE, env=env)
            result["client_pid"] = client.pid
            write_json(EVIDENCE / f"processes-{mode}.json", result)
            code = client.wait(timeout=47 * 60)
            if code:
                raise RuntimeError(f"Bot scenario failed with code {code}; see evidence, do not patch server")
    finally:
        if client and client.poll() is None:
            client.terminate()
            client.wait(timeout=10)
        if server and server.poll() is None:
            try:
                server.stdin.write("stop\n")
                server.stdin.flush()
                server.wait(timeout=30)
            except (OSError, subprocess.TimeoutExpired):
                server.terminate()
                server.wait(timeout=10)
        result.update(ended=now(), server_exit=None if server is None else server.returncode, client_exit=None if client is None else client.returncode)
        write_json(EVIDENCE / f"processes-{mode}.json", result)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("phase", choices=["backup", "enroll", "fixture", "profession-fixture", "fix-offhand", "shield-fixture", "play", "solo", "duo", "controls", "votes", "profession", "mailbox", "focus-solo", "focus-votes", "p1p2", "guide-checks"])
    args = parser.parse_args()
    EVIDENCE.mkdir(exist_ok=True)
    if args.phase != "mailbox":
        preflight()
    with lock():
        if args.phase == "mailbox":
            print(json.dumps(mailbox()))
            return
        elif args.phase == "backup":
            backup()
        elif args.phase == "fixture":
            fixture()
        elif args.phase == "profession-fixture":
            profession_fixture()
        elif args.phase == "fix-offhand":
            fix_offhand()
        elif args.phase == "shield-fixture":
            shield_fixture()
        else:
            run(args.phase)
    print(f"{args.phase}: finished (P4 only)")


if __name__ == "__main__":
    main()
