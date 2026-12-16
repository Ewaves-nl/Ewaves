/**
 * Media still stored on the old Lovable CDN (`/__l5e/...`) does not load outside Lovable hosting.
 * Until those files are moved into public/media, video blocks that point there are left out
 * instead of showing an empty player. Move a file, point the import at the new path, and it shows again.
 */
export function isHostedMedia(src?: string | null): src is string {
  return !!src && !src.startsWith("/__l5e/");
}
