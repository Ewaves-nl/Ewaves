import { useServerFn } from "@tanstack/react-start";
import { submitToSearchEngines } from "@/lib/indexnow.functions";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { uploadImageFile } from "@/lib/upload";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/blogs")({
  component: BlogsAdmin,
});

const empty: any = { slug: "", title: "", excerpt: "", content: "", cover_image: "", is_published: false, published_at: null };

function BlogsAdmin() {
  const [posts, setPosts] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const { data } = await supabase.from("blog_posts").select("*").order("created_at", { ascending: false });
    setPosts(data ?? []);
  }
  useEffect(() => { load(); }, []);

  const notifySearch = useServerFn(submitToSearchEngines);
  async function save() {
    if (!editing) return;
    if (!editing.slug || !editing.title) { toast.error("Slug en titel verplicht"); return; }
    const payload = { ...editing };
    if (payload.is_published && !payload.published_at) payload.published_at = new Date().toISOString();
    const { id, created_at, updated_at, ...rest } = payload;
    const res = id
      ? await supabase.from("blog_posts").update(rest).eq("id", id)
      : await supabase.from("blog_posts").insert(rest);
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("Opgeslagen"); setOpen(false); load();
      // Tell Bing/Copilot/ChatGPT search about the changed article (best effort).
      if (rest.is_published) notifySearch({ data: { paths: [`/blog/${rest.slug}`, "/blog"] } }).catch(() => undefined);
    }
  }

  async function remove(p: any) {
    if (!confirm(`Verwijder "${p.title}"?`)) return;
    const { error } = await supabase.from("blog_posts").delete().eq("id", p.id);
    if (error) toast.error(error.message);
    else { toast.success("Verwijderd"); load(); }
  }

  async function uploadCover(file: File): Promise<string | null> {
    // Max 3840 px, opgeslagen als WebP (transparante PNG's en SVG's blijven ongewijzigd).
    return (await uploadImageFile(file, "blog-images"))?.url ?? null;
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-semibold">Blogs</h1>
        <Button onClick={() => { setEditing({ ...empty }); setOpen(true); }}><Plus className="size-4 mr-2" /> Nieuwe blog</Button>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
            <tr><th className="px-4 py-3">Titel</th><th className="px-4 py-3">Slug</th><th className="px-4 py-3">Gepubliceerd</th><th className="px-4 py-3">Datum</th><th></th></tr>
          </thead>
          <tbody>
            {posts.length === 0 && <tr><td colSpan={5} className="p-6 text-foreground/60">Nog geen blogs.</td></tr>}
            {posts.map(p => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-4 py-3 font-medium">{p.title}</td>
                <td className="px-4 py-3 text-xs text-foreground/60">{p.slug}</td>
                <td className="px-4 py-3">{p.is_published ? "Ja" : "Concept"}</td>
                <td className="px-4 py-3 text-foreground/60">{p.published_at ? new Date(p.published_at).toLocaleDateString("nl-NL") : "—"}</td>
                <td className="px-4 py-3 text-right">
                  <Button size="sm" variant="ghost" onClick={() => { setEditing({ ...p }); setOpen(true); }}><Pencil className="size-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(p)}><Trash2 className="size-4 text-red-500" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?.id ? "Bewerken" : "Nieuwe blog"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div><Label>Titel</Label><Input value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} /></div>
              <div><Label>Slug (URL)</Label><Input value={editing.slug} onChange={e => setEditing({ ...editing, slug: e.target.value })} /></div>
              <div><Label>Samenvatting</Label><Textarea rows={2} value={editing.excerpt ?? ""} onChange={e => setEditing({ ...editing, excerpt: e.target.value })} /></div>
              <div><Label>SEO-titel (Google, max. 51 tekens + " | EWaves")</Label><Input value={editing.seo_title ?? ""} maxLength={60} onChange={e => setEditing({ ...editing, seo_title: e.target.value })} placeholder="Leeg = artikeltitel" /><p className="mt-1 text-xs text-muted-foreground">{(editing.seo_title || editing.title || "").length} tekens</p></div>
              <div><Label>SEO-omschrijving (140–155 tekens)</Label><Textarea rows={2} maxLength={160} value={editing.seo_description ?? ""} onChange={e => setEditing({ ...editing, seo_description: e.target.value })} placeholder="Leeg = samenvatting" /><p className="mt-1 text-xs text-muted-foreground">{(editing.seo_description || editing.excerpt || "").length} tekens</p></div>
              <div>
                <Label>Cover-afbeelding</Label>
                <div className="flex gap-3 items-start mt-1">
                  {editing.cover_image && <img src={editing.cover_image} alt="" className="size-24 rounded object-cover border border-border" />}
                  <div className="flex-1">
                    <Input value={editing.cover_image ?? ""} onChange={e => setEditing({ ...editing, cover_image: e.target.value })} placeholder="URL of upload hieronder" />
                    <label className="mt-2 inline-flex items-center gap-2 cursor-pointer text-sm text-brand">
                      <Upload className="size-4" /> Upload
                      <input type="file" accept="image/*" className="hidden" onChange={async e => {
                        const f = e.target.files?.[0]; if (!f) return;
                        const url = await uploadCover(f);
                        if (url) setEditing({ ...editing, cover_image: url });
                      }} />
                    </label>
                  </div>
                </div>
              </div>
              <div><Label>Inhoud (Markdown/HTML)</Label><Textarea rows={14} value={editing.content ?? ""} onChange={e => setEditing({ ...editing, content: e.target.value })} /></div>
              <div className="flex items-center gap-3">
                <Switch checked={editing.is_published} onCheckedChange={v => setEditing({ ...editing, is_published: v })} />
                <Label>Publiceren</Label>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>Annuleren</Button>
            <Button onClick={save}>Opslaan</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
