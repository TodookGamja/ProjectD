BEGIN;

-- OPS-002: append-only record of backup and restore versions and times.
CREATE TABLE IF NOT EXISTS dalmaru.recovery_points (
    point_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kind TEXT NOT NULL CHECK (kind IN ('db_base', 'wal_archive', 'world', 'content', 'config', 'restore')),
    version_label TEXT NOT NULL CHECK (version_label ~ '^[A-Za-z0-9._:+-]{1,64}$'),
    taken_at TIMESTAMPTZ NOT NULL,
    location TEXT NOT NULL CHECK (char_length(btrim(location)) BETWEEN 1 AND 300),
    restored_from UUID REFERENCES dalmaru.recovery_points(point_id),
    note TEXT CHECK (note IS NULL OR char_length(note) <= 200),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK ((kind = 'restore') = (restored_from IS NOT NULL))
);

CREATE OR REPLACE FUNCTION dalmaru.recovery_points_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'Recovery points are append-only' USING ERRCODE = '23514';
END $$;
DROP TRIGGER IF EXISTS recovery_points_append_only ON dalmaru.recovery_points;
CREATE TRIGGER recovery_points_append_only BEFORE UPDATE OR DELETE ON dalmaru.recovery_points
    FOR EACH ROW EXECUTE FUNCTION dalmaru.recovery_points_append_only();

INSERT INTO dalmaru.schema_migrations (version, description) VALUES (51, 'recovery point record') ON CONFLICT DO NOTHING;

COMMIT;
