import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const STANDALONE_SERVER = path.join(ROOT, ".next", "standalone", "server.js");
const BUILD_ID_FILE = path.join(ROOT, ".next", "BUILD_ID");
const NEXT_DEV_DIR = path.join(ROOT, ".next", "dev");

function newestMtimeMs(targetPath) {
  if (!fs.existsSync(targetPath)) return 0;
  const stat = fs.statSync(targetPath);
  if (!stat.isDirectory()) return stat.mtimeMs;
  let newest = stat.mtimeMs;
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const child = newestMtimeMs(path.join(targetPath, entry.name));
    if (child > newest) newest = child;
  }
  return newest;
}

function needsRebuild() {
  if (!fs.existsSync(STANDALONE_SERVER) || !fs.existsSync(BUILD_ID_FILE)) return true;
  const buildMtime = fs.statSync(BUILD_ID_FILE).mtimeMs;
  const watchPaths = [
    path.join(ROOT, "src"),
    path.join(ROOT, "next.config.ts"),
    path.join(ROOT, "public", "data"),
  ];
  return watchPaths.some((p) => newestMtimeMs(p) > buildMtime);
}

// حذف کش سنگین .next/dev (~200MB روی tmpfs) جهت حفظ حافظهٔ آزاد کانتینر
try {
  fs.rmSync(NEXT_DEV_DIR, { recursive: true, force: true });
} catch { /* noop */ }

if (needsRebuild()) {
  console.log("[dev-server] Building fresh standalone bundle...");
  const res = spawnSync("npm", ["run", "build"], { cwd: ROOT, stdio: "inherit", env: process.env });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

const env = {
  ...process.env,
  NODE_ENV: "production",
  NEXT_TELEMETRY_DISABLED: "1",
  PORT: process.env.PORT || "3000",
  HOSTNAME: "0.0.0.0",
};

const customDbPath = path.join(ROOT, "db", "custom.db");
if (fs.existsSync(customDbPath) && (!env.DATABASE_URL || env.DATABASE_URL.startsWith("file:./"))) {
  env.DATABASE_URL = `file:${customDbPath}`;
}

const child = spawn(process.execPath, [STANDALONE_SERVER], {
  cwd: ROOT,
  stdio: "inherit",
  env,
});

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => child.kill(sig));
}

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
