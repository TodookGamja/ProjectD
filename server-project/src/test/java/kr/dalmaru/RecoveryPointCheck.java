package kr.dalmaru;

import java.sql.SQLException;

/** OPS-002: backup and restore versions are recorded and cannot be rewritten. */
public final class RecoveryPointCheck {
	public static void main(String[] args) throws Exception {
		FixtureDatabase.databaseName();
		FixtureMigrations.apply();
		String label = "chk-" + System.nanoTime();
		try (var c = EnhancementReplayCheck.connection(); var s = c.createStatement()) {
			s.execute("INSERT INTO dalmaru.recovery_points(kind,version_label,taken_at,location) VALUES('db_base','" + label + "',now(),'backup/base')");
			s.execute("INSERT INTO dalmaru.recovery_points(kind,version_label,taken_at,location,restored_from) SELECT 'restore','" + label + "-r',now(),'restore/log',point_id FROM dalmaru.recovery_points WHERE version_label='" + label + "'");
			rejected(s, "INSERT INTO dalmaru.recovery_points(kind,version_label,taken_at,location) VALUES('restore','" + label + "-x',now(),'x')", "restore without source");
			rejected(s, "INSERT INTO dalmaru.recovery_points(kind,version_label,taken_at,location) VALUES('other','" + label + "-y',now(),'x')", "unknown kind");
			rejected(s, "UPDATE dalmaru.recovery_points SET location='changed' WHERE version_label='" + label + "'", "update");
			rejected(s, "DELETE FROM dalmaru.recovery_points WHERE version_label='" + label + "'", "delete");
		}
		System.out.println("RecoveryPointCheck PASS");
	}

	private static void rejected(java.sql.Statement s, String sql, String what) throws SQLException {
		try { s.execute(sql); } catch (SQLException expected) { return; }
		throw new IllegalStateException("Recovery point " + what + " was accepted.");
	}
}
