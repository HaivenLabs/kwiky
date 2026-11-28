import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { validateOpenApiFile, validateRepoContracts } from "./validate-contracts.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("accepts the repo OpenAPI contract", async () => {
  await validateRepoContracts(repoRoot);
  const document = JSON.parse(
    fs.readFileSync(
      path.join(repoRoot, "packages", "contracts", "openapi", "v1", "qurl.openapi.v1.json"),
      "utf8",
    ),
  );
  assert.equal(document.openapi, "3.1.0");
  assert.equal(typeof document.info, "object");
  assert.equal(typeof document.paths, "object");
});

test("rejects an unresolved local component ref", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qurl-contract-"));
  const file = path.join(dir, "broken.openapi.json");
  fs.writeFileSync(
    file,
    JSON.stringify({
      openapi: "3.1.0",
      info: { title: "broken", version: "0.0.0" },
      paths: {
        "/example": {
          get: {
            responses: {
              200: {
                description: "broken",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/MissingComponent" },
                  },
                },
              },
            },
          },
        },
      },
      components: { schemas: {} },
    }),
  );

  await assert.rejects(() => validateOpenApiFile(file), /unresolved local \$ref/);
});
