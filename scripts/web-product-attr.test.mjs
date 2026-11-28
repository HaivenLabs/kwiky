import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const layout = fs.readFileSync(path.join(repoRoot, "apps", "web", "app", "_layout.tsx"), "utf8");

test("web root sets the qurl product attribute only on web", () => {
  assert.match(layout, /Platform\.OS === "web" \? \{ "data-haiven-product": "qurl" \}/);
});
