import { useServerFn } from "@tanstack/react-start";
import { submitToSearchEngines } from "@/lib/indexnow.functions";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, Upload, Copy, GripVertical, Search, X } from "lucide-react";
import { formatPrice } from "@/lib/products";
import { SignedImg } from "@/components/SignedImg";
import { uploadImageFile } from "@/lib/upload";
import { slugify, type PartCategory, type PartProduct } from "@/lib/parts";
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export const Route = createFileRoute("/_authenticated/admin/onderdelen")({
  component: PartsCms,
});

// ----- upload helper -----
async function uploadImage(file: File): Promise<string | null> {
  // Max 3840 px, opgeslagen als WebP (transparante PNG's en SVG's blijven ongewijzigd).
  return (await uploadImageFile(file, "product-images"))?.url ?? null;
}

const emptyCategory: Partial<PartCategory> = {
  slug: "", title: "", short_description: "",
  banner_url: "", image_url: "", icon: "", bg_color: "", label: "",
  is_active: true, sort_order: 0,
  seo_title: "", meta_description: "", og_image: "",
};

const emptyProduct: Partial<PartProduct> = {
  slug: "", name: "", brand: "", sku: "", article_number: "", subcategory: "",
  price: 0, old_price: null, vat_percent: 21, stock: 0, stock_status: "in_stock",
  delivery_time: "", status: "available", badge: "",
  is_new: false, is_bestseller: false, is_sale: false, is_featured: false, is_visible: true,
  short_description: "", long_description: "",
  image_url: "", gallery: [], color: "", weight: "", dimensions: "", warranty: "",
  compatible_models: [], specs: [], sort_order: 0,
  seo_title: "", meta_description: "",
};

const STOCK_STATUSES = [
  { value: "in_stock", label: "Op voorraad" },
  { value: "out_of_stock", label: "Niet op voorraad" },
  { value: "on_backorder", label: "Op bestelling" },
];

function PartsCms() {
  const [categories, setCategories] = useState<(PartCategory & { productCount?: number })[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [products, setProducts] = useState<PartProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [catEditor, setCatEditor] = useState<Partial<PartCategory> | null>(null);
  const [prodEditor, setProdEditor] = useState<Partial<PartProduct> | null>(null);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedProductIds, setSelectedProductIds] = useState<Set<string>>(new Set());
  const PAGE_SIZE = 25;

  async function loadCategories() {
    const { data } = await supabase.from("part_categories").select("*").order("sort_order");
    const { data: counts } = await supabase
      .from("products").select("part_category_id").eq("product_type", "onderdeel");
    const countMap = new Map<string, number>();
    (counts ?? []).forEach((r: any) => {
      if (r.part_category_id) countMap.set(r.part_category_id, (countMap.get(r.part_category_id) ?? 0) + 1);
    });
    const rows = (data ?? []).map((c: any) => ({ ...c, productCount: countMap.get(c.id) ?? 0 }));
    setCategories(rows);
    if (!selectedId && rows.length > 0) setSelectedId(rows[0].id);
  }

  async function loadProducts(categoryId: string) {
    const { data } = await supabase
      .from("products").select("*")
      .eq("part_category_id", categoryId)
      .order("sort_order").order("name");
    setProducts((data ?? []) as any);
    setSelectedProductIds(new Set());
    setPage(1);
  }

  useEffect(() => { (async () => { setLoading(true); await loadCategories(); setLoading(false); })(); }, []);
  useEffect(() => { if (selectedId) loadProducts(selectedId); }, [selectedId]);

  const selectedCat = categories.find((c) => c.id === selectedId) ?? null;

  // ---- Category CRUD ----
  async function saveCategory() {
    if (!catEditor) return;
    const payload: any = { ...catEditor };
    if (!payload.title) { toast.error("Titel is verplicht"); return; }
    if (!payload.slug) payload.slug = slugify(payload.title);
    payload.sort_order = Number(payload.sort_order) || 0;
    const { id, created_at, updated_at, productCount, ...rest } = payload;
    const res = id
      ? await supabase.from("part_categories").update(rest).eq("id", id)
      : await supabase.from("part_categories").insert(rest).select().single();
    if (res.error) { toast.error(res.error.message); return; }
    toast.success("Categorie opgeslagen");
    setCatEditor(null);
    await loadCategories();
    if (!id && (res as any).data?.id) setSelectedId((res as any).data.id);
  }

  async function deleteCategory(cat: PartCategory) {
    if (!confirm(`Verwijder categorie "${cat.title}"? Producten blijven bestaan maar verliezen hun categorie.`)) return;
    const { error } = await supabase.from("part_categories").delete().eq("id", cat.id);
    if (error) return toast.error(error.message);
    toast.success("Verwijderd");
    if (selectedId === cat.id) setSelectedId(null);
    loadCategories();
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function handleCategoryDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = categories.findIndex((c) => c.id === active.id);
    const newIndex = categories.findIndex((c) => c.id === over.id);
    const next = arrayMove(categories, oldIndex, newIndex);
    setCategories(next);
    const updates = next.map((c, i) => ({ id: c.id, sort_order: (i + 1) * 10 }));
    await Promise.all(updates.map((u) =>
      supabase.from("part_categories").update({ sort_order: u.sort_order }).eq("id", u.id),
    ));
  }

  // ---- Product CRUD ----
  const notifySearch = useServerFn(submitToSearchEngines);
  async function saveProduct() {
    if (!prodEditor || !selectedCat) return;
    const payload: any = { ...prodEditor, part_category_id: selectedCat.id, product_type: "onderdeel" };
    if (!payload.name) { toast.error("Naam is verplicht"); return; }
    if (!payload.brand) payload.brand = "Onderdelen";
    if (!payload.slug) payload.slug = slugify(payload.name) + "-" + Math.random().toString(36).slice(2, 6);
    payload.slug = slugify(payload.slug);
    payload.category = payload.category || "instap";
    payload.price = Number(payload.price) || 0;
    payload.old_price = payload.old_price === "" || payload.old_price == null ? null : Number(payload.old_price);
    payload.stock = Number(payload.stock) || 0;
    payload.vat_percent = Number(payload.vat_percent) || 21;
    payload.sort_order = Number(payload.sort_order) || 0;
    payload.gallery = (payload.gallery ?? []).filter(Boolean);
    payload.specs = (payload.specs ?? []).filter((s: any) => s.label && s.value);
    payload.compatible_models = Array.isArray(payload.compatible_models)
      ? payload.compatible_models.filter(Boolean)
      : String(payload.compatible_models ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const { id, created_at, updated_at, ...rest } = payload;
    const res = id
      ? await supabase.from("products").update(rest).eq("id", id)
      : await supabase.from("products").insert(rest);
    if (res.error) { toast.error(res.error.message); return; }
    toast.success("Product opgeslagen");
    if (rest.is_visible !== false) notifySearch({ data: { paths: [`/onderdeel/${rest.slug}`, `/onderdelen/${selectedCat.slug}`] } }).catch(() => undefined);
    setProdEditor(null);
    loadProducts(selectedCat.id);
    loadCategories();
  }

  async function deleteProduct(p: PartProduct) {
    if (!confirm(`Verwijder "${p.name}"?`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) return toast.error(error.message);
    toast.success("Verwijderd");
    loadProducts(selectedCat!.id); loadCategories();
  }

  async function duplicateProduct(p: PartProduct) {
    const { id, created_at, updated_at, ...rest } = p as any;
    rest.name = `${p.name} (kopie)`;
    rest.slug = `${p.slug}-${Math.random().toString(36).slice(2, 6)}`;
    const { error } = await supabase.from("products").insert(rest);
    if (error) return toast.error(error.message);
    toast.success("Gedupliceerd");
    loadProducts(selectedCat!.id); loadCategories();
  }

  async function bulkAction(action: "activate" | "deactivate" | "delete") {
    const ids = [...selectedProductIds];
    if (ids.length === 0) return;
    if (action === "delete" && !confirm(`Verwijder ${ids.length} producten?`)) return;
    const res = action === "delete"
      ? await supabase.from("products").delete().in("id", ids)
      : await supabase.from("products").update({ is_visible: action === "activate" }).in("id", ids);
    if (res.error) return toast.error(res.error.message);
    toast.success("Uitgevoerd");
    loadProducts(selectedCat!.id); loadCategories();
  }

  async function handleProductDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = products.findIndex((p) => p.id === active.id);
    const newIndex = products.findIndex((p) => p.id === over.id);
    const next = arrayMove(products, oldIndex, newIndex);
    setProducts(next);
    await Promise.all(next.map((p, i) =>
      supabase.from("products").update({ sort_order: (i + 1) * 10 }).eq("id", p.id),
    ));
  }

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (statusFilter === "visible" && !p.is_visible) return false;
      if (statusFilter === "hidden" && p.is_visible) return false;
      if (statusFilter === "out_of_stock" && p.stock_status === "in_stock") return false;
      if (!query) return true;
      const q = query.toLowerCase();
      return p.name.toLowerCase().includes(q)
        || (p.sku ?? "").toLowerCase().includes(q)
        || (p.brand ?? "").toLowerCase().includes(q);
    });
  }, [products, query, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const pagedProducts = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold">Onderdelen CMS</h1>
        <p className="text-sm text-foreground/60 mt-1">Beheer categorieën en producten van de onderdelenpagina.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        {/* ---- Categories ---- */}
        <aside className="rounded-xl border border-border bg-card/40 p-4 h-fit lg:sticky lg:top-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Categorieën</h2>
            <Button size="sm" onClick={() => setCatEditor({ ...emptyCategory, sort_order: (categories.length + 1) * 10 })}>
              <Plus className="size-4 mr-1" /> Nieuw
            </Button>
          </div>
          {loading ? (
            <div className="text-sm text-foreground/50 py-6 text-center">Laden…</div>
          ) : categories.length === 0 ? (
            <div className="text-sm text-foreground/50 py-6 text-center">Nog geen categorieën.</div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleCategoryDragEnd}>
              <SortableContext items={categories.map((c) => c.id)} strategy={verticalListSortingStrategy}>
                <ul className="space-y-1">
                  {categories.map((c) => (
                    <SortableCategoryRow
                      key={c.id} cat={c}
                      selected={selectedId === c.id}
                      onSelect={() => setSelectedId(c.id)}
                      onEdit={() => setCatEditor(c)}
                      onDelete={() => deleteCategory(c)}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
        </aside>

        {/* ---- Products in selected category ---- */}
        <section>
          {!selectedCat ? (
            <div className="rounded-xl border border-border bg-card/40 p-12 text-center text-foreground/60">
              Kies of maak een categorie om producten te beheren.
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-border bg-card/40 p-5 mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-display text-xl font-semibold">{selectedCat.title}</div>
                  <div className="text-xs text-foreground/60 mt-0.5">
                    /{selectedCat.slug} · {selectedCat.productCount ?? 0} producten · {selectedCat.is_active ? "actief" : "inactief"}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setCatEditor(selectedCat)}>
                    <Pencil className="size-4 mr-2" /> Categorie bewerken
                  </Button>
                  <Button onClick={() => setProdEditor({ ...emptyProduct, sort_order: (products.length + 1) * 10 })}>
                    <Plus className="size-4 mr-2" /> Nieuw product
                  </Button>
                </div>
              </div>

              {/* filters */}
              <div className="rounded-xl border border-border bg-card/40 p-4 mb-4 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-foreground/40" />
                  <Input className="pl-9" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Zoek op naam, SKU, merk…" />
                </div>
                <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                  <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle statussen</SelectItem>
                    <SelectItem value="visible">Zichtbaar</SelectItem>
                    <SelectItem value="hidden">Verborgen</SelectItem>
                    <SelectItem value="out_of_stock">Niet op voorraad</SelectItem>
                  </SelectContent>
                </Select>
                {selectedProductIds.size > 0 && (
                  <div className="flex items-center gap-2 ml-auto text-sm">
                    <span className="text-foreground/60">{selectedProductIds.size} geselecteerd:</span>
                    <Button size="sm" variant="outline" onClick={() => bulkAction("activate")}>Activeren</Button>
                    <Button size="sm" variant="outline" onClick={() => bulkAction("deactivate")}>Deactiveren</Button>
                    <Button size="sm" variant="outline" onClick={() => bulkAction("delete")}>
                      <Trash2 className="size-4 mr-1 text-red-500" /> Verwijderen
                    </Button>
                  </div>
                )}
              </div>

              {/* products table */}
              <div className="rounded-xl border border-border bg-card overflow-hidden">
                {filteredProducts.length === 0 ? (
                  <div className="p-12 text-center text-foreground/60">
                    Nog geen producten. <Button variant="link" onClick={() => setProdEditor({ ...emptyProduct })}>Voeg je eerste toe →</Button>
                  </div>
                ) : (
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleProductDragEnd}>
                    <SortableContext items={pagedProducts.map((p) => p.id)} strategy={verticalListSortingStrategy}>
                      <table className="w-full text-sm">
                        <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
                          <tr>
                            <th className="w-8 px-2 py-3"></th>
                            <th className="w-8 px-2 py-3">
                              <input
                                type="checkbox"
                                checked={pagedProducts.every((p) => selectedProductIds.has(p.id)) && pagedProducts.length > 0}
                                onChange={(e) => {
                                  const s = new Set(selectedProductIds);
                                  if (e.target.checked) pagedProducts.forEach((p) => s.add(p.id));
                                  else pagedProducts.forEach((p) => s.delete(p.id));
                                  setSelectedProductIds(s);
                                }}
                              />
                            </th>
                            <th className="px-3 py-3">Foto</th>
                            <th className="px-3 py-3">Naam</th>
                            <th className="px-3 py-3">SKU</th>
                            <th className="px-3 py-3">Merk</th>
                            <th className="px-3 py-3">Prijs</th>
                            <th className="px-3 py-3">Voorraad</th>
                            <th className="px-3 py-3">Status</th>
                            <th className="px-3 py-3">Gewijzigd</th>
                            <th className="px-3 py-3"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagedProducts.map((p) => (
                            <SortableProductRow
                              key={p.id} p={p}
                              selected={selectedProductIds.has(p.id)}
                              onToggle={() => {
                                const s = new Set(selectedProductIds);
                                s.has(p.id) ? s.delete(p.id) : s.add(p.id);
                                setSelectedProductIds(s);
                              }}
                              onEdit={() => setProdEditor(p)}
                              onDuplicate={() => duplicateProduct(p)}
                              onDelete={() => deleteProduct(p)}
                            />
                          ))}
                        </tbody>
                      </table>
                    </SortableContext>
                  </DndContext>
                )}

                {pageCount > 1 && (
                  <div className="flex items-center justify-between px-4 py-3 border-t border-border text-sm">
                    <div className="text-foreground/60">Pagina {page} van {pageCount} · {filteredProducts.length} producten</div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Vorige</Button>
                      <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.min(pageCount, p + 1))} disabled={page === pageCount}>Volgende</Button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {/* ---- Category editor ---- */}
      <Dialog open={!!catEditor} onOpenChange={(o) => !o && setCatEditor(null)}>
        <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{catEditor?.id ? "Categorie bewerken" : "Nieuwe categorie"}</DialogTitle></DialogHeader>
          {catEditor && <CategoryForm editing={catEditor} onChange={setCatEditor} />}
          <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-border">
            <Button variant="outline" onClick={() => setCatEditor(null)}>Annuleren</Button>
            <Button onClick={saveCategory}>Opslaan</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ---- Product editor ---- */}
      <Dialog open={!!prodEditor} onOpenChange={(o) => !o && setProdEditor(null)}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {prodEditor?.id ? "Product bewerken" : `Nieuw product in "${selectedCat?.title}"`}
            </DialogTitle>
          </DialogHeader>
          {prodEditor && <ProductForm editing={prodEditor} onChange={setProdEditor} />}
          <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-border sticky bottom-0 bg-background">
            <Button variant="outline" onClick={() => setProdEditor(null)}>Annuleren</Button>
            <Button onClick={saveProduct}>Opslaan</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ================= sortable rows =================
function SortableCategoryRow({ cat, selected, onSelect, onEdit, onDelete }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: cat.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  return (
    <li ref={setNodeRef} style={style}
      className={`flex items-center gap-2 rounded-md px-2 py-2 text-sm cursor-pointer transition-colors ${
        selected ? "bg-brand/15 text-foreground" : "hover:bg-accent/40"
      }`}
      onClick={onSelect}
    >
      <button {...attributes} {...listeners} className="cursor-grab text-foreground/40 hover:text-foreground" onClick={(e) => e.stopPropagation()}>
        <GripVertical className="size-4" />
      </button>
      <span className="flex-1 truncate">
        {cat.title} <span className="text-xs text-foreground/50">({cat.productCount ?? 0})</span>
      </span>
      {!cat.is_active && <span className="text-[10px] uppercase text-foreground/50">verborgen</span>}
      <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="text-foreground/50 hover:text-foreground p-1">
        <Pencil className="size-3.5" />
      </button>
      <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="text-foreground/50 hover:text-red-500 p-1">
        <Trash2 className="size-3.5" />
      </button>
    </li>
  );
}

function SortableProductRow({ p, selected, onToggle, onEdit, onDuplicate, onDelete }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: p.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  return (
    <tr ref={setNodeRef} style={style} className="border-t border-border">
      <td className="px-2 py-2 align-middle">
        <button {...attributes} {...listeners} className="cursor-grab text-foreground/40 hover:text-foreground">
          <GripVertical className="size-4" />
        </button>
      </td>
      <td className="px-2 py-2">
        <input type="checkbox" checked={selected} onChange={onToggle} />
      </td>
      <td className="px-3 py-2">
        {p.image_url ? <SignedImg src={p.image_url} alt="" className="size-10 rounded object-cover" /> : <div className="size-10 rounded bg-muted" />}
      </td>
      <td className="px-3 py-2">
        <div className="font-medium">{p.name}</div>
        <div className="text-xs text-foreground/50">{p.slug}</div>
      </td>
      <td className="px-3 py-2 text-xs">{p.sku || "—"}</td>
      <td className="px-3 py-2 text-xs">{p.brand || "—"}</td>
      <td className="px-3 py-2">
        {p.price > 0 ? formatPrice(Number(p.price)) : "—"}
        {p.old_price && <div className="text-xs text-foreground/50 line-through">{formatPrice(Number(p.old_price))}</div>}
      </td>
      <td className="px-3 py-2 text-xs">{p.stock}</td>
      <td className="px-3 py-2 text-xs">
        {p.is_visible ? <span className="text-emerald-500">Zichtbaar</span> : <span className="text-foreground/40">Verborgen</span>}
      </td>
      <td className="px-3 py-2 text-xs text-foreground/50">
        {p.updated_at ? new Date(p.updated_at).toLocaleDateString("nl-NL") : "—"}
      </td>
      <td className="px-3 py-2 text-right whitespace-nowrap">
        <Button size="sm" variant="ghost" onClick={onEdit}><Pencil className="size-4" /></Button>
        <Button size="sm" variant="ghost" onClick={onDuplicate}><Copy className="size-4" /></Button>
        <Button size="sm" variant="ghost" onClick={onDelete}><Trash2 className="size-4 text-red-500" /></Button>
      </td>
    </tr>
  );
}

// ================= forms =================
function CategoryForm({ editing, onChange }: { editing: Partial<PartCategory>; onChange: (v: Partial<PartCategory>) => void }) {
  const set = (patch: Partial<PartCategory>) => onChange({ ...editing, ...patch });
  return (
    <Tabs defaultValue="general" className="mt-2">
      <TabsList className="grid grid-cols-2">
        <TabsTrigger value="general">Algemeen</TabsTrigger>
        <TabsTrigger value="seo">SEO</TabsTrigger>
      </TabsList>
      <TabsContent value="general" className="space-y-4 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Titel *">
            <Input value={editing.title ?? ""} onChange={(e) => set({ title: e.target.value, slug: editing.slug || slugify(e.target.value) })} />
          </Field>
          <Field label="Slug (URL)">
            <Input value={editing.slug ?? ""} onChange={(e) => set({ slug: slugify(e.target.value) })} />
          </Field>
        </div>
        <Field label="Korte omschrijving">
          <Textarea rows={2} value={editing.short_description ?? ""} onChange={(e) => set({ short_description: e.target.value })} />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Hoofdafbeelding">
            <ImagePicker value={editing.image_url ?? ""} onChange={(url) => set({ image_url: url })} />
          </Field>
          <Field label="Bannerafbeelding (optioneel)">
            <ImagePicker value={editing.banner_url ?? ""} onChange={(url) => set({ banner_url: url })} />
          </Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Icoon (emoji, optioneel)">
            <Input value={editing.icon ?? ""} onChange={(e) => set({ icon: e.target.value })} placeholder="🛞" />
          </Field>
          <Field label="Achtergrondkleur (optioneel)">
            <Input type="color" value={editing.bg_color || "#000000"} onChange={(e) => set({ bg_color: e.target.value })} />
          </Field>
          <Field label="Label (Nieuw, Populair…)">
            <Input value={editing.label ?? ""} onChange={(e) => set({ label: e.target.value })} placeholder="Populair" />
          </Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Sorteervolgorde">
            <Input type="number" value={editing.sort_order ?? 0} onChange={(e) => set({ sort_order: Number(e.target.value) })} />
          </Field>
          <div className="flex items-end">
            <div className="flex items-center gap-3 h-10">
              <Switch checked={!!editing.is_active} onCheckedChange={(v) => set({ is_active: v })} />
              <Label>Actief op website</Label>
            </div>
          </div>
        </div>
      </TabsContent>
      <TabsContent value="seo" className="space-y-4 pt-4">
        <Field label="SEO-titel"><Input value={editing.seo_title ?? ""} onChange={(e) => set({ seo_title: e.target.value })} /></Field>
        <Field label="Meta description">
          <Textarea rows={3} value={editing.meta_description ?? ""} onChange={(e) => set({ meta_description: e.target.value })} />
        </Field>
        <Field label="Open Graph afbeelding">
          <ImagePicker value={editing.og_image ?? ""} onChange={(url) => set({ og_image: url })} />
        </Field>
      </TabsContent>
    </Tabs>
  );
}

function ProductForm({ editing, onChange }: { editing: Partial<PartProduct>; onChange: (v: Partial<PartProduct>) => void }) {
  const set = (patch: Partial<PartProduct>) => onChange({ ...editing, ...patch });
  return (
    <Tabs defaultValue="basis" className="mt-2">
      <TabsList className="grid grid-cols-5">
        <TabsTrigger value="basis">Basis</TabsTrigger>
        <TabsTrigger value="prijs">Prijs & voorraad</TabsTrigger>
        <TabsTrigger value="media">Media</TabsTrigger>
        <TabsTrigger value="eigenschappen">Eigenschappen</TabsTrigger>
        <TabsTrigger value="seo">SEO</TabsTrigger>
      </TabsList>

      <TabsContent value="basis" className="space-y-4 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Naam *">
            <Input value={editing.name ?? ""} onChange={(e) => set({ name: e.target.value, slug: editing.slug || slugify(e.target.value) })} />
          </Field>
          <Field label="Slug (URL)">
            <Input value={editing.slug ?? ""} onChange={(e) => set({ slug: slugify(e.target.value) })} />
          </Field>
          <Field label="SKU"><Input value={editing.sku ?? ""} onChange={(e) => set({ sku: e.target.value })} /></Field>
          <Field label="Artikelnummer"><Input value={editing.article_number ?? ""} onChange={(e) => set({ article_number: e.target.value })} /></Field>
          <Field label="Merk"><Input value={editing.brand ?? ""} onChange={(e) => set({ brand: e.target.value })} /></Field>
          <Field label="Subcategorie (optioneel)"><Input value={editing.subcategory ?? ""} onChange={(e) => set({ subcategory: e.target.value })} placeholder="bijv. voorwiel" /></Field>
        </div>
        <Field label="Korte omschrijving">
          <Textarea rows={2} value={editing.short_description ?? ""} onChange={(e) => set({ short_description: e.target.value })} />
        </Field>
        <Field label="Uitgebreide beschrijving">
          <Textarea rows={5} value={editing.long_description ?? ""} onChange={(e) => set({ long_description: e.target.value })} />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Toggle label="Zichtbaar" value={!!editing.is_visible} onChange={(v) => set({ is_visible: v })} />
          <Toggle label="Uitgelicht" value={!!editing.is_featured} onChange={(v) => set({ is_featured: v })} />
          <Toggle label="Nieuw" value={!!editing.is_new} onChange={(v) => set({ is_new: v })} />
          <Toggle label="Bestseller" value={!!editing.is_bestseller} onChange={(v) => set({ is_bestseller: v })} />
        </div>
        <Field label="Sorteervolgorde">
          <Input type="number" value={editing.sort_order ?? 0} onChange={(e) => set({ sort_order: Number(e.target.value) })} />
        </Field>
      </TabsContent>

      <TabsContent value="prijs" className="space-y-4 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Verkoopprijs (€)"><Input type="number" step="0.01" value={editing.price ?? 0} onChange={(e) => set({ price: Number(e.target.value) })} /></Field>
          <Field label="Oude prijs (€)"><Input type="number" step="0.01" value={editing.old_price ?? ""} onChange={(e) => set({ old_price: e.target.value === "" ? null : Number(e.target.value) })} placeholder="leeg = geen sale" /></Field>
          <Field label="BTW %"><Input type="number" value={editing.vat_percent ?? 21} onChange={(e) => set({ vat_percent: Number(e.target.value) })} /></Field>
          <Field label="Voorraad (aantal)"><Input type="number" value={editing.stock ?? 0} onChange={(e) => set({ stock: Number(e.target.value) })} /></Field>
          <Field label="Voorraadstatus">
            <Select value={editing.stock_status ?? "in_stock"} onValueChange={(v) => set({ stock_status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{STOCK_STATUSES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Levertijd"><Input value={editing.delivery_time ?? ""} onChange={(e) => set({ delivery_time: e.target.value })} placeholder="1-2 werkdagen" /></Field>
          <Toggle label="Aanbieding" value={!!editing.is_sale} onChange={(v) => set({ is_sale: v })} />
          <Field label="Badge (bijv. '10% korting')"><Input value={editing.badge ?? ""} onChange={(e) => set({ badge: e.target.value })} /></Field>
        </div>
      </TabsContent>

      <TabsContent value="media" className="space-y-4 pt-4">
        <Field label="Hoofdafbeelding">
          <ImagePicker value={editing.image_url ?? ""} onChange={(url) => set({ image_url: url })} />
        </Field>
        <Field label="Productfoto's (galerij)">
          <GalleryEditor value={editing.gallery ?? []} onChange={(g) => set({ gallery: g })} />
        </Field>
      </TabsContent>

      <TabsContent value="eigenschappen" className="space-y-4 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Kleur"><Input value={editing.color ?? ""} onChange={(e) => set({ color: e.target.value })} /></Field>
          <Field label="Gewicht"><Input value={editing.weight ?? ""} onChange={(e) => set({ weight: e.target.value })} placeholder="1.2 kg" /></Field>
          <Field label="Afmetingen"><Input value={editing.dimensions ?? ""} onChange={(e) => set({ dimensions: e.target.value })} placeholder="20 × 15 × 5 cm" /></Field>
          <Field label="Garantie"><Input value={editing.warranty ?? ""} onChange={(e) => set({ warranty: e.target.value })} placeholder="2 jaar" /></Field>
        </div>
        <Field label="Compatibele modellen (komma-gescheiden)">
          <Input
            value={Array.isArray(editing.compatible_models) ? editing.compatible_models.join(", ") : ""}
            onChange={(e) => set({ compatible_models: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
            placeholder="Sur-Ron Light Bee, Talaria Sting"
          />
        </Field>
        <Field label="Extra specificaties">
          <SpecsEditor value={editing.specs ?? []} onChange={(s) => set({ specs: s as any })} />
        </Field>
      </TabsContent>

      <TabsContent value="seo" className="space-y-4 pt-4">
        <Field label="SEO-titel"><Input value={editing.seo_title ?? ""} onChange={(e) => set({ seo_title: e.target.value })} /></Field>
        <Field label="Meta description">
          <Textarea rows={3} value={editing.meta_description ?? ""} onChange={(e) => set({ meta_description: e.target.value })} />
        </Field>
      </TabsContent>
    </Tabs>
  );
}

// ---- shared editor helpers ----
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs uppercase tracking-wide text-foreground/60">{label}</Label>
      {children}
    </div>
  );
}
function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-3 h-10">
      <Switch checked={value} onCheckedChange={onChange} />
      <Label>{label}</Label>
    </div>
  );
}

function ImagePicker({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [uploading, setUploading] = useState(false);
  return (
    <div className="flex gap-3 items-start">
      <div className="size-20 rounded-lg border border-border bg-muted/30 overflow-hidden shrink-0">
        {value ? <SignedImg src={value} alt="" className="size-full object-cover" /> : <div className="size-full grid place-items-center text-xs text-foreground/40">geen</div>}
      </div>
      <div className="flex-1 space-y-2">
        <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://… of upload" />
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
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {value.map((url, i) => (
          <div key={i} className="relative size-24 rounded-lg border border-border overflow-hidden">
            <SignedImg src={url} alt="" className="size-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, idx) => idx !== i))}
              className="absolute top-1 right-1 rounded-full bg-black/70 text-white p-1"
            >
              <X className="size-3" />
            </button>
          </div>
        ))}
        <label className="size-24 rounded-lg border border-dashed border-border grid place-items-center cursor-pointer text-xs text-foreground/50 hover:bg-accent/30">
          {uploading ? "…" : "+ Foto"}
          <input type="file" accept="image/*" multiple className="hidden" disabled={uploading} onChange={async (e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length === 0) return;
            setUploading(true);
            const urls: string[] = [];
            for (const f of files) {
              const u = await uploadImage(f);
              if (u) urls.push(u);
            }
            setUploading(false);
            onChange([...value, ...urls]);
            e.target.value = "";
          }} />
        </label>
      </div>
    </div>
  );
}

function SpecsEditor({ value, onChange }: { value: { label: string; value: string }[]; onChange: (v: { label: string; value: string }[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((row, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
          <Input value={row.label} onChange={(e) => { const next = [...value]; next[i] = { ...row, label: e.target.value }; onChange(next); }} placeholder="Bijv. Materiaal" />
          <Input value={row.value} onChange={(e) => { const next = [...value]; next[i] = { ...row, value: e.target.value }; onChange(next); }} placeholder="Aluminium" />
          <Button size="sm" variant="ghost" onClick={() => onChange(value.filter((_, idx) => idx !== i))}>
            <Trash2 className="size-4 text-red-500" />
          </Button>
        </div>
      ))}
      <Button size="sm" variant="outline" onClick={() => onChange([...value, { label: "", value: "" }])}>
        <Plus className="size-4 mr-1" /> Spec toevoegen
      </Button>
    </div>
  );
}
