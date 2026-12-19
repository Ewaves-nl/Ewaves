import { useServerFn } from "@tanstack/react-start";
import { submitToSearchEngines } from "@/lib/indexnow.functions";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { uploadImageFile } from "@/lib/upload";
import { sanitizeBlogHtml } from "@/lib/blog-html";
import { Bold, Eye, ExternalLink, Heading2, Heading3, ImagePlus, Link2, List, ListOrdered, Pencil, Plus, Quote, Search, Trash2, Upload } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/blogs")({
  component: BlogsAdmin,
});

type Category = "blog" | "nieuws";
type Post = {
  id?: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  is_published: boolean;
  published_at: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  category: Category;
  created_at?: string;
  updated_at?: string;
};

const CATEGORY_LABEL: Record<Category, string> = { blog: "Blog", nieuws: "Nieuws" };
const emptyPost = (category: Category): Post => ({ slug: "", title: "", excerpt: "", content: "", cover_image: "", is_published: false, published_at: null, category });

/** URL slug from a title: lowercase, accents removed, words joined with dashes. */
export function slugify(title: string): string {
  return title
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " en ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** `yyyy-mm-dd` for a date input, from an ISO timestamp. */
const toDateInput = (iso: string | null) => (iso ? new Date(iso).toISOString().slice(0, 10) : "");

function BlogsAdmin() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [editing, setEditing] = useState<Post | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [preview, setPreview] = useState(false);
  const [filter, setFilter] = useState<"alles" | Category>("alles");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const notifySearch = useServerFn(submitToSearchEngines);

  async function load() {
    const { data } = await supabase.from("blog_posts").select("*").order("published_at", { ascending: false, nullsFirst: true }).order("created_at", { ascending: false });
    setPosts((data ?? []) as Post[]);
  }
  useEffect(() => { load(); }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => (filter === "alles" || (p.category ?? "blog") === filter) && (!q || p.title.toLowerCase().includes(q) || p.slug.includes(q)));
  }, [posts, filter, query]);
  const counts = useMemo(() => ({ blog: posts.filter((p) => (p.category ?? "blog") === "blog").length, nieuws: posts.filter((p) => p.category === "nieuws").length }), [posts]);

  function openNew(category: Category) {
    setEditing(emptyPost(category));
    setSlugTouched(false);
    setPreview(false);
  }
  function openEdit(p: Post) {
    setEditing({ ...p, category: p.category ?? "blog" });
    setSlugTouched(true);
    setPreview(false);
  }

  async function save() {
    if (!editing) return;
    const slug = slugify(editing.slug || editing.title);
    if (!editing.title.trim() || !slug) { toast.error("Geef het bericht een titel"); return; }
    const clash = posts.find((p) => p.slug === slug && p.id !== editing.id);
    if (clash) { toast.error(`De URL "${slug}" bestaat al bij "${clash.title}"`); return; }
    const { id, created_at, updated_at, ...rest } = editing;
    const payload = { ...rest, slug, title: editing.title.trim(), published_at: editing.is_published && !editing.published_at ? new Date().toISOString() : editing.published_at };
    setBusy(true);
    const res = id ? await supabase.from("blog_posts").update(payload).eq("id", id) : await supabase.from("blog_posts").insert(payload);
    setBusy(false);
    if (res.error) { toast.error(res.error.message); return; }
    toast.success(payload.is_published ? "Opgeslagen en gepubliceerd" : "Opgeslagen als concept");
    setEditing(null);
    load();
    // Let Bing and AI search engines know about the changed page (best effort).
    if (payload.is_published) notifySearch({ data: { paths: [`/blog/${slug}`, payload.category === "nieuws" ? "/nieuws" : "/blog"] } }).catch(() => undefined);
  }

  async function remove(p: Post) {
    if (!confirm(`"${p.title}" definitief verwijderen? Dit kan niet ongedaan worden gemaakt.`)) return;
    const { error } = await supabase.from("blog_posts").delete().eq("id", p.id!);
    if (error) toast.error(error.message);
    else { toast.success("Verwijderd"); load(); }
  }

  async function togglePublished(p: Post) {
    const next = !p.is_published;
    const { error } = await supabase.from("blog_posts").update({ is_published: next, published_at: next && !p.published_at ? new Date().toISOString() : p.published_at }).eq("id", p.id!);
    if (error) toast.error(error.message);
    else { toast.success(next ? "Gepubliceerd" : "Offline gezet"); load(); }
  }

  /** Wraps the selection in the content field with HTML (or inserts it at the cursor). */
  function wrap(before: string, after = "", placeholder = "") {
    const el = contentRef.current;
    if (!el || !editing) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const sel = value.slice(a, b) || placeholder;
    const next = value.slice(0, a) + before + sel + after + value.slice(b);
    setEditing({ ...editing, content: next });
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + before.length, a + before.length + sel.length); });
  }
  function insertList(tag: "ul" | "ol") {
    const el = contentRef.current;
    if (!el) return;
    const sel = el.value.slice(el.selectionStart, el.selectionEnd);
    const items = (sel || "Punt 1\nPunt 2").split("\n").filter(Boolean).map((l) => `  <li>${l.replace(/^[-*•]\s*/, "")}</li>`).join("\n");
    wrap(`<${tag}>\n${items}\n</${tag}>`, "", "");
  }
  function insertLink() {
    const url = prompt("Link naar (bijv. /e-crossers/talaria-sting-mx5 of https://...)");
    if (!url) return;
    wrap(`<a href="${url.replace(/"/g, "&quot;")}">`, "</a>", "linktekst");
  }
  async function insertImage(file: File) {
    setBusy(true);
    const up = await uploadImageFile(file, "blog-images");
    setBusy(false);
    if (!up) return;
    const alt = prompt("Korte omschrijving van de foto (voor Google en slechtzienden)") ?? "";
    wrap(`\n<img src="${up.url}" alt="${alt.replace(/"/g, "&quot;")}" loading="lazy" />\n`);
  }

  const seoTitle = editing ? editing.seo_title || editing.title : "";
  const seoDesc = editing ? editing.seo_description || editing.excerpt || "" : "";

  return (
    <div className="p-6 lg:p-8 max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-semibold mr-auto">Blogs & nieuws</h1>
        <Button variant="outline" onClick={() => openNew("nieuws")}><Plus className="size-4 mr-1" /> Nieuwsbericht</Button>
        <Button onClick={() => openNew("blog")}><Plus className="size-4 mr-1" /> Blog</Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(["alles", "blog", "nieuws"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 h-8 rounded-md text-sm transition ${filter === f ? "bg-brand text-brand-foreground" : "bg-card border border-border hover:border-brand/50"}`}>
            {f === "alles" ? `Alles (${posts.length})` : `${CATEGORY_LABEL[f]} (${counts[f]})`}
          </button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="size-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-foreground/40" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Zoek op titel" className="pl-8 h-8" />
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-left text-xs text-foreground/60">
            <tr><th className="px-4 py-2">Titel</th><th className="px-4 py-2">Soort</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">Datum</th><th></th></tr>
          </thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={5} className="p-5 text-foreground/60">Niets gevonden.</td></tr>}
            {shown.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-4 py-2">
                  <button className="font-medium text-left hover:text-brand" onClick={() => openEdit(p)}>{p.title}</button>
                  <div className="text-xs text-foreground/50">/blog/{p.slug}</div>
                </td>
                <td className="px-4 py-2">{CATEGORY_LABEL[p.category ?? "blog"]}</td>
                <td className="px-4 py-2">
                  <button onClick={() => togglePublished(p)} className={`inline-flex rounded border px-2 py-0.5 text-xs ${p.is_published ? "border-green-500/30 bg-green-500/10 text-green-600" : "border-border bg-muted text-foreground/60"}`} title={p.is_published ? "Klik om offline te zetten" : "Klik om te publiceren"}>
                    {p.is_published ? "Online" : "Concept"}
                  </button>
                </td>
                <td className="px-4 py-2 text-foreground/60">{p.published_at ? new Date(p.published_at).toLocaleDateString("nl-NL") : "-"}</td>
                <td className="px-4 py-2 text-right whitespace-nowrap">
                  {p.is_published && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex p-2 text-foreground/60 hover:text-brand" aria-label="Bekijk op de site"><ExternalLink className="size-4" /></a>}
                  <Button size="sm" variant="ghost" onClick={() => openEdit(p)} aria-label="Bewerken"><Pencil className="size-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(p)} aria-label="Verwijderen"><Trash2 className="size-4 text-red-500" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?.id ? "Bewerken" : editing?.category === "nieuws" ? "Nieuw nieuwsbericht" : "Nieuwe blog"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-[1fr_160px_160px] gap-3">
                <div>
                  <Label>Titel</Label>
                  <Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value, slug: slugTouched ? editing.slug : slugify(e.target.value) })} />
                </div>
                <div>
                  <Label>Soort</Label>
                  <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as Category })} className="mt-0 h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm">
                    <option value="blog">Blog</option>
                    <option value="nieuws">Nieuws</option>
                  </select>
                </div>
                <div>
                  <Label>Publicatiedatum</Label>
                  <Input type="date" value={toDateInput(editing.published_at)} onChange={(e) => setEditing({ ...editing, published_at: e.target.value ? new Date(`${e.target.value}T09:00:00`).toISOString() : null })} />
                </div>
              </div>

              <div>
                <Label>URL</Label>
                <div className="flex items-center gap-1 text-sm">
                  <span className="text-foreground/50">ewaves.nl/blog/</span>
                  <Input value={editing.slug} onChange={(e) => { setSlugTouched(true); setEditing({ ...editing, slug: e.target.value }); }} onBlur={() => setEditing({ ...editing, slug: slugify(editing.slug) })} className="h-8" />
                </div>
              </div>

              <div>
                <Label>Samenvatting</Label>
                <Textarea rows={2} value={editing.excerpt ?? ""} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} placeholder="Eén of twee zinnen. Staat op de overzichtspagina en onder de titel in Google." />
              </div>

              <div>
                <Label>Cover-foto</Label>
                <div className="flex gap-3 items-center mt-1">
                  {editing.cover_image ? <img src={editing.cover_image} alt="" className="h-16 w-24 rounded object-cover border border-border" /> : <div className="h-16 w-24 rounded border border-dashed border-border" />}
                  <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-brand">
                    <Upload className="size-4" /> {editing.cover_image ? "Andere foto" : "Foto uploaden"}
                    <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                      const f = e.target.files?.[0]; if (!f) return;
                      setBusy(true);
                      const up = await uploadImageFile(f, "blog-images");
                      setBusy(false);
                      if (up) setEditing({ ...editing, cover_image: up.url });
                    }} />
                  </label>
                  {editing.cover_image && <button className="text-sm text-foreground/50 hover:text-red-500" onClick={() => setEditing({ ...editing, cover_image: "" })}>Weghalen</button>}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label>Tekst</Label>
                  <button className="inline-flex items-center gap-1 text-sm text-brand" onClick={() => setPreview(!preview)}>
                    {preview ? <><Pencil className="size-3.5" /> Bewerken</> : <><Eye className="size-3.5" /> Voorbeeld</>}
                  </button>
                </div>
                {preview ? (
                  <div className="rounded-md border border-border p-4 max-h-[50vh] overflow-y-auto">
                    {editing.excerpt && <p className="text-lg mb-4">{editing.excerpt}</p>}
                    <div className="blog-content prose whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(editing.content) }} />
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-1 rounded-t-md border border-b-0 border-border bg-muted/30 p-1">
                      <ToolButton label="Kopje" onClick={() => wrap("<h2>", "</h2>", "Kopje")}><Heading2 className="size-4" /></ToolButton>
                      <ToolButton label="Subkopje" onClick={() => wrap("<h3>", "</h3>", "Subkopje")}><Heading3 className="size-4" /></ToolButton>
                      <ToolButton label="Vet" onClick={() => wrap("<strong>", "</strong>", "tekst")}><Bold className="size-4" /></ToolButton>
                      <ToolButton label="Opsomming" onClick={() => insertList("ul")}><List className="size-4" /></ToolButton>
                      <ToolButton label="Genummerde lijst" onClick={() => insertList("ol")}><ListOrdered className="size-4" /></ToolButton>
                      <ToolButton label="Citaat" onClick={() => wrap("<blockquote>", "</blockquote>", "Citaat")}><Quote className="size-4" /></ToolButton>
                      <ToolButton label="Link" onClick={insertLink}><Link2 className="size-4" /></ToolButton>
                      <label className="inline-flex h-8 items-center gap-1 rounded px-2 text-sm hover:bg-background cursor-pointer" title="Foto in de tekst">
                        <ImagePlus className="size-4" /> Foto
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) insertImage(f); e.currentTarget.value = ""; }} />
                      </label>
                    </div>
                    <Textarea ref={contentRef} rows={16} className="rounded-t-none font-mono text-[13px]" value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} placeholder="Typ hier je tekst. Gewone alinea's: gewoon een lege regel ertussen. Selecteer tekst en klik op een knop om er een kopje, vet of lijst van te maken." />
                  </>
                )}
              </div>

              <details className="rounded-md border border-border p-3">
                <summary className="cursor-pointer text-sm font-medium">Google-weergave (optioneel)</summary>
                <div className="mt-3 space-y-3">
                  <div className="rounded border border-border bg-background p-3">
                    <div className="text-xs text-foreground/50">ewaves.nl › blog › {slugify(editing.slug || editing.title) || "..."}</div>
                    <div className="text-[#8ab4f8] text-base leading-snug">{(seoTitle || "Titel").slice(0, 60)} | EWaves</div>
                    <div className="text-sm text-foreground/70">{seoDesc.slice(0, 160) || "Samenvatting verschijnt hier."}</div>
                  </div>
                  <div>
                    <Label>Titel in Google</Label>
                    <Input value={editing.seo_title ?? ""} maxLength={60} onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })} placeholder="Leeg = de titel" />
                    <p className={`mt-1 text-xs ${seoTitle.length > 51 ? "text-amber-600" : "text-muted-foreground"}`}>{seoTitle.length} van 51 tekens</p>
                  </div>
                  <div>
                    <Label>Omschrijving in Google</Label>
                    <Textarea rows={2} maxLength={160} value={editing.seo_description ?? ""} onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })} placeholder="Leeg = de samenvatting" />
                    <p className={`mt-1 text-xs ${seoDesc.length > 155 || (seoDesc.length > 0 && seoDesc.length < 120) ? "text-amber-600" : "text-muted-foreground"}`}>{seoDesc.length} tekens (ideaal 120–155)</p>
                  </div>
                </div>
              </details>

              <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                <Switch checked={editing.is_published} onCheckedChange={(v) => setEditing({ ...editing, is_published: v })} />
                <Label className="mr-auto">{editing.is_published ? "Online zetten" : "Als concept bewaren"}</Label>
                <Button variant="outline" onClick={() => setEditing(null)}>Annuleren</Button>
                <Button onClick={save} disabled={busy}>{busy ? "Bezig…" : "Opslaan"}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ToolButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} onClick={onClick} className="inline-flex size-8 items-center justify-center rounded hover:bg-background">
      {children}
    </button>
  );
}
