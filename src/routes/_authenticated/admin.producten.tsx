import { useServerFn } from "@tanstack/react-start";
import { isBikeType, productPath } from "@/lib/product-url";
import { productIssues } from "@/lib/product-check";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, Search, Upload, X, GripVertical } from "lucide-react";
import { formatPrice } from "@/lib/products";
import { SignedImg } from "@/components/SignedImg";
import { uploadImageFile } from "@/lib/upload";

export const Route = createFileRoute("/_authenticated/admin/producten")({
  component: ProductsAdmin,
});

const CATEGORIES = ["instap", "gevorderd", "high-end"];
const PRODUCT_TYPES = ["e-crosser", "accessoire", "onderdeel", "occasion"];
const STATUSES = ["available", "sold-out", "sale", "deal"];

type SpecRow = { label: string; value: string };
type ColorVariant = { id: string; label: string; swatch: string; image: string; images?: string[] };
type Product = any;

const empty: Product = {
  slug: "", name: "", brand: "", category: "instap", product_type: "e-crosser",
  street: "", price: 0, old_price: null, status: "available", badge: "",
  stock: 0, power: "", top_speed: "", range_km: "", weight: "", battery: "",
  short_description: "", long_description: "", image_url: "",
  gallery: [] as string[], specs: [] as SpecRow[], colors: [] as ColorVariant[],
  is_visible: true, sort_order: 0, supports_plate: false, is_occasion: false, is_featured: false,
};

function slugify(s: string) {
  return s.toLowerCase().trim()
    .replace(/[àáâãäå]/g, "a").replace(/[èéêë]/g, "e").replace(/[ìíîï]/g, "i")
    .replace(/[òóôõö]/g, "o").replace(/[ùúûü]/g, "u").replace(/[ñ]/g, "n")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

async function uploadImage(file: File): Promise<string | null> {
  // Max 3840 px, opgeslagen als WebP (transparante PNG's en SVG's blijven ongewijzigd).
  return (await uploadImageFile(file, "product-images"))?.url ?? null;
}

function normalizeColor(c: ColorVariant): ColorVariant {
  const images = [...(Array.isArray(c.images) ? c.images : []), ...(c.image ? [c.image] : [])]
    .filter((url, i, arr): url is string => Boolean(url) && arr.indexOf(url) === i);
  return { ...c, id: c.id || crypto.randomUUID(), image: images[0] ?? "", images };
}

function ProductsAdmin() {
  const [items, setItems] = useState<Product[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [brandFilter, setBrandFilter] = useState<string>("all");
  const [visibleFilter, setVisibleFilter] = useState<string>("all");

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("products").select("*").order("sort_order").order("name");
    setItems(data ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function startNew() {
    setEditing({ ...empty, gallery: [], specs: [], colors: [] });
    setOpen(true);
  }
  function startEdit(p: Product) {
    setEditing({
      ...p,
      gallery: Array.isArray(p.gallery) ? p.gallery : [],
      specs: Array.isArray(p.specs) ? p.specs : [],
      colors: Array.isArray(p.colors) ? p.colors.map(normalizeColor) : [],
    });
    setOpen(true);
  }

  const notifySearch = useServerFn(submitToSearchEngines);
  async function save() {
    if (!editing) return;
    const payload = { ...editing };
    if (!payload.slug && payload.name) payload.slug = slugify(payload.name);
    if (payload.old_price === "" || payload.old_price == null) payload.old_price = null;
    else payload.old_price = Number(payload.old_price);
    payload.price = Number(payload.price) || 0;
    payload.stock = Number(payload.stock) || 0;
    payload.sort_order = Number(payload.sort_order) || 0;
    payload.specs = (payload.specs ?? []).filter((s: SpecRow) => s.label && s.value);
    payload.colors = (payload.colors ?? [])
      .map(normalizeColor)
      .filter((c: ColorVariant) => c.label && c.images && c.images.length > 0);
    payload.gallery = (payload.gallery ?? []).filter(Boolean);
    if (!payload.slug || !payload.name || !payload.brand) {
      toast.error("Naam en merk zijn verplicht"); return;
    }
    const { id, created_at, updated_at, ...rest } = payload;
    const res = id
      ? await supabase.from("products").update(rest).eq("id", id)
      : await supabase.from("products").insert(rest);
    if (res.error) toast.error(res.error.message);
    else {
      toast.success("Opgeslagen"); setOpen(false); load();
      // Tell Bing/Copilot/ChatGPT search about the changed page (best effort).
      if (rest.is_visible !== false) {
        const bike = isBikeType(rest.product_type);
        notifySearch({ data: { paths: [productPath(rest.slug, rest.product_type), bike ? (rest.product_type === "occasion" ? "/occasions" : "/e-crossers") : "/onderdelen"] } }).catch(() => undefined);
      }
    }
  }

  async function remove(p: Product) {
    if (!confirm(`Verwijder ${p.name}?`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) toast.error(error.message);
    else { toast.success("Verwijderd"); load(); }
  }

  const brands = Array.from(new Set(items.map((p) => p.brand).filter(Boolean))).sort();
  const filteredItems = items.filter((p) => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q ||
      String(p.name).toLowerCase().includes(q) ||
      String(p.brand).toLowerCase().includes(q) ||
      String(p.slug).toLowerCase().includes(q) ||
      String(p.sku ?? "").toLowerCase().includes(q) ||
      String(p.article_number ?? "").toLowerCase().includes(q);
    const matchesType = typeFilter === "all" || p.product_type === typeFilter;
    const matchesBrand = brandFilter === "all" || p.brand === brandFilter;
    const matchesVisible = visibleFilter === "all" || (visibleFilter === "visible" ? p.is_visible : !p.is_visible);
    return matchesQuery && matchesType && matchesBrand && matchesVisible;
  });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">Producten</h1>
          <p className="text-sm text-foreground/60 mt-1">Beheer alle producten die op de website verschijnen.</p>
        </div>
        <Button onClick={startNew}><Plus className="size-4 mr-2" /> Nieuw product</Button>
      </div>

      <div className="mb-4 flex flex-col gap-3 rounded-lg border border-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground/40" />
          <Input
            placeholder="Zoek op naam, merk, slug, SKU of artikelnummer…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle types</SelectItem>
              {PRODUCT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={brandFilter} onValueChange={setBrandFilter}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Merk" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle merken</SelectItem>
              {brands.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={visibleFilter} onValueChange={setVisibleFilter}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Zichtbaarheid" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle statussen</SelectItem>
              <SelectItem value="visible">Zichtbaar</SelectItem>
              <SelectItem value="hidden">Verborgen</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-foreground/50">Laden…</div>
        ) : items.length === 0 ? (
          <div className="p-16 text-center">
            <p className="text-foreground/60 mb-4">Nog geen producten. Voeg je eerste product toe.</p>
            <Button onClick={startNew}><Plus className="size-4 mr-2" /> Nieuw product</Button>
          </div>
        ) : (
          <>
            <div className="px-4 py-2 text-xs text-foreground/60 border-b border-border">
              {filteredItems.length} van {items.length} producten
            </div>
            {filteredItems.length === 0 ? (
              <div className="p-12 text-center text-foreground/50">
                Geen producten gevonden voor deze filters.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
                  <tr>
                    <th className="px-4 py-3">Foto</th>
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
                  {filteredItems.map((p) => (
                    <tr key={p.id} className="border-t border-border">
                      <td className="px-4 py-3">
                        {p.image_url ? <SignedImg src={p.image_url} alt="" className="size-12 rounded object-cover" /> : <div className="size-12 rounded bg-muted" />}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-foreground/50">{p.brand} · {p.slug}</div>
                        {p.is_visible && productIssues(p).length > 0 && (
                          <ul className="mt-1 text-xs text-amber-600 space-y-0.5" aria-label="Controleer deze gegevens">
                            {productIssues(p).map((m) => <li key={m}>⚠ {m}</li>)}
                          </ul>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">{p.product_type}</td>
                      <td className="px-4 py-3">
                        {formatPrice(Number(p.price))}
                        {p.old_price && <div className="text-xs text-foreground/50 line-through">{formatPrice(Number(p.old_price))}</div>}
                      </td>
                      <td className="px-4 py-3">{p.stock}</td>
                      <td className="px-4 py-3 text-xs">{p.status}</td>
                      <td className="px-4 py-3">{p.is_visible ? "Ja" : "Nee"}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Button size="sm" variant="ghost" onClick={() => startEdit(p)}><Pencil className="size-4" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(p)}><Trash2 className="size-4 text-red-500" /></Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Product bewerken" : "Nieuw product"}</DialogTitle>
          </DialogHeader>
          {editing && <ProductForm editing={editing} setEditing={setEditing} />}
          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-border sticky bottom-0 bg-background">
            <Button variant="outline" onClick={() => setOpen(false)}>Annuleren</Button>
            <Button onClick={save}>Opslaan</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProductForm({ editing, setEditing }: { editing: Product; setEditing: (p: Product) => void }) {
  const update = (patch: Partial<Product>) => setEditing({ ...editing, ...patch });

  return (
    <div className="space-y-8">
      {/* BASIS */}
      <Section title="Basisgegevens">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Naam *">
            <Input value={editing.name} onChange={(e) => {
              const name = e.target.value;
              update({ name, slug: editing.slug || slugify(name) });
            }} placeholder="79Bike Falcon Pro" />
          </Field>
          <Field label="Merk *"><Input value={editing.brand} onChange={(e) => update({ brand: e.target.value })} placeholder="79Bike" /></Field>
          <Field label="Slug (URL)">
            <Input value={editing.slug} onChange={(e) => update({ slug: slugify(e.target.value) })} placeholder="79bike-falcon-pro" />
          </Field>
          <Field label="Type">
            <Select value={editing.product_type} onValueChange={(v) => update({ product_type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{PRODUCT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Categorie">
            <Select value={editing.category} onValueChange={(v) => update({ category: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Straat (L1e / L3e / offroad)">
            <Input value={editing.street ?? ""} onChange={(e) => update({ street: e.target.value })} placeholder="L1e" />
          </Field>
          <Field label="Sorteervolgorde"><Input type="number" value={editing.sort_order} onChange={(e) => update({ sort_order: e.target.value })} /></Field>
          <div className="flex items-end gap-3">
            <div className="flex items-center gap-3 h-10">
              <Switch checked={editing.is_visible} onCheckedChange={(v) => update({ is_visible: v })} />
              <Label>Zichtbaar op website</Label>
            </div>
          </div>
          <div className="flex items-end gap-3">
            <div className="flex items-center gap-3 h-10">
              <Switch checked={!!editing.supports_plate} onCheckedChange={(v) => update({ supports_plate: v })} />
              <Label>Kan met kenteken geleverd worden</Label>
            </div>
          </div>
          <div className="flex items-end gap-3">
            <div className="flex items-center gap-3 h-10">
              <Switch checked={!!editing.is_occasion} onCheckedChange={(v) => update({ is_occasion: v })} />
              <Label>Tonen als occasion</Label>
            </div>
          </div>
          <div className="flex items-end gap-3">
            <div className="flex items-center gap-3 h-10">
              <Switch checked={!!editing.is_featured} onCheckedChange={(v) => update({ is_featured: v })} />
              <Label>Populair in de showroom (homepage)</Label>
            </div>
          </div>
        </div>
      </Section>

      {/* PRIJS + STATUS */}
      <Section title="Prijs & status">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Prijs (€) *"><Input type="number" value={editing.price} onChange={(e) => update({ price: e.target.value })} /></Field>
          <Field label="Oude prijs (voor sale streep)"><Input type="number" value={editing.old_price ?? ""} onChange={(e) => update({ old_price: e.target.value })} placeholder="leeg = geen sale" /></Field>
          <Field label="Voorraad"><Input type="number" value={editing.stock} onChange={(e) => update({ stock: e.target.value })} /></Field>
          <Field label="Status">
            <Select value={editing.status} onValueChange={(v) => update({ status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <div className="md:col-span-2">
            <Field label="Badge (bijv. '€500 korting' of 'Nieuw')"><Input value={editing.badge ?? ""} onChange={(e) => update({ badge: e.target.value })} /></Field>
          </div>
        </div>
      </Section>

      {/* OMSCHRIJVING */}
      <Section title="Omschrijving">
        <Field label="Korte omschrijving (kaart + bovenaan productpagina)">
          <Textarea rows={2} value={editing.short_description ?? ""} onChange={(e) => update({ short_description: e.target.value })} />
        </Field>
        <Field label="Lange omschrijving (optioneel, volledige tekst)">
          <Textarea rows={5} value={editing.long_description ?? ""} onChange={(e) => update({ long_description: e.target.value })} />
        </Field>
      </Section>

      {/* AFBEELDINGEN */}
      <Section title="Afbeeldingen">
        <Field label="Hoofdafbeelding">
          <ImagePicker value={editing.image_url ?? ""} onChange={(url) => update({ image_url: url })} />
        </Field>
        <Field label="Galerij (extra foto's)">
          <GalleryEditor value={editing.gallery ?? []} onChange={(g) => update({ gallery: g })} />
        </Field>
      </Section>

      {/* SNELLE SPECS */}
      <Section title="Snelle specs (hoofdspecs)">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Vermogen"><Input value={editing.power ?? ""} onChange={(e) => update({ power: e.target.value })} placeholder="10.000 W" /></Field>
          <Field label="Topsnelheid"><Input value={editing.top_speed ?? ""} onChange={(e) => update({ top_speed: e.target.value })} placeholder="45 / 95 km/u" /></Field>
          <Field label="Bereik"><Input value={editing.range_km ?? ""} onChange={(e) => update({ range_km: e.target.value })} placeholder="tot 120 km" /></Field>
          <Field label="Gewicht"><Input value={editing.weight ?? ""} onChange={(e) => update({ weight: e.target.value })} placeholder="59 kg" /></Field>
          <Field label="Accu"><Input value={editing.battery ?? ""} onChange={(e) => update({ battery: e.target.value })} placeholder="72V 35Ah (LG)" /></Field>
        </div>
      </Section>

      {/* EXTRA SPECS */}
      <Section title="Extra specificaties" hint="Voeg eigen specs toe zoals 'Remmen', 'Vering', 'Banden'.">
        <SpecsEditor value={editing.specs ?? []} onChange={(s) => update({ specs: s })} />
      </Section>

      {/* KLEUREN */}
      <Section title="Kleurvarianten" hint="Voor producten met meerdere kleuren. Klant kan op de productpagina wisselen.">
        <ColorsEditor value={editing.colors ?? []} onChange={(c) => update({ colors: c })} />
      </Section>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border p-5 bg-card/40">
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        {hint && <p className="text-xs text-foreground/55 mt-0.5">{hint}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs uppercase tracking-wide text-foreground/60">{label}</Label>
      {children}
    </div>
  );
}

function ImagePicker({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [uploading, setUploading] = useState(false);
  return (
    <div className="flex gap-3 items-start">
      <div className="size-24 rounded-lg border border-border bg-muted/30 overflow-hidden shrink-0">
        {value ? <SignedImg src={value} alt="" className="size-full object-cover" /> : <div className="size-full grid place-items-center text-xs text-foreground/40">geen</div>}
      </div>
      <div className="flex-1 space-y-2">
        <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://… of upload hieronder" />
        <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-brand hover:underline">
          <Upload className="size-4" /> {uploading ? "Uploaden…" : "Upload afbeelding"}
          <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={async (e) => {
            const f = e.target.files?.[0]; if (!f) return;
            setUploading(true);
            const url = await uploadImage(f);
            setUploading(false);
            if (url) onChange(url);
            e.target.value = "";
          }} />
        </label>
      </div>
    </div>
  );
}

function GalleryEditor({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [uploading, setUploading] = useState(false);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
        {value.map((url, i) => (
          <div key={i} className="relative group aspect-square rounded-lg border border-border overflow-hidden bg-muted/30">
            <SignedImg src={url} alt="" className="size-full object-cover" />
            <button type="button" onClick={() => onChange(value.filter((_, x) => x !== i))}
              className="absolute top-1 right-1 size-6 rounded-full bg-background/90 border border-border grid place-items-center opacity-0 group-hover:opacity-100 transition">
              <X className="size-3" />
            </button>
          </div>
        ))}
        <label className="aspect-square rounded-lg border border-dashed border-border grid place-items-center cursor-pointer hover:border-brand text-foreground/50 hover:text-brand transition">
          <div className="text-center text-xs">
            <Upload className="size-5 mx-auto mb-1" />
            {uploading ? "…" : "Toevoegen"}
          </div>
          <input type="file" accept="image/*" multiple className="hidden" disabled={uploading} onChange={async (e) => {
            const files = Array.from(e.target.files ?? []);
            if (!files.length) return;
            setUploading(true);
            const urls: string[] = [];
            for (const f of files) {
              const url = await uploadImage(f);
              if (url) urls.push(url);
            }
            setUploading(false);
            if (urls.length > 0) onChange([...value, ...urls]);
            e.target.value = "";
          }} />
        </label>
      </div>
    </div>
  );
}

function SpecsEditor({ value, onChange }: { value: SpecRow[]; onChange: (v: SpecRow[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((row, i) => (
        <div key={i} className="flex gap-2 items-center">
          <GripVertical className="size-4 text-foreground/30" />
          <Input className="flex-1" placeholder="Label (bijv. Remmen)" value={row.label}
            onChange={(e) => onChange(value.map((r, x) => x === i ? { ...r, label: e.target.value } : r))} />
          <Input className="flex-1" placeholder="Waarde (bijv. Hydraulisch)" value={row.value}
            onChange={(e) => onChange(value.map((r, x) => x === i ? { ...r, value: e.target.value } : r))} />
          <Button type="button" size="icon" variant="ghost" onClick={() => onChange(value.filter((_, x) => x !== i))}>
            <Trash2 className="size-4 text-red-500" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, { label: "", value: "" }])}>
        <Plus className="size-4 mr-2" /> Spec toevoegen
      </Button>
    </div>
  );
}

function ColorsEditor({ value, onChange }: { value: ColorVariant[]; onChange: (v: ColorVariant[]) => void }) {
  return (
    <div className="space-y-4">
      {value.map((c, i) => {
        const imgs = c.images && c.images.length > 0 ? c.images : (c.image ? [c.image] : []);
        const setImgs = (next: string[]) => onChange(value.map((r, x) => x === i ? { ...r, images: next, image: next[0] ?? "" } : r));
        return (
          <div key={i} className="rounded-lg border border-border p-4 bg-card/40 space-y-3">
            <div className="flex flex-wrap gap-3 items-center">
              <input type="color" value={c.swatch || "#000000"} className="size-10 rounded cursor-pointer border border-border"
                onChange={(e) => onChange(value.map((r, x) => x === i ? { ...r, swatch: e.target.value } : r))} />
              <Input className="flex-1 min-w-[160px]" placeholder="Naam (Rood / Zwart)" value={c.label}
                onChange={(e) => onChange(value.map((r, x) => x === i ? { ...r, label: e.target.value, id: r.id || slugify(e.target.value) } : r))} />
              <Input className="w-40" placeholder="Hex #E63946" value={c.swatch}
                onChange={(e) => onChange(value.map((r, x) => x === i ? { ...r, swatch: e.target.value } : r))} />
              <Button type="button" size="icon" variant="ghost" onClick={() => onChange(value.filter((_, x) => x !== i))}>
                <Trash2 className="size-4 text-red-500" />
              </Button>
            </div>
            <div>
              <Label className="mb-2 block text-xs uppercase tracking-wide text-foreground/60">Afbeeldingen voor deze kleur (eerste = hoofdfoto)</Label>
              <GalleryEditor value={imgs} onChange={setImgs} />
            </div>
          </div>
        );
      })}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, { id: crypto.randomUUID(), label: "", swatch: "#000000", image: "", images: [] }])}>
        <Plus className="size-4 mr-2" /> Kleur toevoegen
      </Button>
    </div>
  );
}

