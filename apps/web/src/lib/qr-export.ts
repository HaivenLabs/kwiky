import {
  createDirectUrlPayload,
  createQrPngDataUrlFromPayload,
  createQrProjectConfig,
  createQrSvgFromPayload,
  type QrDesignConfigV1,
  type QrPayloadConfigV1,
  type QrProjectConfigV1,
} from "@qurl/qr-core";

const EXPORT_PATH = "/api/v1/qr/export";

export type QrExportSource = "backend" | "local";

export type QrDownloadArtifact = {
  fileName: string;
  mimeType: string;
  source: QrExportSource;
  content: string;
};

function getApiBaseUrl(): string | null {
  const configured = process.env.EXPO_PUBLIC_QURL_API_BASE_URL?.trim();
  if (configured && configured.length > 0) {
    return configured;
  }

  if (typeof window !== "undefined" && window.location.origin) {
    const { hostname, protocol, port } = window.location;
    if ((hostname === "localhost" || hostname === "127.0.0.1") && port !== "8080") {
      return `${protocol}//${hostname}:8080`;
    }

    return window.location.origin;
  }

  return null;
}

function resolvePreviewUrl(path: string): string | null {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return null;
  }

  try {
    return new URL(path, baseUrl).toString();
  } catch {
    return null;
  }
}

export type QrExportFormat = "svg" | "png" | "jpg" | "eps";

function buildProjectConfig(
  payload: QrPayloadConfigV1,
  format: QrExportFormat,
  design?: Partial<QrDesignConfigV1>,
): QrProjectConfigV1 {
  const projectConfig = createQrProjectConfig(payload, design);

  return {
    ...projectConfig,
    export: {
      ...projectConfig.export,
      format,
    },
  };
}

export async function resolveQrDownloadArtifact(
  payload: QrPayloadConfigV1,
  format: QrExportFormat,
  design?: Partial<QrDesignConfigV1>,
): Promise<QrDownloadArtifact> {
  const projectConfig = buildProjectConfig(payload, format, design);
  const exportUrl = resolvePreviewUrl(EXPORT_PATH);

  // Bitmap exports use the SVG response so they match server-rendered designs.
  const fetchFormat = format === "png" || format === "jpg" ? "svg" : format;
  const fetchConfig = {
    ...projectConfig,
    export: { ...projectConfig.export, format: fetchFormat },
  };

  if (exportUrl) {
    try {
      const response = await fetch(exportUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept:
            fetchFormat === "svg"
              ? "image/svg+xml"
              : fetchFormat === "eps"
                ? "application/postscript"
                : "application/octet-stream",
        },
        body: JSON.stringify(fetchConfig),
      });

      if (response.ok) {
        let content = await response.text();

        if (fetchFormat === "svg" && (format === "png" || format === "jpg")) {
          content = await convertSvgToDataUrl(content, format, projectConfig.export.pixelSize);
        }

        if (content.length > 0) {
          return {
            fileName: `${projectConfig.export.fileName}.${format}`,
            mimeType:
              format === "png"
                ? "image/png"
                : format === "jpg"
                  ? "image/jpeg"
                  : format === "svg"
                    ? "image/svg+xml;charset=utf-8"
                    : "application/postscript",
            source: "backend",
            content,
          };
        }
      }
    } catch {
      // Fall through to local export paths when the API is unavailable.
    }
  }

  // Basic local fallbacks for offline use.
  if (format === "png") {
    return {
      fileName: `${projectConfig.export.fileName}.png`,
      mimeType: "image/png",
      source: "local",
      content: await createQrPngDataUrlFromPayload(
        payload,
        projectConfig.design.errorCorrectionLevel,
      ),
    };
  }

  if (format === "jpg") {
    const svg = createQrSvgFromPayload(payload, projectConfig.design.errorCorrectionLevel);
    return {
      fileName: `${projectConfig.export.fileName}.jpg`,
      mimeType: "image/jpeg",
      source: "local",
      content: await convertSvgToDataUrl(svg, "jpg", projectConfig.export.pixelSize),
    };
  }

  if (format === "svg") {
    return {
      fileName: `${projectConfig.export.fileName}.svg`,
      mimeType: "image/svg+xml;charset=utf-8",
      source: "local",
      content: createQrSvgFromPayload(payload, projectConfig.design.errorCorrectionLevel),
    };
  }

  throw new Error(`Format ${format} requires a backend connection.`);
}

async function convertSvgToDataUrl(
  svg: string,
  format: "png" | "jpg",
  size: number,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }

        if (format === "jpg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, size, size);
        }

        ctx.drawImage(img, 0, 0, size, size);
        resolve(canvas.toDataURL(format === "png" ? "image/png" : "image/jpeg", 0.92));
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(url);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load SVG for conversion"));
    };

    img.src = url;
  });
}

export function triggerDownload({ fileName, mimeType, content }: QrDownloadArtifact): void {
  const blob = content.startsWith("data:")
    ? dataUrlToBlob(content)
    : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  link.click();

  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [metadata, base64] = dataUrl.split(",");
  const mimeType = metadata.match(/^data:(.*?);base64$/)?.[1] ?? "application/octet-stream";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return new Blob([bytes], { type: mimeType });
}

export function buildDirectUrlPayload(destination: string): QrPayloadConfigV1<"url"> {
  return createDirectUrlPayload(destination);
}
