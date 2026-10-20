import unittest
import uuid
import json
import tempfile
import copy
import hashlib
from pathlib import Path
from unittest.mock import patch
import session
from session import fixture_sql, profession_fixture_sql, ROOT, NAMES


class FixtureSafety(unittest.TestCase):
    def test_bot_mailbox_does_not_acquire_or_change_fixture_regression_lock(self):
        import io
        with tempfile.TemporaryDirectory() as tmp:
            hive = Path(tmp); (hive / 'locks').mkdir()
            lock = hive / 'locks/p3_full_regression.lock'
            original = b'{"owner":"grok","token":"other-fixture-run"}'
            lock.write_bytes(original)
            with patch.dict('os.environ', {'HIVE_ROOT': str(hive)}), patch.object(session, 'EVIDENCE', hive), patch.object(session, 'mailbox', return_value=[]), patch('sys.argv', ['session.py', 'mailbox']), patch('sys.stdout', new_callable=io.StringIO):
                session.main()
            self.assertEqual(lock.read_bytes(), original)
    def test_exact_three_fresh_accounts_and_normal_level_formula(self):
        enrollment = {name: {"characterId": str(uuid.UUID(int=i + 1))} for i, name in enumerate(NAMES)}
        sql = fixture_sql(enrollment, "2026-10-20T00:21:06+00:00")
        self.assertIn("current_database() <> 'oscar_p4_playtest'", sql)
        self.assertIn("p.level=1 AND p.experience=0", sql)
        self.assertIn("a.created_at >=", sql)
        self.assertIn("unspent_stat_points=70", sql)
        self.assertIn("starter.slot.", sql)
        self.assertNotIn("UPDATE dalmaru.run", sql)
        self.assertNotIn("SET strength", sql)
        self.assertEqual(5 * (15 - 1), 70)

    def test_other_accounts_and_bad_ids_refused(self):
        with self.assertRaises(AssertionError):
            fixture_sql({"M8Oscar_8bcc51": {}}, "2026-10-20T00:21:06+00:00")
        with self.assertRaises(ValueError):
            fixture_sql({name: {"characterId": "bad'; DROP TABLE x;"} for name in NAMES}, "2026-10-20T00:21:06+00:00")

    def test_profession_fallback_never_targets_A_and_empties_twohand_offhand(self):
        enrollment = {name: {"characterId": str(uuid.UUID(int=i + 1))} for i, name in enumerate(NAMES)}
        catalog = json.loads((ROOT / "server-project/src/main/resources/content/pilot.json").read_text(encoding="utf-8"))
        sql = profession_fixture_sql(enrollment, catalog)
        self.assertNotIn(enrollment[NAMES[0]]["characterId"], sql)
        self.assertIn(enrollment[NAMES[1]]["characterId"], sql)
        self.assertIn("location='INVENTORY',slot_id=NULL", sql)
        self.assertIn("e.slot_id=1 AND e.item_id='starter.slot.1'", sql)
        self.assertIn("pilot.weapon.two_handed_sword.15", sql)
        self.assertNotIn("INSERT INTO dalmaru.run", sql)
        self.assertNotIn("INSERT INTO dalmaru.character_professions", sql)

    def test_shield_audit_rejects_profile_or_A_changes(self):
        names = dict(zip(NAMES, ["4734da4f-75e8-492d-96e2-2fca02f5da1e", "496385aa-5998-4e96-af2d-6d817805a9ac", "d3ea745b-fa3c-4618-841b-6f01ec67197f"]))
        before = {"character_profiles": [{"character_id": names[NAMES[0]], "level": 15}], "character_equipment": [{"character_id": value, "item_id": "old"} for value in names.values()]}
        after = copy.deepcopy(before)
        after["character_equipment"][1]["item_id"] = "shield"
        with tempfile.TemporaryDirectory() as folder:
            evidence = Path(folder)
            backup = evidence / "backup.dump"; backup.write_bytes(b"test-backup")
            (evidence / "backup.json").write_text(json.dumps({"file": str(backup), "sha256": hashlib.sha256(backup.read_bytes()).hexdigest()}), encoding="utf-8")
            (evidence / "profession-fixture.json").write_text("{}", encoding="utf-8")
            (evidence / "enrollment.json").write_text(json.dumps({name: {"characterId": value} for name, value in names.items()}), encoding="utf-8")
            with patch.object(session, "EVIDENCE", evidence), patch.object(session, "pg"), patch.object(session, "bot_snapshot", side_effect=[before, after]):
                session.shield_fixture()
            after["character_profiles"][0]["level"] = 20
            with patch.object(session, "EVIDENCE", evidence), patch.object(session, "pg"), patch.object(session, "bot_snapshot", side_effect=[before, after]):
                with self.assertRaisesRegex(AssertionError, "Only B/C equipment"):
                    session.shield_fixture()


if __name__ == "__main__":
    unittest.main()
