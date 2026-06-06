import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export async function uploadToBucket(
  file: File,
  bucket: "product-images" | "blog-images" = "product-images",
): Promise<string | null> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: false });
  if (error) {
    toast.error(error.message);
    return null;
  }
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  // Also register in media_assets (best-effort, ignore errors)
  await supabase.from("media_assets").insert({
    url: data.publicUrl,
    storage_path: `${bucket}/${path}`,
    name: file.name,
    mime_type: file.type,
    size_bytes: file.size,
    folder: bucket,
  });
  return data.publicUrl;
}
