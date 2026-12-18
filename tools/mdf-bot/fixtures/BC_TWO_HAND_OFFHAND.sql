-- Correct the bot fixture, not the server. Preserve offhand items in inventory.
BEGIN;
DO $$ BEGIN IF current_database()<>'oscar_p4_playtest' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
UPDATE dalmaru.character_equipment e SET location='INVENTORY',slot_id=NULL
WHERE e.character_id IN ('496385aa-5998-4e96-af2d-6d817805a9ac'::uuid,'d3ea745b-fa3c-4618-841b-6f01ec67197f'::uuid) AND e.location='EQUIPPED' AND e.slot_id=1 AND e.item_id='starter.slot.1'
AND EXISTS(SELECT 1 FROM dalmaru.character_equipment w WHERE w.character_id=e.character_id AND w.location='EQUIPPED' AND w.slot_id=0 AND w.item_id='pilot.weapon.two_handed_sword.15');
COMMIT;
