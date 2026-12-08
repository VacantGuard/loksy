import "server-only";

import { promises as fs } from "fs";
import os from "os";
import path from "path";

// Vercel’s /var/task is read-only — keep uploads under /tmp (or local .data).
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

function photoPath(lockboxId: string, photoId: string, ext: string): string {
  return path.join(PHOTO_ROOT, lockboxId, `${photoId}.${ext}`);
}

export async function writeLockboxPhotoFile(input: {
  lockboxId: string;
  photoId: string;
  ext: string;
  bytes: Buffer;
}): Promise<void> {
  const dir = path.join(PHOTO_ROOT, input.lockboxId);
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(
      photoPath(input.lockboxId, input.photoId, input.ext),
      input.bytes,
    );
  } catch (err) {
    console.error("[loksy:lockbox-photos:write]", err);
    throw new Error("Could not store the lockbox photo. Try again without it, or use a smaller image.");
  }
}

export async function readLockboxPhotoFile(input: {
  lockboxId: string;
  photoId: string;
  ext: string;
}): Promise<Buffer | null> {
  try {
    return await fs.readFile(
      photoPath(input.lockboxId, input.photoId, input.ext),
    );
  } catch {
    return null;
  }
}

export async function deleteLockboxPhotoFile(input: {
  lockboxId: string;
  photoId: string;
  ext: string;
}): Promise<void> {
  try {
    await fs.unlink(photoPath(input.lockboxId, input.photoId, input.ext));
  } catch {
    // ignore missing files
  }
}
