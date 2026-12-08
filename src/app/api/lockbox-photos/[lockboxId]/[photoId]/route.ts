import { NextResponse } from "next/server";
import { findUserById, getLockboxById } from "@/lib/db";
import {
  contentTypeForExtension,
  readLockboxPhotoFile,
} from "@/lib/lockbox-photos";
import { getSession } from "@/lib/session";

type RouteParams = {
  params: Promise<{ lockboxId: string; photoId: string }>;
};

/** Serve an install photo to the owning account or any admin. */
export async function GET(_request: Request, { params }: RouteParams) {
  const { lockboxId, photoId } = await params;
  const { userId } = await getSession();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const user = await findUserById(userId);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const box = await getLockboxById(lockboxId);
  if (!box) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const role = user.role ?? "owner";
  const isOwner = role === "owner" && box.ownerId === user.id;
  const isAdmin = role === "admin";
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const photo = (box.photos ?? []).find((p) => p.id === photoId);
  if (!photo) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const bytes = await readLockboxPhotoFile({
    lockboxId,
    photoId,
    ext: photo.ext,
  });
  if (!bytes) {
    return NextResponse.json({ error: "Missing file" }, { status: 404 });
  }

  const contentType =
    photo.contentType || contentTypeForExtension(photo.ext) || "image/jpeg";

  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
