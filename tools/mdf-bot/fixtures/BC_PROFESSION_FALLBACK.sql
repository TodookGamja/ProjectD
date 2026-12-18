-- god 6cb418: A actual route blocked; synthetic gate evidence for B/C only.
-- CharacterRepository.professionGateFlags/pilot-2 + ContentCatalog equipment IDs.
-- This is not evidence that B/C completed P2 gameplay. No A/clear/reward rows changed.
BEGIN;
SET LOCAL lock_timeout='2s'; SET LOCAL statement_timeout='5s';
CREATE TEMP TABLE target_bots(character_id uuid) ON COMMIT DROP;
INSERT INTO target_bots VALUES ('886f7342-21f9-420f-8e0a-f0b0a381318a'::uuid),('e6378cf2-d8d8-4673-800c-a2389308e650'::uuid);
DO $$ BEGIN
 IF current_database()<>'oscar_p7_qa' THEN RAISE EXCEPTION 'Wrong database'; END IF;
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
FROM target_bots b CROSS JOIN (VALUES (0,'pilot.weapon.two_handed_sword.15',15,'WARRIOR'),(2,'pilot.armor.heavy.head.15',15,''),(3,'pilot.armor.heavy.body.15',15,''),(4,'pilot.armor.heavy.arms.15',15,''),(5,'pilot.armor.heavy.feet.15',15,''),(6,'pilot.accessory.neck.15',15,''),(7,'pilot.accessory.ring.15',15,''),(8,'pilot.accessory.charm.15',15,'')) g(slot,item,level,profession)
WHERE e.character_id=b.character_id AND e.location='EQUIPPED' AND e.slot_id=g.slot
 AND e.item_id LIKE 'starter.slot.%' AND e.enhancement=0 AND e.refinement_grade=0;
DO $$ BEGIN
 IF (SELECT count(*) FROM target_bots b JOIN dalmaru.character_equipment e USING(character_id)
 WHERE e.location='EQUIPPED' AND e.required_level=15)<>16
 THEN RAISE EXCEPTION 'Expected eight ordinary Lv15 equipment pieces per bot'; END IF;
END $$;
COMMIT;
