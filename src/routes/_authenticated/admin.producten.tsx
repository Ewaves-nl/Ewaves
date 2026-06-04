import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { formatPrice } from "@/lib/products";

export const Route = createFileRoute("/_authenticated/admin/producten")({
  component: ProductsAdmin,
});

const CATEGORIES = ["instap", "gevorderd", "high-end"];
const PRODUCT_TYPES = ["e-crosser", "accessoire", "onderdeel", "occasion"];
const STATUSES = ["available", "sold-out", "sale", "deal"];

type Product = any;

const empty: Product = {
  slug: "", name: "", brand: "", category: "instap", product_type: "e-crosser",
  street: "", price: 0, old_price: null, status: "available", badge: "",
  stock: 0, power: "", top_speed: "", range_km: "", weight: "", battery: "",
  short_description: "", long_description: "", image_url: "", gallery: [],
  is_visible: true, sort_order: 0,
};

function ProductsAdmin() {
  const [items, setItems] = useState<Product[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const { data } = await supabase.from("products").select("*").order("sort_order").order("name");
    setItems(data ?? []);
  }
  useEffect(() => { load(); }, []);

  function startNew() { setEditing({ ...empty }); setOpen(true); }
  function startEdit(p: Product) { setEditing({ ...p }); setOpen(true); }

  async function save() {
    if (!editing) return;
    const payload = { ...editing };
    if (payload.old_price === "" || payload.old_price == null) payload.old_price = null;
    else payload.old_price = Number(payload.old_price);
    payload.price = Number(payload.price);
    payload.stock = Number(payload.stock);
    payload.sort_order = Number(payload.sort_order);
    if (!payload.slug || !payload.name || !payload.brand) {
      toast.error("Slug, naam en merk zijn verplicht"); return;
    }
    const { id, created_at, updated_at, ...rest } = payload;
    const res = id
      ? await supabase.from("products").update(rest).eq("id", id)
      : await supabase.from("products").insert(rest);
    if (res.error) toast.error(res.error.message);
    else { toast.success("Opgeslagen"); setOpen(false); load(); }
  }

  async function remove(p: Product) {
    if (!confirm(`Verwijder ${p.name}?`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) toast.error(error.message);
    else { toast.success("Verwijderd"); load(); }
  }

  async function uploadImage(file: File): Promise<string | null> {
    const ext = file.name.split(".").pop();
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file, { upsert: false });
    if (error) { toast.error(error.message); return null; }
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    return data.publicUrl;
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-semibold">Producten</h1>
        <Button onClick={startNew}><Plus className="size-4 mr-2" /> Nieuw product</Button>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
            <tr>
              <th className="px-4 py-3">Afbeelding</th>
              <th className="px-4 py-3">Naam</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Prijs</th>
              <th className="px-4 py-3">Voorraad</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Zichtbaar</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-4 py-3">
                  {p.image_url ? <img src={p.image_url} alt="" className="size-12 rounded object-cover" /> : <div className="size-12 rounded bg-muted" />}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-foreground/50">{p.brand} · {p.slug}</div>
                </td>
                <td className="px-4 py-3 text-xs">{p.product_type}</td>
                <td className="px-4 py-3">
                  {formatPrice(Number(p.price))}
                  {p.old_price && <div className="text-xs text-foreground/50 line-through">{formatPrice(Number(p.old_price))}</div>}
                </td>
                <td className="px-4 py-3">{p.stock}</td>
                <td className="px-4 py-3 text-xs">{p.status}</td>
                <td className="px-4 py-3">{p.is_visible ? "Ja" : "Nee"}</td>
                <td className="px-4 py-3 text-right">
                  <Button size="sm" variant="ghost" onClick={() => startEdit(p)}><Pencil className="size-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(p)}><Trash2 className="size-4 text-red-500" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?.id ? "Bewerken" : "Nieuw product"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Slug (URL)"><Input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></Field>
              <Field label="Naam"><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
              <Field label="Merk"><Input value={editing.brand} onChange={(e) => setEditing({ ...editing, brand: e.target.value })} /></Field>
              <Field label="Type">
                <Select value={editing.product_type} onValueChange={(v) => setEditing({ ...editing, product_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{PRODUCT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Categorie">
                <Select value={editing.category} onValueChange={(v) => setEditing({ ...editing, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Street (L1e/L3e/offroad)"><Input value={editing.street ?? ""} onChange={(e) => setEditing({ ...editing, street: e.target.value })} /></Field>
              <Field label="Prijs (€)"><Input type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} /></Field>
              <Field label="Oude prijs (sale)"><Input type="number" value={editing.old_price ?? ""} onChange={(e) => setEditing({ ...editing, old_price: e.target.value })} /></Field>
              <Field label="Voorraad"><Input type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: e.target.value })} /></Field>
              <Field label="Status">
                <Select value={editing.status} onValueChange={(v) => setEditing({ ...editing, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Badge tekst"><Input value={editing.badge ?? ""} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} /></Field>
              <Field label="Vermogen"><Input value={editing.power ?? ""} onChange={(e) => setEditing({ ...editing, power: e.target.value })} /></Field>
              <Field label="Topsnelheid"><Input value={editing.top_speed ?? ""} onChange={(e) => setEditing({ ...editing, top_speed: e.target.value })} /></Field>
              <Field label="Bereik"><Input value={editing.range_km ?? ""} onChange={(e) => setEditing({ ...editing, range_km: e.target.value })} /></Field>
              <Field label="Gewicht"><Input value={editing.weight ?? ""} onChange={(e) => setEditing({ ...editing, weight: e.target.value })} /></Field>
              <Field label="Accu"><Input value={editing.battery ?? ""} onChange={(e) => setEditing({ ...editing, battery: e.target.value })} /></Field>
              <Field label="Sorteervolgorde"><Input type="number" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} /></Field>
              <div className="md:col-span-2">
                <Field label="Korte omschrijving"><Textarea rows={2} value={editing.short_description ?? ""} onChange={(e) => setEditing({ ...editing, short_description: e.target.value })} /></Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Lange omschrijving"><Textarea rows={4} value={editing.long_description ?? ""} onChange={(e) => setEditing({ ...editing, long_description: e.target.value })} /></Field>
              </div>
              <div className="md:col-span-2">
                <Label>Hoofdafbeelding</Label>
                <div className="flex gap-3 items-start mt-1">
                  {editing.image_url && <img src={editing.image_url} alt="" className="size-24 rounded object-cover border border-border" />}
                  <div className="flex-1">
                    <Input value={editing.image_url ?? ""} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} placeholder="URL of upload hieronder" />
                    <label className="mt-2 inline-flex items-center gap-2 cursor-pointer text-sm text-brand">
                      <Upload className="size-4" /> Upload afbeelding
                      <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                        const f = e.target.files?.[0]; if (!f) return;
                        const url = await uploadImage(f);
                        if (url) setEditing({ ...editing, image_url: url });
                      }} />
                    </label>
                  </div>
                </div>
              </div>
              <div className="md:col-span-2 flex items-center gap-3">
                <Switch checked={editing.is_visible} onCheckedChange={(v) => setEditing({ ...editing, is_visible: v })} />
                <Label>Zichtbaar op website</Label>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1 block">{label}</Label>
      {children}
    </div>
  );
}
