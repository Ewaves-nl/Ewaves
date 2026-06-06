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
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/faqs")({
  component: FaqsAdmin,
});

const empty = { question: "", answer: "", category: "algemeen", sort_order: 0, is_visible: true };

function FaqsAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const { data } = await supabase.from("faqs").select("*").order("category").order("sort_order");
    setItems(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing.question || !editing.answer) { toast.error("Vraag en antwoord verplicht"); return; }
    const { id, created_at, updated_at, ...rest } = editing;
    const res = id
      ? await supabase.from("faqs").update(rest).eq("id", id)
      : await supabase.from("faqs").insert(rest);
    if (res.error) toast.error(res.error.message);
    else { toast.success("Opgeslagen"); setOpen(false); load(); }
  }

  async function remove(id: string) {
    if (!confirm("Verwijderen?")) return;
    const { error } = await supabase.from("faqs").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Verwijderd"); load(); }
  }

  async function reorder(id: string, dir: -1 | 1) {
    const idx = items.findIndex(i => i.id === id);
    const j = idx + dir;
    if (j < 0 || j >= items.length) return;
    const a = items[idx], b = items[j];
    await Promise.all([
      supabase.from("faqs").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("faqs").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    load();
  }

  async function toggleVisible(id: string, v: boolean) {
    await supabase.from("faqs").update({ is_visible: v }).eq("id", id);
    load();
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">FAQ's</h1>
          <p className="text-sm text-foreground/60 mt-1">Veelgestelde vragen die op de Service- en Werkplaatspagina verschijnen.</p>
        </div>
        <Button onClick={() => { setEditing({ ...empty, sort_order: items.length }); setOpen(true); }}>
          <Plus className="size-4 mr-2" /> Nieuwe FAQ
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        {items.length === 0 ? (
          <div className="p-16 text-center text-foreground/60">Nog geen FAQ's. Voeg je eerste vraag toe.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
              <tr><th className="px-4 py-3">Categorie</th><th className="px-4 py-3">Vraag</th><th className="px-4 py-3">Zichtbaar</th><th className="px-4 py-3 text-right">Acties</th></tr>
            </thead>
            <tbody>
              {items.map((f) => (
                <tr key={f.id} className="border-t border-border">
                  <td className="px-4 py-3 text-xs"><span className="rounded bg-muted px-2 py-0.5">{f.category}</span></td>
                  <td className="px-4 py-3">{f.question}</td>
                  <td className="px-4 py-3"><Switch checked={f.is_visible} onCheckedChange={(v) => toggleVisible(f.id, v)} /></td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Button size="icon" variant="ghost" onClick={() => reorder(f.id, -1)}><ArrowUp className="size-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => reorder(f.id, 1)}><ArrowDown className="size-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => { setEditing(f); setOpen(true); }}><Pencil className="size-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(f.id)}><Trash2 className="size-4 text-red-500" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editing?.id ? "FAQ bewerken" : "Nieuwe FAQ"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <Field label="Categorie"><Input value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} placeholder="algemeen, service, bezorging…" /></Field>
              <Field label="Vraag"><Input value={editing.question} onChange={(e) => setEditing({ ...editing, question: e.target.value })} /></Field>
              <Field label="Antwoord"><Textarea rows={6} value={editing.answer} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} /></Field>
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
