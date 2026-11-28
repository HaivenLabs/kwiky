const configuredApiBaseUrl = process.env.EXPO_PUBLIC_QURL_API_BASE_URL?.trim();

export function resolveApiUrl(path: string): string | null {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const baseUrl =
    configuredApiBaseUrl && configuredApiBaseUrl.length > 0
      ? configuredApiBaseUrl
      : typeof window !== "undefined"
        ? window.location.origin
        : null;

  if (!baseUrl) {
    return normalizedPath;
  }

  try {
    return new URL(normalizedPath, baseUrl).toString();
  } catch {
    return null;
  }
}
