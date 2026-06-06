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
import { Plus, Pencil, Trash2, Star, Upload } from "lucide-react";
import { uploadToBucket } from "@/lib/upload";
import { SignedImg } from "@/components/SignedImg";

export const Route = createFileRoute("/_authenticated/admin/reviews")({
  component: ReviewsAdmin,
});

const empty = { name: "", location: "", rating: 5, quote: "", avatar_url: "", product_ref: "", sort_order: 0, is_visible: true };

function ReviewsAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const { data } = await supabase.from("testimonials").select("*").order("sort_order");
    setItems(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing.name || !editing.quote) { toast.error("Naam en quote verplicht"); return; }
    const { id, created_at, updated_at, ...rest } = editing;
    rest.rating = Number(rest.rating) || 5;
    const res = id
      ? await supabase.from("testimonials").update(rest).eq("id", id)
      : await supabase.from("testimonials").insert(rest);
    if (res.error) toast.error(res.error.message);
    else { toast.success("Opgeslagen"); setOpen(false); load(); }
  }

  async function remove(id: string) {
    if (!confirm("Verwijderen?")) return;
    await supabase.from("testimonials").delete().eq("id", id); load();
  }

  async function uploadAvatar(file: File) {
    const url = await uploadToBucket(file, "product-images");
    if (url) setEditing({ ...editing, avatar_url: url });
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">Klantreviews</h1>
          <p className="text-sm text-foreground/60 mt-1">Verschijnen op de homepage en productpagina's.</p>
        </div>
        <Button onClick={() => { setEditing({ ...empty, sort_order: items.length }); setOpen(true); }}>
          <Plus className="size-4 mr-2" /> Nieuwe review
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-16 text-center text-foreground/60">
          Nog geen reviews. Voeg je eerste klantreview toe.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((t) => (
            <div key={t.id} className="rounded-lg border border-border bg-card p-5">
              <div className="flex items-start gap-3 mb-3">
                {t.avatar_url ? <SignedImg src={t.avatar_url} className="size-12 rounded-full object-cover" /> : <div className="size-12 rounded-full bg-muted" />}
                <div className="flex-1">
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-xs text-foreground/60">{t.location}</div>
                </div>
                <div className="flex gap-0.5 text-yellow-500">
                  {Array.from({ length: t.rating }).map((_, i) => <Star key={i} className="size-3 fill-current" />)}
                </div>
              </div>
              <p className="text-sm text-foreground/80 italic mb-4">"{t.quote}"</p>
              <div className="flex items-center justify-between text-xs">
                <span className={t.is_visible ? "text-green-600" : "text-foreground/50"}>{t.is_visible ? "Zichtbaar" : "Verborgen"}</span>
                <div>
                  <Button size="icon" variant="ghost" onClick={() => { setEditing(t); setOpen(true); }}><Pencil className="size-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => remove(t.id)}><Trash2 className="size-4 text-red-500" /></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editing?.id ? "Review bewerken" : "Nieuwe review"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Naam"><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
                <Field label="Plaats"><Input value={editing.location ?? ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} /></Field>
              </div>
              <Field label="Sterren (1-5)"><Input type="number" min={1} max={5} value={editing.rating} onChange={(e) => setEditing({ ...editing, rating: e.target.value })} /></Field>
              <Field label="Quote"><Textarea rows={4} value={editing.quote} onChange={(e) => setEditing({ ...editing, quote: e.target.value })} /></Field>
              <Field label="Avatar (optioneel)">
                <div className="flex gap-3 items-center">
                  {editing.avatar_url && <SignedImg src={editing.avatar_url} className="size-12 rounded-full object-cover" />}
                  <Input value={editing.avatar_url ?? ""} onChange={(e) => setEditing({ ...editing, avatar_url: e.target.value })} placeholder="https://… of upload" />
                  <label className="cursor-pointer text-brand text-sm flex items-center gap-1"><Upload className="size-4" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadAvatar(f); }} />
                  </label>
                </div>
              </Field>
              <Field label="Product (optioneel slug, bv. 79bike-falcon-pro-l1e)"><Input value={editing.product_ref ?? ""} onChange={(e) => setEditing({ ...editing, product_ref: e.target.value })} /></Field>
              <div className="flex items-center gap-3"><Switch checked={editing.is_visible} onCheckedChange={(v) => setEditing({ ...editing, is_visible: v })} /><Label>Zichtbaar</Label></div>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setOpen(false)}>Annuleren</Button><Button onClick={save}>Opslaan</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label className="mb-1.5 block text-xs uppercase tracking-wide text-foreground/60">{label}</Label>{children}</div>;
}
