#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backupRoot = path.resolve(process.env.BACKUP_ROOT || path.join(projectRoot, "backups"));
const uploadsRoot = path.resolve(process.env.UPLOADS_ROOT || path.join(projectRoot, "storage", "uploads"));
const retentionDays = Number(process.env.BACKUP_RETENTION_DAYS || 14);
const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const snapshotDir = path.join(backupRoot, timestamp);

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required for database backups.`);
  return value;
}

function copyDirectory(source, destination) {
  fs.mkdirSync(destination, { recursive: true });
  if (fs.existsSync(source)) fs.cpSync(source, destination, { recursive: true });
}

function backupDatabase(destination) {
  const databaseUrl = requireEnv("DATABASE_URL");
  const parsed = new URL(databaseUrl);
  if (parsed.protocol !== "mysql:") throw new Error("DATABASE_URL must use the mysql:// scheme.");

  const defaultsFile = path.join(destination, ".mysql-defaults.cnf");
  const dumpFile = path.join(destination, "database.sql");
  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  const host = parsed.hostname;
  const port = parsed.port || "3306";
  const user = decodeURIComponent(parsed.username);
  const password = decodeURIComponent(parsed.password);
  fs.writeFileSync(defaultsFile, `[client]\nhost=${host}\nport=${port}\nuser=${user}\npassword=${password}\n`, { mode: 0o600 });

  try {
    execFileSync("mysqldump", [
      `--defaults-extra-file=${defaultsFile}`,
      "--single-transaction",
      "--routines",
      "--events",
      databaseName,
    ], { stdio: ["ignore", fs.openSync(dumpFile, "w"), "inherit"] });
  } finally {
    fs.rmSync(defaultsFile, { force: true });
  }
}

function removeExpiredSnapshots() {
  if (!fs.existsSync(backupRoot)) return;
  const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  for (const entry of fs.readdirSync(backupRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const fullPath = path.join(backupRoot, entry.name);
    if (fs.statSync(fullPath).mtimeMs < cutoff) fs.rmSync(fullPath, { recursive: true, force: true });
  }
}

fs.mkdirSync(snapshotDir, { recursive: true, mode: 0o700 });
backupDatabase(snapshotDir);
copyDirectory(uploadsRoot, path.join(snapshotDir, "uploads"));
fs.writeFileSync(path.join(snapshotDir, "backup-info.json"), JSON.stringify({ createdAt: new Date().toISOString(), uploadsRoot, database: "RDS MySQL", retentionDays }, null, 2));
removeExpiredSnapshots();
console.log(`[backup] Created ${snapshotDir}`);
