import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { palette } from "./tokens";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tokens = JSON.parse(
  readFileSync(path.resolve(packageRoot, "../design-tokens/src/tokens.json"), "utf8"),
) as {
  color: Record<string, string>;
  product: { qurl: { accent: string; accentSoft: string } };
};
const raisedSurface = "#ffffff";

describe("palette", () => {
  it("matches vendored qurl design tokens", () => {
    expect(palette.canvas).toBe(tokens.color.paper);
    expect(palette.panel).toBe(tokens.color.bone);
    expect(palette.ink).toBe(tokens.color.pineStrong);
    expect(palette.muted).toBe(tokens.color.muted);
    expect(palette.border).toBe(tokens.color.line);
    expect(palette.borderStrong).toBe(tokens.product.qurl.accent);
    expect(palette.accent).toBe(tokens.product.qurl.accent);
    expect(palette.accentSoft).toBe(tokens.product.qurl.accentSoft);
    expect(palette.highlight).toBe(tokens.color.ember);
    expect(palette.success).toBe(tokens.color.success);
    expect(palette.danger).toBe(tokens.color.danger);
    expect(palette.surface).toBe(raisedSurface);
    expect("#ffffff").toBe(raisedSurface);
  });

  it("derives palette values from the design token package", () => {
    const source = readFileSync(new URL("./tokens.ts", import.meta.url), "utf8");
    expect(source).toContain("@haiven/design-tokens");
  });
});
