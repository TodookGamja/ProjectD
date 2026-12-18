-- Approved Lv15 catalog equipment only; reuse the two bot-owned fixture items.
BEGIN;
SET LOCAL lock_timeout='2s'; SET LOCAL statement_timeout='5s';
CREATE TEMP TABLE target_bots(character_id uuid) ON COMMIT DROP;
INSERT INTO target_bots VALUES ('496385aa-5998-4e96-af2d-6d817805a9ac'::uuid),('d3ea745b-fa3c-4618-841b-6f01ec67197f'::uuid);
DO $$ BEGIN
 IF current_database()<>'oscar_p4_playtest' THEN RAISE EXCEPTION 'Wrong database'; END IF;
 IF (SELECT count(*) FROM target_bots b JOIN dalmaru.character_profiles p USING(character_id)
 JOIN dalmaru.character_professions j USING(character_id) WHERE p.level=15 AND j.base_job='WARRIOR')<>2
 OR (SELECT count(*) FROM target_bots b JOIN dalmaru.character_equipment e USING(character_id)
 WHERE e.location='EQUIPPED' AND e.slot_id=0 AND e.item_id='pilot.weapon.two_handed_sword.15' AND e.enhancement=0 AND e.refinement_grade=0)<>2
 OR (SELECT count(*) FROM target_bots b JOIN dalmaru.character_equipment e USING(character_id)
 WHERE e.location='INVENTORY' AND e.item_id='starter.slot.1' AND e.enhancement=0 AND e.refinement_grade=0)<>2
 THEN RAISE EXCEPTION 'Only the two expected warrior fixtures may change'; END IF;
END $$;
UPDATE dalmaru.character_equipment e SET item_id='pilot.weapon.sword_shield.15'
FROM target_bots b WHERE e.character_id=b.character_id AND e.location='EQUIPPED' AND e.slot_id=0 AND e.item_id='pilot.weapon.two_handed_sword.15';
UPDATE dalmaru.character_equipment e SET item_id='pilot.offhand.shield.15',required_level=15,profession='',location='EQUIPPED',slot_id=1
FROM target_bots b WHERE e.character_id=b.character_id AND e.location='INVENTORY' AND e.item_id='starter.slot.1';
DO $$ BEGIN
 IF (SELECT count(*) FROM target_bots b JOIN dalmaru.character_equipment e USING(character_id)
 WHERE e.location='EQUIPPED' AND ((e.slot_id=0 AND e.item_id='pilot.weapon.sword_shield.15') OR (e.slot_id=1 AND e.item_id='pilot.offhand.shield.15')))<>4
 THEN RAISE EXCEPTION 'Expected two normal sword/shield pairs'; END IF;
END $$;
COMMIT;
