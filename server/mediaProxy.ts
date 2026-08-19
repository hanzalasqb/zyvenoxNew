import fs from "fs";
import path from "path";
import express from "express";

const UPLOAD_DIR = path.resolve(process.cwd(), "storage", "uploads");
const SAFE_FILE_NAME = /^[a-zA-Z0-9._-]+$/;
const MIME_BY_EXTENSION: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

export function ensureUploadsDir() {
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export function saveLocalFile(fileName: string, mimeType: string, base64Data: string): { key: string; url: string } {
  ensureUploadsDir();
  const cleanName = fileName.replace(/[^a-zA-Z0-9_.-]/g, "_");
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${cleanName}`;
  if (!SAFE_FILE_NAME.test(uniqueName)) throw new Error("Invalid local media filename.");

  const filePath = path.join(UPLOAD_DIR, uniqueName);
  const buffer = Buffer.from(base64Data, "base64");
  fs.writeFileSync(filePath, buffer, { flag: "wx" });
  return { key: `uploads/${uniqueName}`, url: `/api/media/${uniqueName}` };
}

export function setupMediaRouter(app: express.Express) {
  ensureUploadsDir();
  app.get("/api/media/:filename", (req, res) => {
    const filename = req.params.filename;
    if (!filename || !SAFE_FILE_NAME.test(filename) || filename.includes("..")) {
      return res.status(400).send("Invalid local media request");
    }

    const filePath = path.join(UPLOAD_DIR, filename);
    if (!fs.existsSync(filePath)) return res.status(404).send("Local media file not found");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return res.sendFile(filePath, { dotfiles: "deny" });
  });
}

export function listLocalMedia() {
  ensureUploadsDir();
  return fs.readdirSync(UPLOAD_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && SAFE_FILE_NAME.test(entry.name))
    .map((entry) => {
      const extension = path.extname(entry.name).toLowerCase();
      const filePath = path.join(UPLOAD_DIR, entry.name);
      const stats = fs.statSync(filePath);
      return {
        filename: entry.name,
        url: `/api/media/${entry.name}`,
        size: stats.size,
        mimeType: MIME_BY_EXTENSION[extension] ?? "application/octet-stream",
        modifiedAt: stats.mtime.toISOString(),
      };
    })
    .sort((left, right) => right.modifiedAt.localeCompare(left.modifiedAt));
}

export function deleteLocalMedia(filename: string) {
  if (!filename || !SAFE_FILE_NAME.test(filename) || filename.includes("..")) {
    throw new Error("Invalid local media filename.");
  }
  const filePath = path.join(UPLOAD_DIR, filename);
  if (!fs.existsSync(filePath)) return false;
  const stats = fs.statSync(filePath);
  if (!stats.isFile()) throw new Error("Only individual media files can be deleted.");
  fs.unlinkSync(filePath);
  return true;
}

export function getUploadsDirectory() {
  ensureUploadsDir();
  return UPLOAD_DIR;
}
