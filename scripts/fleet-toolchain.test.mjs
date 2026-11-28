import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const goMod = fs.readFileSync(path.join(repoRoot, "backend", "go.mod"), "utf8");
const dockerfile = fs.readFileSync(path.join(repoRoot, "backend", "Dockerfile"), "utf8");
const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf8");

const golangImage =
  "golang:1.26-alpine@sha256:28d89ee9cc0ff9fec75c82ca201e6bf7fdf9a679d4b7b24dfa04f2bb766bb468";
const alpineImage =
  "alpine:3.22@sha256:14358309a308569c32bdc37e2e0e9694be33a9d99e68afb0f5ff33cc1f695dce";

test("backend module and image pins match the fleet Go toolchain", () => {
  assert.match(goMod, /^module github\.com\/haivenlabs\/qurl\/backend\s*$/m);
  assert.match(goMod, /^go 1\.26\s*$/m);
  assert.equal(dockerfile.split(golangImage).length - 1, 2);
  assert.match(dockerfile, new RegExp(`FROM ${alpineImage.replaceAll("/", "\\/")} AS production`));
  assert.doesNotMatch(dockerfile, /golang:1\.22|alpine:3\.20/);
  assert.match(readme, /^- Go 1\.26$/m);
  assert.doesNotMatch(readme, /Go 1\.22/);
});
