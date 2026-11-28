import tokenData from "@haiven/design-tokens/tokens.json" with { type: "json" };

const raisedSurface = "#ffffff";

export const palette = {
  canvas: tokenData.color.paper,
  surface: raisedSurface,
  panel: tokenData.color.bone,
  ink: tokenData.color.pineStrong,
  muted: tokenData.color.muted,
  border: tokenData.color.line,
  borderStrong: tokenData.product.qurl.accent,
  accent: tokenData.product.qurl.accent,
  accentSoft: tokenData.product.qurl.accentSoft,
  highlight: tokenData.color.ember,
  success: tokenData.color.success,
  danger: tokenData.color.danger,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
};

export const layout = {
  maxWidth: 1180,
  contentWidth: 980,
};
