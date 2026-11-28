import path from "node:path";
import { fileURLToPath } from "node:url";

import { validateRepoContracts } from "./validate-contracts.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
await validateRepoContracts(repoRoot);
console.log("Validated schema files and one OpenAPI contract.");
