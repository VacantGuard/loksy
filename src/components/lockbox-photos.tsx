"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import type { LockboxPhoto } from "@/lib/types";
import { lockboxPhotoUrl } from "@/lib/lockbox-photo-urls";

export type PhotoActionState = {
  error?: string;
  success?: string;
};

type UploadAction = (
  prev: PhotoActionState,
  formData: FormData,
) => Promise<PhotoActionState>;

type DeleteAction = (formData: FormData) => Promise<void>;

function PhotoThumb({
  lockboxId,
  photo,
}: {
  lockboxId: string;
  photo: LockboxPhoto;
}) {
  const [missing, setMissing] = useState(false);

  if (missing) {
    return (
      <div className="flex h-full items-center justify-center px-4 text-center text-sm text-fog">
        File missing — remove and upload again.
      </div>
    );
  }

  return (
    <Image
      src={lockboxPhotoUrl(lockboxId, photo.id)}
      alt={photo.caption || "Lockbox install photo"}
      fill
      unoptimized
      className="object-cover"
      sizes="(max-width: 640px) 100vw, 320px"
      onError={() => setMissing(true)}
    />
  );
}

export function LockboxPhotos({
  lockboxId,
  photos,
  uploadAction,
  deleteAction,
  heading = "Install photos",
  emptyLabel = "No install photos yet — add a picture of where the lockbox is mounted.",
}: {
  lockboxId: string;
  photos: LockboxPhoto[];
  uploadAction: UploadAction;
  deleteAction: DeleteAction;
  heading?: string;
  emptyLabel?: string;
}) {
  const [state, action, pending] = useActionState<PhotoActionState, FormData>(
    uploadAction,
    {},
  );

  return (
    <section className="mt-10 border-t border-steel/10 pt-8">
      <h2 className="text-xl font-semibold text-ink">{heading}</h2>
      <p className="mt-2 text-sm text-slate">
        Upload pictures of where the lockbox is mounted. Owners and Loksy ops
        can both add photos here.
      </p>

      {photos.length === 0 ? (
        <p className="mt-4 text-sm text-fog">{emptyLabel}</p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {photos.map((photo) => (
            <li
              key={photo.id}
              className="overflow-hidden border border-steel/10 bg-loksy-white"
            >
              <div className="relative aspect-[4/3] bg-mist/40">
                {/* Auth-gated API images — unoptimized so Next Image doesn't proxy. */}
                <PhotoThumb lockboxId={lockboxId} photo={photo} />
              </div>
              <div className="flex items-start justify-between gap-2 px-3 py-2">
                <div>
                  {photo.caption ? (
                    <p className="text-sm text-ink">{photo.caption}</p>
                  ) : (
                    <p className="text-sm text-fog">Install photo</p>
                  )}
                  <p className="mt-0.5 text-xs text-fog">
                    {photo.uploadedByRole === "admin" ? "Ops" : "Owner"} ·{" "}
                    {new Date(photo.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <form action={deleteAction}>
                  <input type="hidden" name="lockboxId" value={lockboxId} />
                  <input type="hidden" name="photoId" value={photo.id} />
                  <button
                    type="submit"
                    className="text-xs text-danger hover:underline"
                  >
                    Remove
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form action={action} className="mt-6 space-y-3 border border-steel/10 bg-loksy-white p-4">
        <p className="text-sm font-semibold text-ink">Add a photo</p>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Image
          </span>
          <input
            className="block w-full text-sm text-steel file:mr-3 file:rounded-md file:border file:border-steel/15 file:bg-mist/40 file:px-3 file:py-1.5 file:text-sm file:text-ink"
            type="file"
            name="photo"
            accept="image/jpeg,image/png,image/webp,image/gif"
            required
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Caption (optional)
          </span>
          <input
            className="input-field"
            name="caption"
            placeholder="Front door, garage side, etc."
          />
        </label>
        <input type="hidden" name="lockboxId" value={lockboxId} />
        {state.error ? (
          <p className="text-sm text-danger" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p className="text-sm text-ok" role="status">
            {state.success}
          </p>
        ) : null}
        <button type="submit" className="btn-lake" disabled={pending}>
          {pending ? "Uploading…" : "Upload photo"}
        </button>
      </form>
    </section>
  );
}
