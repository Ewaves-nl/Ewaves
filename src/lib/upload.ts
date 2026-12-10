import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { prepareImageUpload, uploadFileName } from "./image-upload";

type Bucket = "product-images" | "blog-images";

/** Uploads a photo to storage; by default it is first scaled to max 3840 px and stored as WebP. */
export async function uploadImageFile(file: File, bucket: Bucket, optimize = true): Promise<{ url: string; path: string; file: File } | null> {
  const prepared = optimize ? await prepareImageUpload(file) : { file, ext: file.name.split(".").pop()?.toLowerCase() || "bin" };
  const path = uploadFileName(crypto.randomUUID(), prepared.ext, "size" in prepared ? prepared.size : undefined);
  const { error } = await supabase.storage.from(bucket).upload(path, prepared.file, { upsert: false, contentType: prepared.file.type || undefined, cacheControl: "31536000" });
  if (error) {
    toast.error(error.message);
    return null;
  }
  return { url: supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl, path, file: prepared.file };
}

/** Upload plus registration in the media library. Pass `optimize: false` for logos that must stay untouched. */
export async function uploadToBucket(
  file: File,
  bucket: Bucket = "product-images",
  opts: { optimize?: boolean } = {},
): Promise<string | null> {
  const up = await uploadImageFile(file, bucket, opts.optimize ?? true);
  if (!up) return null;
  // Also register in media_assets (best-effort, ignore errors)
  await supabase.from("media_assets").insert({
    url: up.url,
    storage_path: `${bucket}/${up.path}`,
    name: file.name,
    mime_type: up.file.type,
    size_bytes: up.file.size,
    folder: bucket,
  });
  return up.url;
}
