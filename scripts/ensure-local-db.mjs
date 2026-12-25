import fs from "fs";
import net from "net";
import os from "os";
import path from "path";
import { spawn, spawnSync } from "child_process";

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, ".env");
const PGDATA_DIR = path.join(ROOT, ".pgdata");
const PGLOG_FILE = path.join(os.tmpdir(), "parallellife-pg.log");

function loadDotEnv() {
  if (!fs.existsSync(ENV_PATH)) return;
  const content = fs.readFileSync(ENV_PATH, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function parseDbHostPort(dbUrl) {
  try {
    const u = new URL(dbUrl);
    return {
      host: u.hostname || "127.0.0.1",
      port: Number(u.port || 5432),
    };
  } catch {
    return { host: "127.0.0.1", port: 5432 };
  }
}

function isTcpOpen(host, port, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
    socket.connect(port, host);
  });
}

function findPgBin(binName) {
  const exe = process.platform === "win32" ? `${binName}.exe` : binName;
  const probe = spawnSync(exe, ["--version"], { stdio: "ignore" });
  if (probe.status === 0) return exe;

  if (process.platform === "win32") {
    const baseDir = "C:\\Program Files\\PostgreSQL";
    if (fs.existsSync(baseDir)) {
      const versions = fs
        .readdirSync(baseDir)
        .sort((a, b) => Number(b) - Number(a));
      for (const ver of versions) {
        const candidate = path.join(baseDir, ver, "bin", exe);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  return null;
}

async function isPgAcceptingConnections(host, port) {
  const pgIsReady = findPgBin("pg_isready");
  if (pgIsReady) {
    const res = spawnSync(pgIsReady, ["-h", host, "-p", String(port), "-q"], {
      stdio: "ignore",
      windowsHide: true,
    });
    return res.status === 0;
  }
  return isTcpOpen(host, port);
}

async function main() {
  loadDotEnv();

  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.warn("[ParallelLife] DATABASE_URL is not set in .env; skipping local DB bootstrap.");
    return;
  }

  const { host, port } = parseDbHostPort(dbUrl);
  if (await isPgAcceptingConnections(host, port)) {
    console.log(`[ParallelLife] PostgreSQL is ready and accepting connections at ${host}:${port}.`);
    return;
  }

  // If port is already open (e.g. recovering), wait briefly before launching another instance
  if (await isTcpOpen(host, port, 500)) {
    for (let i = 0; i < 20; i++) {
      if (await isPgAcceptingConnections(host, port)) {
        console.log(`[ParallelLife] PostgreSQL finished recovery at ${host}:${port}.`);
        return;
      }
      await new Promise((r) => setTimeout(r, 300));
    }
  }

  // Only attempt local .pgdata auto-start for localhost instances
  if (host !== "127.0.0.1" && host !== "localhost") {
    console.error(
      `[ParallelLife] Cannot reach remote PostgreSQL at ${host}:${port}. Please check your database host.`
    );
    process.exit(1);
  }

  if (!fs.existsSync(PGDATA_DIR)) {
    console.error(
      `[ParallelLife] PostgreSQL at ${host}:${port} is not running and no local .pgdata cluster was found. Please start PostgreSQL or run 'docker compose up -d postgres'.`
    );
    process.exit(1);
  }

  const pgCtl = findPgBin("pg_ctl");
  if (!pgCtl) {
    console.error(
      `[ParallelLife] PostgreSQL at ${host}:${port} is stopped and pg_ctl was not found in PATH.`
    );
    process.exit(1);
  }

  console.log(`[ParallelLife] Starting local PostgreSQL cluster (.pgdata) on port ${port}...`);
  const child = spawn(
    pgCtl,
    ["-D", PGDATA_DIR, "-l", PGLOG_FILE, "-o", `-p ${port}`, "-W", "start"],
    {
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    }
  );
  child.unref();

  for (let i = 0; i < 40; i++) {
    if (await isPgAcceptingConnections(host, port)) {
      console.log(`[ParallelLife] Local PostgreSQL started cleanly on ${host}:${port}.`);
      return;
    }
    await new Promise((r) => setTimeout(r, 300));
  }

  console.error(
    `[ParallelLife] PostgreSQL did not respond on ${host}:${port} after startup. Check .pgdata/pg.log.`
  );
  process.exit(1);
}

main().catch((err) => {
  console.error("[ParallelLife] DB bootstrap error:", err);
  process.exit(1);
});
