import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("marketing keeps direct destinations and the app entry point explicit", () => {
  const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.match(page, /NEXT_PUBLIC_QURL_APP_URL/);
  assert.match(page, /No surprise redirects/);
  assert.match(page, /Create an account/);
});
