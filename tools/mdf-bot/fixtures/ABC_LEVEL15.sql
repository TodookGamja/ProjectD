BEGIN;
SET LOCAL lock_timeout='2s'; SET LOCAL statement_timeout='5s';
CREATE TEMP TABLE bot_fixture(character_id uuid,account_id uuid,name text) ON COMMIT DROP;
INSERT INTO bot_fixture VALUES ('4734da4f-75e8-492d-96e2-2fca02f5da1e'::uuid,'0de8f65f-ae91-3a5d-8b67-97b5f6f9df68'::uuid,'P4BotA_1020'),('496385aa-5998-4e96-af2d-6d817805a9ac'::uuid,'23be32ff-184a-37c9-ab25-3c68b7e7abb8'::uuid,'P4BotB_1020'),('d3ea745b-fa3c-4618-841b-6f01ec67197f'::uuid,'400b08dd-2fe8-32cb-be0b-f9a57dfb7d79'::uuid,'P4BotC_1020');
DO $$ BEGIN
 IF current_database() <> 'oscar_p4_playtest' THEN RAISE EXCEPTION 'Wrong database'; END IF;
 IF (SELECT count(*) FROM bot_fixture b JOIN dalmaru.characters c USING(character_id,account_id)
 JOIN dalmaru.accounts a USING(account_id) JOIN dalmaru.character_profiles p USING(character_id)
 WHERE c.display_name=b.name AND c.slot=1 AND c.created_at >= '2026-10-20T00:21:06.720064+00:00'::timestamptz
 AND a.created_at >= '2026-10-20T00:21:06.720064+00:00'::timestamptz AND p.level=1 AND p.experience=0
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
