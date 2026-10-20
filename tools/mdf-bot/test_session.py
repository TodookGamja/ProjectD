import unittest
import uuid
import json
from session import fixture_sql, profession_fixture_sql, ROOT, NAMES


class FixtureSafety(unittest.TestCase):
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


if __name__ == "__main__":
    unittest.main()
