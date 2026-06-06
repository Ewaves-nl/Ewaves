import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Copy } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/kortingen")({
  component: DiscountAdmin,
});

const empty = {
  code: "", description: "", discount_type: "percentage", discount_value: 10,
  minimum_order: 0, max_uses: null, valid_from: "", valid_until: "", is_active: true,
};

function DiscountAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const { data } = await supabase.from("discount_codes").select("*").order("created_at", { ascending: false });
    setItems(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing.code) { toast.error("Code is verplicht"); return; }
    const payload = { ...editing };
    payload.code = String(payload.code).toUpperCase().trim();
    payload.discount_value = Number(payload.discount_value) || 0;
    payload.minimum_order = Number(payload.minimum_order) || 0;
    payload.max_uses = payload.max_uses === "" || payload.max_uses == null ? null : Number(payload.max_uses);
    payload.valid_from = payload.valid_from || null;
    payload.valid_until = payload.valid_until || null;
    const { id, created_at, updated_at, uses, ...rest } = payload;
    const res = id
      ? await supabase.from("discount_codes").update(rest).eq("id", id)
      : await supabase.from("discount_codes").insert(rest);
    if (res.error) toast.error(res.error.message);
    else { toast.success("Opgeslagen"); setOpen(false); load(); }
  }

  async function remove(id: string) {
    if (!confirm("Verwijderen?")) return;
    await supabase.from("discount_codes").delete().eq("id", id); load();
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">Kortingscodes</h1>
          <p className="text-sm text-foreground/60 mt-1">Maak codes voor acties en campagnes.</p>
        </div>
        <Button onClick={() => { setEditing({ ...empty }); setOpen(true); }}>
          <Plus className="size-4 mr-2" /> Nieuwe code
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        {items.length === 0 ? (
          <div className="p-16 text-center text-foreground/60">Nog geen kortingscodes.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
              <tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Korting</th><th className="px-4 py-3">Min. bestel</th><th className="px-4 py-3">Gebruikt</th><th className="px-4 py-3">Geldig</th><th className="px-4 py-3">Actief</th><th className="px-4 py-3"></th></tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d.id} className="border-t border-border">
                  <td className="px-4 py-3 font-mono font-semibold">
                    {d.code}
                    <button onClick={() => { navigator.clipboard.writeText(d.code); toast.success("Gekopieerd"); }} className="ml-2 text-foreground/40 hover:text-brand"><Copy className="size-3 inline" /></button>
                  </td>
                  <td className="px-4 py-3">{d.discount_type === "percentage" ? `${d.discount_value}%` : `€ ${d.discount_value}`}</td>
                  <td className="px-4 py-3">€ {Number(d.minimum_order).toFixed(2)}</td>
                  <td className="px-4 py-3">{d.uses}{d.max_uses ? ` / ${d.max_uses}` : ""}</td>
                  <td className="px-4 py-3 text-xs text-foreground/60">
                    {d.valid_from ? new Date(d.valid_from).toLocaleDateString("nl-NL") : "—"} → {d.valid_until ? new Date(d.valid_until).toLocaleDateString("nl-NL") : "—"}
                  </td>
                  <td className="px-4 py-3">{d.is_active ? <span className="text-green-600">Ja</span> : <span className="text-foreground/50">Nee</span>}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Button size="icon" variant="ghost" onClick={() => { setEditing(d); setOpen(true); }}><Pencil className="size-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(d.id)}><Trash2 className="size-4 text-red-500" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editing?.id ? "Code bewerken" : "Nieuwe kortingscode"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Code"><Input value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })} placeholder="ZOMER10" /></Field>
                <Field label="Omschrijving (intern)"><Input value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
                <Field label="Type">
                  <Select value={editing.discount_type} onValueChange={(v) => setEditing({ ...editing, discount_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Vast bedrag (€)</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Waarde"><Input type="number" value={editing.discount_value} onChange={(e) => setEditing({ ...editing, discount_value: e.target.value })} /></Field>
                <Field label="Minimum bestelbedrag (€)"><Input type="number" value={editing.minimum_order} onChange={(e) => setEditing({ ...editing, minimum_order: e.target.value })} /></Field>
                <Field label="Max. aantal gebruiken (leeg = onbeperkt)"><Input type="number" value={editing.max_uses ?? ""} onChange={(e) => setEditing({ ...editing, max_uses: e.target.value })} /></Field>
                <Field label="Geldig vanaf"><Input type="datetime-local" value={editing.valid_from ? String(editing.valid_from).slice(0, 16) : ""} onChange={(e) => setEditing({ ...editing, valid_from: e.target.value })} /></Field>
                <Field label="Geldig tot"><Input type="datetime-local" value={editing.valid_until ? String(editing.valid_until).slice(0, 16) : ""} onChange={(e) => setEditing({ ...editing, valid_until: e.target.value })} /></Field>
              </div>
              <div className="flex items-center gap-3"><Switch checked={editing.is_active} onCheckedChange={(v) => setEditing({ ...editing, is_active: v })} /><Label>Actief</Label></div>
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
