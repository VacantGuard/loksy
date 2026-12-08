import "server-only";

import { randomUUID } from "crypto";
import {
  addLockboxPhoto,
  getLockboxById,
  removeLockboxPhoto,
} from "@/lib/db";
import {
  extensionForContentType,
  MAX_LOCKBOX_PHOTO_BYTES,
  writeLockboxPhotoFile,
} from "@/lib/lockbox-photos";
import type { Lockbox, LockboxPhoto, UserRole } from "@/lib/types";

export type PhotoUploadResult =
  | { ok: true; box: Lockbox; photo: LockboxPhoto }
  | { ok: false; error: string };

export async function uploadLockboxPhoto(input: {
  lockboxId: string;
  file: File;
  caption?: string;
  uploadedById: string;
  uploadedByRole: UserRole;
  /** Restrict to this owner’s lockbox when role is owner. */
  ownerId?: string;
}): Promise<PhotoUploadResult> {
  const box = await getLockboxById(input.lockboxId);
  if (!box) return { ok: false, error: "Lockbox not found." };
  if (input.ownerId && box.ownerId !== input.ownerId) {
    return { ok: false, error: "Lockbox not found." };
  }

  if (!input.file || input.file.size === 0) {
    return { ok: false, error: "Choose a photo to upload." };
  }
  if (input.file.size > MAX_LOCKBOX_PHOTO_BYTES) {
    return { ok: false, error: "Photo must be 5 MB or smaller." };
  }

  const ext = extensionForContentType(input.file.type);
  if (!ext) {
    return { ok: false, error: "Use a JPEG, PNG, WebP, or GIF image." };
  }

  const photoId = randomUUID();
  const bytes = Buffer.from(await input.file.arrayBuffer());
  const stored = await writeLockboxPhotoFile({
    lockboxId: input.lockboxId,
    photoId,
    ext,
    contentType: input.file.type,
    bytes,
  });

  const photo: LockboxPhoto = {
    id: photoId,
    ext,
    contentType: input.file.type,
    blobPathname: stored.blobPathname,
    caption: input.caption?.trim() || undefined,
    uploadedById: input.uploadedById,
    uploadedByRole: input.uploadedByRole,
    createdAt: new Date().toISOString(),
  };

  const updated = await addLockboxPhoto({
    lockboxId: input.lockboxId,
    ownerId: input.ownerId,
    photo,
  });

  if (!updated) {
    return { ok: false, error: "Could not save photo." };
  }

  return { ok: true, box: updated, photo };
}

export async function deleteUploadedLockboxPhoto(input: {
  lockboxId: string;
  photoId: string;
  ownerId?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const removed = await removeLockboxPhoto(input);
  if (!removed) return { ok: false, error: "Photo not found." };
  return { ok: true };
}
