/** Public path to the auth-gated photo API (safe for client components). */
export function lockboxPhotoUrl(lockboxId: string, photoId: string): string {
  return `/api/lockbox-photos/${encodeURIComponent(lockboxId)}/${encodeURIComponent(photoId)}`;
}
