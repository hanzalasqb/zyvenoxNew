import fs from "node:fs";
import http from "node:http";
import express from "express";
import { afterEach, describe, expect, it } from "vitest";
import { deleteLocalMedia, getUploadsDirectory, listLocalMedia, saveLocalFile, setupMediaRouter } from "./mediaProxy";

const createdFiles: string[] = [];

afterEach(() => {
  for (const filePath of createdFiles.splice(0)) fs.rmSync(filePath, { force: true });
});

describe("local media proxy", () => {
  it("writes an uploaded file and serves it from /api/media", async () => {
    const stored = saveLocalFile("logo.png", "image/png", Buffer.from("local-image").toString("base64"));
    createdFiles.push(`${getUploadsDirectory()}/${stored.key.replace(/^uploads\//, "")}`);

    const app = express();
    setupMediaRouter(app);
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Test server did not start");

    try {
      const response = await fetch(`http://127.0.0.1:${address.port}${stored.url}`);
      expect(response.status).toBe(200);
      expect(await response.text()).toBe("local-image");
      expect(response.headers.get("cache-control")).toContain("immutable");
    } finally {
      await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  });

  it("lists metadata and deletes a previously uploaded file safely", () => {
    const stored = saveLocalFile("library.webp", "image/webp", Buffer.from("library-image").toString("base64"));
    const filename = stored.key.replace(/^uploads\//, "");
    createdFiles.push(`${getUploadsDirectory()}/${filename}`);
    const listed = listLocalMedia().find((item) => item.filename === filename);
    expect(listed).toMatchObject({ filename, url: `/api/media/${filename}`, mimeType: "image/webp", size: 13 });
    expect(deleteLocalMedia(filename)).toBe(true);
    expect(listLocalMedia().some((item) => item.filename === filename)).toBe(false);
    expect(() => deleteLocalMedia("../package.json")).toThrow("Invalid local media filename");
  });

  it("rejects traversal attempts", async () => {
    const app = express();
    setupMediaRouter(app);
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Test server did not start");

    try {
      const response = await fetch(`http://127.0.0.1:${address.port}/api/media/..%2Fpackage.json`);
      expect([400, 404]).toContain(response.status);
    } finally {
      await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  });
});
