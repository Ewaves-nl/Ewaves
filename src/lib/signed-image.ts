import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Buckets that are private but readable by everyone via storage RLS.
// We convert their "public URL" strings into short-lived signed URLs on the fly.
const PRIVATE_BUCKETS = new Set(["product-images", "blog-images"]);

const cache = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

export function parseStorageUrl(url: string): { bucket: string; path: string } | null {
  if (!url) return null;
  const m = url.match(/\/storage\/v1\/object\/(?:public|sign)\/([^/]+)\/([^?]+)/);
  if (!m) return null;
  return { bucket: m[1], path: decodeURIComponent(m[2]) };
}

export async function toSignedUrl(url: string): Promise<string> {
  if (!url) return url;
  const parsed = parseStorageUrl(url);
  if (!parsed || !PRIVATE_BUCKETS.has(parsed.bucket)) return url;
  const cached = cache.get(url);
  if (cached) return cached;
  const existing = inflight.get(url);
  if (existing) return existing;
  const p = (async () => {
    const { data, error } = await supabase.storage
      .from(parsed.bucket)
      .createSignedUrl(parsed.path, 60 * 60);
    inflight.delete(url);
    if (error || !data?.signedUrl) return url;
    cache.set(url, data.signedUrl);
    return data.signedUrl;
  })();
  inflight.set(url, p);
  return p;
}

export function useSignedSrc(src?: string | null): string | undefined {
  const [resolved, setResolved] = useState<string | undefined>(() => {
    if (!src) return undefined;
    const parsed = parseStorageUrl(src);
    if (!parsed || !PRIVATE_BUCKETS.has(parsed.bucket)) return src;
    return cache.get(src);
  });
  useEffect(() => {
    if (!src) { setResolved(undefined); return; }
    let cancelled = false;
    toSignedUrl(src).then((u) => { if (!cancelled) setResolved(u); });
    return () => { cancelled = true; };
  }, [src]);
  return resolved;
}
