import "server-only";

import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { del, get, put } from "@vercel/blob";

// Local / no-token fallback. On Vercel without Blob, /tmp is ephemeral — prefer Blob.
const PHOTO_ROOT = process.env.VERCEL
  ? path.join(os.tmpdir(), "loksy-lockbox-photos")
  : path.join(process.cwd(), ".data", "lockbox-photos");

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const MAX_LOCKBOX_PHOTO_BYTES = 5 * 1024 * 1024;

export function extensionForContentType(contentType: string): string | null {
  return ALLOWED[contentType] ?? null;
}

export function contentTypeForExtension(ext: string): string | null {
  const entry = Object.entries(ALLOWED).find(([, e]) => e === ext);
  return entry?.[0] ?? null;
}

export function lockboxPhotoPathname(
  lockboxId: string,
  photoId: string,
  ext: string,
): string {
  return `lockbox-photos/${lockboxId}/${photoId}.${ext}`;
}

function localPhotoPath(lockboxId: string, photoId: string, ext: string): string {
  return path.join(PHOTO_ROOT, lockboxId, `${photoId}.${ext}`);
}

function useBlobStore(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function writeLockboxPhotoFile(input: {
  lockboxId: string;
  photoId: string;
  ext: string;
  contentType: string;
  bytes: Buffer;
}): Promise<{ blobPathname?: string }> {
  const pathname = lockboxPhotoPathname(
    input.lockboxId,
    input.photoId,
    input.ext,
  );

  if (useBlobStore()) {
    try {
      await put(pathname, input.bytes, {
        access: "private",
        contentType: input.contentType,
        addRandomSuffix: false,
      });
      return { blobPathname: pathname };
    } catch (err) {
      console.error("[loksy:lockbox-photos:blob-write]", err);
      throw new Error(
        "Could not store the lockbox photo. Try again without it, or use a smaller image.",
      );
    }
  }

  try {
    const dir = path.join(PHOTO_ROOT, input.lockboxId);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(
      localPhotoPath(input.lockboxId, input.photoId, input.ext),
      input.bytes,
    );
    return {};
  } catch (err) {
    console.error("[loksy:lockbox-photos:write]", err);
    throw new Error(
      "Could not store the lockbox photo. Try again without it, or use a smaller image.",
    );
  }
}

/** Open photo bytes for the auth-gated API route (Blob stream or local file). */
export async function openLockboxPhotoFile(input: {
  lockboxId: string;
  photoId: string;
  ext: string;
  blobPathname?: string;
}): Promise<
  | { body: ReadableStream<Uint8Array> | Uint8Array; contentType: string }
  | null
> {
  const pathname =
    input.blobPathname ||
    lockboxPhotoPathname(input.lockboxId, input.photoId, input.ext);

  if (useBlobStore() && input.blobPathname) {
    try {
      const result = await get(pathname, { access: "private" });
      if (!result || result.statusCode !== 200 || !result.stream) {
        return null;
      }
      return {
        body: result.stream,
        contentType:
          result.blob.contentType ||
          contentTypeForExtension(input.ext) ||
          "image/jpeg",
      };
    } catch (err) {
      console.error("[loksy:lockbox-photos:blob-read]", err);
      return null;
    }
  }

  // Legacy local /tmp or .data files (and Blob-less local uploads)
  try {
    const bytes = await fs.readFile(
      localPhotoPath(input.lockboxId, input.photoId, input.ext),
    );
    return {
      body: new Uint8Array(bytes),
      contentType: contentTypeForExtension(input.ext) || "image/jpeg",
    };
  } catch {
    // Last chance: try Blob even without blobPathname (new uploads always set it)
    if (useBlobStore()) {
      try {
        const result = await get(pathname, { access: "private" });
        if (result?.statusCode === 200 && result.stream) {
          return {
            body: result.stream,
            contentType:
              result.blob.contentType ||
              contentTypeForExtension(input.ext) ||
              "image/jpeg",
          };
        }
      } catch {
        // fall through
      }
    }
    return null;
  }
}

export async function deleteLockboxPhotoFile(input: {
  lockboxId: string;
  photoId: string;
  ext: string;
  blobPathname?: string;
}): Promise<void> {
  const pathname =
    input.blobPathname ||
    lockboxPhotoPathname(input.lockboxId, input.photoId, input.ext);

  if (useBlobStore()) {
    try {
      await del(pathname);
    } catch {
      // ignore missing blobs
    }
  }

  try {
    await fs.unlink(localPhotoPath(input.lockboxId, input.photoId, input.ext));
  } catch {
    // ignore missing files
  }
}
