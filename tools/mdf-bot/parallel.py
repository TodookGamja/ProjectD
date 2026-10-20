"""Two approved isolated P4 runs. Never change fixtures or production settings."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import session


def main():
    session.preflight()
    with socket.socket() as sock:
        assert sock.connect_ex(("127.0.0.1", 25571)) != 0, "Second test port is in use"
    with session.lock():
        clone = session.ROOT.parent / "p4-playtest-b" / "server"
        if len(sys.argv) == 2:
            root = Path(sys.argv[1]).resolve()
            assert root.parent == session.EVIDENCE and clone.is_dir(), "Resume only the approved saved pair"
            meta = json.loads((root / "backup.json").read_text(encoding="utf-8"))
            assert hashlib.sha256(Path(meta["path"]).read_bytes()).hexdigest() == meta["sha256"]
        else:
            stamp = session.now().replace(":", "-")
            root = session.EVIDENCE / ("combat-" + stamp)
            root.mkdir()
            dump = root / "before-parallel.dump"
            session.pg("pg_dump", ["--format=custom", "--file", str(dump)])
            meta = {"database": session.DATABASE, "path": str(dump), "sha256": hashlib.sha256(dump.read_bytes()).hexdigest(), "started": session.now()}
            session.write_json(root / "backup.json", meta)
            exists = session.pg("psql", ["-Atc", "SELECT datname FROM pg_database WHERE datname='oscar_p4_playtest_b'"]).strip()
            assert not exists, "Copy database already exists; refusing to overwrite"
            assert not clone.parent.exists(), "Copy directory exists; refusing to overwrite"
            session.pg("psql", ["-v", "ON_ERROR_STOP=1", "-c", "CREATE DATABASE oscar_p4_playtest_b"])
            original_db = session.DATABASE
            try:
                session.DATABASE = "oscar_p4_playtest_b"
                session.pg("pg_restore", ["--no-owner", "--no-acl", str(dump)])
            finally:
                session.DATABASE = original_db
            shutil.copytree(session.SERVER, clone, ignore=shutil.ignore_patterns("logs", "crash-reports", "session.lock"))
        children = []
        logs = []
        try:
            for mode, port, database, server in [
                ("focus-solo", 25569, "oscar_p4_playtest", session.SERVER),
                ("focus-votes", 25571, "oscar_p4_playtest_b", clone)]:
                evidence = root / mode
                evidence.mkdir(exist_ok=True)
                if (evidence / "console.log").exists():
                    shutil.copy2(evidence / "console.log", evidence / ("console-" + str(int(__import__("time").time())) + ".log"))
                session.write_json(evidence / "backup.json", meta)
                shutil.copy2(session.EVIDENCE / "fixture.json", evidence / "fixture.json")
                shutil.copy2(session.EVIDENCE / "enrollment.json", evidence / "enrollment.json")
                env = os.environ.copy()
                env.update(MDF_BOT_PORT=str(port), MDF_BOT_DATABASE=database, MDF_BOT_SERVER=str(server),
                           MDF_BOT_EVIDENCE=str(evidence), MDF_SKIP_NEGLECT_WAIT="1", PYTHONIOENCODING="utf-8")
                log = (evidence / "console.log").open("w", encoding="utf-8")
                logs.append(log)
                child = subprocess.Popen([sys.executable, str(session.HERE / "session.py"), mode],
                                         cwd=session.HERE, env=env, stdout=log, stderr=subprocess.STDOUT,
                                         creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
                children.append((mode, child))
            session.write_json(root / "coordinator.json", {"started": session.now(), "pids": {m: p.pid for m, p in children}, "backup": meta})
            print(str(root), flush=True)
            codes = {mode: process.wait() for mode, process in children}
            session.write_json(root / "coordinator-result.json", {"ended": session.now(), "codes": codes})
            if any(codes.values()):
                raise RuntimeError("Focused run failed; inspect saved evidence")
        finally:
            # Each child owns/cleans its exact Node/Java handles. Never use taskkill /T.
            for _, process in children:
                process.wait()
            for log in logs:
                log.close()


if __name__ == "__main__":
    main()
