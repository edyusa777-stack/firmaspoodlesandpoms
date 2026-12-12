import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { MediaItemType } from "./types";

export interface R2BucketLike {
  put(
    key: string,
    value: ReadableStream | ArrayBuffer | ArrayBufferView | string | Blob,
    options?: {
      httpMetadata?: {
        contentType?: string;
        cacheControl?: string;
      };
      customMetadata?: Record<string, string>;
    }
  ): Promise<unknown>;
  get(key: string): Promise<{
    body: ReadableStream | null;
    httpMetadata?: { contentType?: string; cacheControl?: string };
  } | null>;
  delete(keys: string | string[]): Promise<void>;
}

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export function resolveMediaKind(mimeType: string): {
  tipo: MediaItemType;
  ext: string;
  maxBytes: number;
} | null {
  if (mimeType in IMAGE_TYPES) {
    return { tipo: "image", ext: IMAGE_TYPES[mimeType], maxBytes: MAX_IMAGE_BYTES };
  }
  if (mimeType in VIDEO_TYPES) {
    return { tipo: "video", ext: VIDEO_TYPES[mimeType], maxBytes: MAX_VIDEO_BYTES };
  }
  return null;
}

export async function getMediaBucket(): Promise<R2BucketLike | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx.env as unknown as Record<string, unknown>;
    const bucket = env.MEDIA_BUCKET as R2BucketLike | undefined;
    return bucket ?? null;
  } catch {
    return null;
  }
}

export function buildMediaKey(slug: string, ext: string): string {
  const cleanSlug =
    slug
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "ejemplar";
  const stamp = Date.now();
  const rand = Math.random().toString(36).slice(2, 8);
  return `ejemplares/${cleanSlug}/${stamp}-${rand}.${ext}`;
}
