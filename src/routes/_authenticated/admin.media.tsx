import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Upload, Trash2, Copy, Search } from "lucide-react";
import { uploadToBucket } from "@/lib/upload";
import { SignedImg } from "@/components/SignedImg";

export const Route = createFileRoute("/_authenticated/admin/media")({
  component: MediaAdmin,
});

function MediaAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);

  async function load() {
    const { data } = await supabase.from("media_assets").select("*").order("created_at", { ascending: false });
    setItems(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    for (const f of Array.from(files)) await uploadToBucket(f, "product-images");
    setUploading(false);
    load();
  }

  async function remove(item: any) {
    if (!confirm(`Verwijder ${item.name}?`)) return;
    if (item.storage_path) {
      const [bucket, ...rest] = item.storage_path.split("/");
      await supabase.storage.from(bucket).remove([rest.join("/")]);
    }
    await supabase.from("media_assets").delete().eq("id", item.id);
    load();
  }

  const filtered = items.filter((i) => !query || i.name?.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">Mediabibliotheek</h1>
          <p className="text-sm text-foreground/60 mt-1">Alle geüploade afbeeldingen — kopieer URL's om te hergebruiken.</p>
        </div>
        <label className="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-brand text-brand-foreground text-sm font-semibold cursor-pointer hover:opacity-90">
          <Upload className="size-4" /> {uploading ? "Uploaden..." : "Upload afbeeldingen"}
          <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => uploadFiles(e.target.files)} />
        </label>
      </div>

      <div className="mb-6 flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-foreground/40" />
          <Input className="pl-9" placeholder="Zoek op naam..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="text-sm text-foreground/60 self-center">{filtered.length} bestanden</div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-16 text-center text-foreground/60">
          Geen afbeeldingen. Upload je eerste bestand.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filtered.map((m) => (
            <div key={m.id} className="group rounded-lg border border-border overflow-hidden bg-card">
              <div className="aspect-square bg-muted/30">
                <SignedImg src={m.url} alt={m.alt_text ?? m.name} className="size-full object-cover" loading="lazy" />
              </div>
              <div className="p-2">
                <div className="text-xs truncate" title={m.name}>{m.name}</div>
                <div className="text-[10px] text-foreground/50">{m.size_bytes ? `${Math.round(m.size_bytes / 1024)} KB` : ""}</div>
                <div className="flex gap-1 mt-1">
                  <button onClick={() => { navigator.clipboard.writeText(m.url); toast.success("URL gekopieerd"); }}
                    className="flex-1 text-xs text-brand hover:underline flex items-center gap-1"><Copy className="size-3" /> Kopieer</button>
                  <button onClick={() => remove(m)} className="text-foreground/50 hover:text-red-500"><Trash2 className="size-3" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
