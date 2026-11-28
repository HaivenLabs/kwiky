import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const virtualStore = path.join(repoRoot, "node_modules", ".pnpm");
const imageSizeEntry = fs.readdirSync(virtualStore).find((entry) => {
  if (!entry.startsWith("image-size@1.2.1_patch_hash_")) return false;
  const parser = path.join(
    virtualStore,
    entry,
    "node_modules",
    "image-size",
    "dist",
    "types",
    "icns.js",
  );
  return (
    fs.existsSync(parser) &&
    fs.readFileSync(parser, "utf8").includes("Invalid ICNS image entry length")
  );
});
assert.ok(imageSizeEntry, "image-size@1.2.1 must be present for its security regression tests");
const packageRoot = path.join(virtualStore, imageSizeEntry, "node_modules", "image-size");

function runBounded(source) {
  return spawnSync(process.execPath, ["-e", source], { encoding: "utf8", timeout: 1000 });
}

test("patched ICNS parser rejects a zero-length entry without blocking the event loop", () => {
  const modulePath = JSON.stringify(path.join(packageRoot, "dist", "index.js"));
  const result = runBounded(`
    const { imageSize } = require(${modulePath});
    const input = Buffer.alloc(16);
    input.write('icns', 0, 'ascii');
    input.writeUInt32BE(16, 4);
    input.write('ic07', 8, 'ascii');
    input.writeUInt32BE(0, 12);
    try { imageSize(input); process.exit(2); } catch { process.exit(0); }
  `);
  assert.equal(result.error?.code, undefined, `parser timed out: ${result.error?.message}`);
  assert.equal(result.status, 0, result.stderr);
});

test("patched ISO box parser rejects a zero-sized HEIF/JXL box without blocking", () => {
  const modulePath = JSON.stringify(path.join(packageRoot, "dist", "types", "utils.js"));
  const result = runBounded(`
    const { findBox } = require(${modulePath});
    const input = Buffer.alloc(8);
    input.writeUInt32BE(0, 0);
    input.write('noop', 4, 'ascii');
    if (findBox(input, 'ftyp', 0) !== undefined) process.exit(2);
  `);
  assert.equal(result.error?.code, undefined, `parser timed out: ${result.error?.message}`);
  assert.equal(result.status, 0, result.stderr);
});
