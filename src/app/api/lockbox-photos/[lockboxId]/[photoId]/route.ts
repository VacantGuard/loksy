import { NextResponse } from "next/server";
import { findUserById, getLockboxById } from "@/lib/db";
import {
  contentTypeForExtension,
  openLockboxPhotoFile,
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

  const opened = await openLockboxPhotoFile({
    lockboxId,
    photoId,
    ext: photo.ext,
    blobPathname: photo.blobPathname,
  });
  if (!opened) {
    return NextResponse.json({ error: "Missing file" }, { status: 404 });
  }

  const contentType =
    opened.contentType ||
    photo.contentType ||
    contentTypeForExtension(photo.ext) ||
    "image/jpeg";

  const body =
    opened.body instanceof ReadableStream
      ? opened.body
      : Buffer.from(opened.body);

  return new NextResponse(body, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
