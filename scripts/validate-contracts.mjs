import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const schemaVersions = {
  "qr-payload-config.v1.schema.json": "qurl.qr-payload-config.v1",
  "qr-design-config.v1.schema.json": "qurl.qr-design-config.v1",
  "qr-export-config.v1.schema.json": "qurl.qr-export-config.v1",
  "qr-project-config.v1.schema.json": "qurl.qr-project-config.v1",
  "qr-type-registry.v1.schema.json": "qurl.qr-type-registry.v1",
};

const expectedComponents = [
  "QrPayloadConfigV1",
  "QrDesignConfigV1",
  "QrExportConfigV1",
  "QrProjectConfigV1",
  "QrTypeRegistryV1",
  "ValidationIssueV1",
  "QrProjectValidationResponseV1",
  "QrPreviewResponseV1",
  "QrProjectRecordV1",
  "QrExportArtifactV1",
];

const canonicalComponentRefs = {
  QrPayloadConfigV1: "../../schemas/v1/qr-payload-config.v1.schema.json",
  QrDesignConfigV1: "../../schemas/v1/qr-design-config.v1.schema.json",
  QrExportConfigV1: "../../schemas/v1/qr-export-config.v1.schema.json",
  QrProjectConfigV1: "../../schemas/v1/qr-project-config.v1.schema.json",
  QrTypeRegistryV1: "../../schemas/v1/qr-type-registry.v1.schema.json",
};

export function openApiPath(repoRoot) {
  return path.join(repoRoot, "packages", "contracts", "openapi", "v1", "qurl.openapi.v1.json");
}

function fail(message) {
  const error = new Error(message);
  error.name = "ContractValidationError";
  throw error;
}

function collectRefs(node, refs = []) {
  if (Array.isArray(node)) {
    for (const item of node) collectRefs(item, refs);
    return refs;
  }
  if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      if (key === "$ref" && typeof value === "string") refs.push(value);
      else collectRefs(value, refs);
    }
  }
  return refs;
}

function resolveLocalComponent(document, ref) {
  const match = /^#\/components\/([^/]+)\/([^/]+)$/.exec(ref);
  if (!match) return null;
  return document.components?.[match[1]]?.[match[2]];
}

export async function validateOpenApiFile(file) {
  const document = JSON.parse(await readFile(file, "utf8"));
  if (document.openapi !== "3.1.0") fail("OpenAPI version must be 3.1.0");
  if (!document.info || typeof document.info !== "object")
    fail("OpenAPI document must define info");
  if (!document.paths || typeof document.paths !== "object")
    fail("OpenAPI document must define paths");
  for (const ref of collectRefs(document)) {
    if (!ref.startsWith("#/")) continue;
    if (resolveLocalComponent(document, ref) === undefined) {
      fail(`unresolved local $ref ${ref}`);
    }
  }
  return document;
}

export async function validateRepoContracts(repoRoot) {
  const schemaDir = path.join(repoRoot, "packages", "contracts", "schemas", "v1");
  const schemaFiles = (await readdir(schemaDir))
    .filter((name) => name.endsWith(".schema.json"))
    .sort();
  if (schemaFiles.length === 0) fail(`No schema files found in ${schemaDir}`);

  const ids = new Map();
  for (const name of schemaFiles) {
    const document = JSON.parse(await readFile(path.join(schemaDir, name), "utf8"));
    if (typeof document.$id !== "string") fail(`Schema missing $id: ${name}`);
    if (ids.has(document.$id)) fail(`Duplicate schema $id found: ${document.$id}`);
    ids.set(document.$id, name);
    const expected = schemaVersions[name];
    if (expected && document.properties?.schemaVersion?.const !== expected) {
      fail(`Schema version mismatch in ${name}. Expected ${expected}`);
    }
  }

  const openApiFile = openApiPath(repoRoot);
  const openApi = await validateOpenApiFile(openApiFile);
  if (openApi.info.version !== "1.0.0") fail("OpenAPI info.version must be 1.0.0");
  if (openApi.servers?.[0]?.url !== "/api/v1") fail("OpenAPI server URL must be /api/v1");
  for (const name of expectedComponents) {
    if (!openApi.components?.schemas?.[name]) fail(`Missing OpenAPI component schema: ${name}`);
  }
  for (const [name, expectedRef] of Object.entries(canonicalComponentRefs)) {
    if (openApi.components.schemas[name].$ref !== expectedRef) {
      fail(`OpenAPI component ${name} must reference canonical schema ${expectedRef}`);
    }
  }
  for (const ref of collectRefs(openApi)) {
    if (ref.startsWith("#/")) continue;
    const relativePath = ref.split("#")[0];
    const target = path.resolve(path.dirname(openApiFile), relativePath);
    try {
      await readFile(target);
    } catch {
      fail(`Broken external OpenAPI ref: ${ref}`);
    }
  }
  return openApi;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  await validateRepoContracts(repoRoot);
  console.log("Validated schema files and one OpenAPI contract.");
}
