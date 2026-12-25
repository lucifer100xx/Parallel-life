import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";

const PGDATA_DIR = path.join(process.cwd(), ".pgdata");

function findPgCtl() {
  const exe = process.platform === "win32" ? "pg_ctl.exe" : "pg_ctl";
  const probe = spawnSync(exe, ["--version"], { stdio: "ignore" });
  if (probe.status === 0) return exe;

  if (process.platform === "win32") {
    const baseDir = "C:\\Program Files\\PostgreSQL";
    if (fs.existsSync(baseDir)) {
      const versions = fs.readdirSync(baseDir).sort((a, b) => Number(b) - Number(a));
      for (const ver of versions) {
        const candidate = path.join(baseDir, ver, "bin", exe);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  return null;
}

if (!fs.existsSync(PGDATA_DIR)) {
  console.log("[ParallelLife] No local .pgdata cluster found.");
  process.exit(0);
}

const pgCtl = findPgCtl();
if (!pgCtl) {
  console.error("[ParallelLife] pg_ctl not found.");
  process.exit(1);
}

const res = spawnSync(pgCtl, ["-D", PGDATA_DIR, "stop", "-m", "fast"], { encoding: "utf8" });
console.log(res.stdout || res.stderr || "Stopped local PostgreSQL.");
