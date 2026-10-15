import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { saveInvoice } from "@/lib/invoices.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Receipt, Wrench, Search, Minus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/service")({
  component: ServiceAdmin,
});

type Task = { id: string; name: string; category: string; price: number; vat_rate: number; duration_minutes: number | null; is_active: boolean; sort_order: number };
type Part = { id: string; name: string; brand: string; sku: string | null; article_number: string | null; price: number; vat_percent: number; stock_status: string };
type JobItem = { task_id: string | null; part_id?: string | null; name: string; price: number; vat_rate: number; quantity: number };

const STATUSES = [
  { v: "aangemeld", l: "Aangemeld" },
  { v: "offerte", l: "Prijsopgave gegeven" },
  { v: "in_behandeling", l: "In behandeling" },
  { v: "klaar", l: "Klaar voor ophalen" },
  { v: "opgehaald", l: "Opgehaald" },
];
const statusLabel = (v: string) => STATUSES.find((s) => s.v === v)?.l ?? v;
const eur = (n: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n || 0);
const jobTotal = (items: JobItem[]) => items.reduce((s, i) => s + Number(i.price) * Number(i.quantity), 0);

const emptyJob = {
  customer_name: "", customer_email: "", customer_phone: "", customer_address: "",
  customer_postal_code: "", customer_city: "", vehicle: "", status: "aangemeld",
  complaint: "", notes: "", items: [] as JobItem[],
};

function ServiceAdmin() {
  const [tab, setTab] = useState<"jobs" | "prices">("jobs");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [parts, setParts] = useState<Part[]>([]);

  async function loadTasks() {
    const { data } = await supabase.from("service_tasks").select("*").order("category").order("sort_order");
    setTasks((data as any) ?? []);
  }
  async function loadParts() {
    const { data } = await supabase
      .from("products")
      .select("id, name, brand, sku, article_number, price, vat_percent, stock_status")
      .eq("product_type", "onderdeel")
      .eq("is_visible", true)
      .order("name");
    setParts((data as any) ?? []);
  }
  useEffect(() => { loadTasks(); loadParts(); }, []);

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold flex items-center gap-3"><Wrench className="size-7" /> Service & Onderhoud</h1>
        <p className="text-sm text-foreground/60 mt-1">Meld klanten aan, vink werkzaamheden aan en maak direct een prijsopgave of factuur.</p>
      </div>
      <div className="flex gap-2 mb-6">
        <Button variant={tab === "jobs" ? "default" : "outline"} onClick={() => setTab("jobs")}>Werkbonnen</Button>
        <Button variant={tab === "prices" ? "default" : "outline"} onClick={() => setTab("prices")}>Prijslijst werkzaamheden</Button>
      </div>
      {tab === "jobs" ? <Jobs tasks={tasks.filter((t) => t.is_active)} parts={parts} /> : <Prices tasks={tasks} reload={loadTasks} />}
    </div>
  );
}

function Jobs({ tasks, parts }: { tasks: Task[]; parts: Part[] }) {
  const [jobs, setJobs] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("open");
  const [taskQ, setTaskQ] = useState("");
  const [pickTab, setPickTab] = useState<"werk" | "onderdelen">("werk");
  const [partQ, setPartQ] = useState("");
  const [busy, setBusy] = useState(false);
  const save = useServerFn(saveInvoice);
  const navigate = useNavigate();

  async function load() {
    const { data } = await supabase.from("service_jobs").select("*").order("created_at", { ascending: false });
    setJobs(data ?? []);
  }
  useEffect(() => { load(); }, []);

  const filtered = jobs.filter((j) => {
    if (statusFilter === "open" && j.status === "opgehaald") return false;
    if (statusFilter !== "open" && statusFilter !== "all" && j.status !== statusFilter) return false;
    const s = q.toLowerCase();
    return !s || [j.customer_name, j.customer_phone, j.vehicle, j.job_number].some((v) => String(v ?? "").toLowerCase().includes(s));
  });

  const grouped = useMemo(() => {
    const s = taskQ.toLowerCase();
    const m = new Map<string, Task[]>();
    tasks.filter((t) => !s || t.name.toLowerCase().includes(s)).forEach((t) => {
      m.set(t.category, [...(m.get(t.category) ?? []), t]);
    });
    return [...m.entries()];
  }, [tasks, taskQ]);

  const filteredParts = useMemo(() => {
    const s = partQ.toLowerCase();
    return parts.filter((p) => !s || [p.name, p.brand, p.sku, p.article_number].some((v) => String(v ?? "").toLowerCase().includes(s)));
  }, [parts, partQ]);

  function toggle(t: Task) {
    const items: JobItem[] = editing.items;
    const has = items.some((i) => i.task_id === t.id);
    setEditing({
      ...editing,
      items: has ? items.filter((i) => i.task_id !== t.id)
        : [...items, { task_id: t.id, part_id: null, name: t.name, price: Number(t.price), vat_rate: Number(t.vat_rate), quantity: 1 }],
    });
  }
  function togglePart(p: Part) {
    const items: JobItem[] = editing.items;
    const has = items.some((i) => i.part_id === p.id);
    setEditing({
      ...editing,
      items: has ? items.filter((i) => i.part_id !== p.id)
        : [...items, { task_id: null, part_id: p.id, name: p.name, price: Number(p.price), vat_rate: Number(p.vat_percent ?? 21), quantity: 1 }],
    });
  }
  function updItem(idx: number, patch: Partial<JobItem>) {
    setEditing({ ...editing, items: editing.items.map((i: JobItem, k: number) => (k === idx ? { ...i, ...patch } : i)) });
  }

  async function persist(): Promise<any | null> {
    if (!editing.customer_name?.trim()) { toast.error("Naam klant is verplicht"); return null; }
    const { id, created_at, updated_at, job_number, ...rest } = editing;
    const payload = { ...rest, total: jobTotal(editing.items) };
    const res = id
      ? await supabase.from("service_jobs").update(payload).eq("id", id).select().single()
      : await supabase.from("service_jobs").insert(payload).select().single();
    if (res.error) { toast.error(res.error.message); return null; }
    return res.data;
  }

  async function onSave() {
    setBusy(true);
    const row = await persist();
    setBusy(false);
    if (row) { toast.success("Werkbon opgeslagen"); setEditing(null); load(); }
  }

  async function makeInvoice() {
    if (!editing.items.length) { toast.error("Vink eerst werkzaamheden aan"); return; }
    setBusy(true);
    try {
      const row = await persist();
      if (!row) return;
      const today = new Date();
      const due = new Date(today.getTime() + 14 * 86400000);
      const res = await save({ data: {
        id: row.invoice_id ?? null,
        customer_name: row.customer_name,
        customer_email: row.customer_email || null,
        customer_phone: row.customer_phone || null,
        customer_address: row.customer_address || null,
        customer_postal_code: row.customer_postal_code || null,
        customer_city: row.customer_city || null,
        customer_country: "Nederland",
        status: "concept",
        issue_date: today.toISOString().slice(0, 10),
        due_date: due.toISOString().slice(0, 10),
        header_description: `Service & onderhoud ${row.vehicle ? "– " + row.vehicle : ""} (werkbon ${row.job_number})`,
        notes: row.notes || null,
        reverse_charge: false,
        invoice_discount_type: "percent",
        invoice_discount_value: 0,
        items: (row.items as JobItem[]).map((i) => ({
          product_name: i.name,
          description: null,
          quantity: Number(i.quantity) || 1,
          unit_price: Math.round((Number(i.price) / (1 + Number(i.vat_rate) / 100)) * 10000) / 10000,
          vat_rate: Number(i.vat_rate),
          discount_percent: 0,
          discount_amount: 0,
        })),
      } as any });
      await supabase.from("service_jobs").update({ invoice_id: res.id }).eq("id", row.id);
      toast.success(`Factuur ${res.invoice_number} aangemaakt`);
      setEditing(null);
      navigate({ to: "/admin/facturen" });
    } catch (e: any) {
      toast.error(e?.message ?? "Factuur maken mislukt");
    } finally { setBusy(false); }
  }

  async function remove(id: string) {
    if (!confirm("Werkbon verwijderen?")) return;
    await supabase.from("service_jobs").delete().eq("id", id); load();
  }

  return (
    <>
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40" />
          <Input className="pl-9" placeholder="Zoek op naam, telefoon, voertuig of nummer" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="open">Openstaand</SelectItem>
            <SelectItem value="all">Alles</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s.v} value={s.v}>{s.l}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button onClick={() => setEditing({ ...emptyJob, items: [] })}><Plus className="size-4 mr-1" /> Klant aanmelden</Button>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/50 text-left text-foreground/60">
            <tr><th className="p-3">Nr.</th><th className="p-3">Klant</th><th className="p-3">Voertuig</th><th className="p-3">Status</th><th className="p-3 text-right">Totaal</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {filtered.map((j) => (
              <tr key={j.id} className="border-t border-border hover:bg-accent/40 cursor-pointer" onClick={() => setEditing({ ...j })}>
                <td className="p-3 font-mono text-xs">{j.job_number}</td>
                <td className="p-3"><div className="font-medium">{j.customer_name}</div><div className="text-xs text-foreground/50">{j.customer_phone}</div></td>
                <td className="p-3">{j.vehicle}</td>
                <td className="p-3"><span className="rounded-full bg-accent px-2 py-0.5 text-xs">{statusLabel(j.status)}</span>{j.invoice_id && <span className="ml-2 text-xs text-brand">gefactureerd</span>}</td>
                <td className="p-3 text-right font-medium">{eur(Number(j.total))}</td>
                <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <Button size="icon" variant="ghost" onClick={() => remove(j.id)}><Trash2 className="size-4" /></Button>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={6} className="p-8 text-center text-foreground/50">Geen werkbonnen gevonden.</td></tr>}
          </tbody>
        </table>
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?.id ? `Werkbon ${editing.job_number}` : "Nieuwe klant aanmelden"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2"><Label>Naam klant *</Label><Input value={editing.customer_name} onChange={(e) => setEditing({ ...editing, customer_name: e.target.value })} /></div>
                  <div><Label>Telefoon</Label><Input value={editing.customer_phone ?? ""} onChange={(e) => setEditing({ ...editing, customer_phone: e.target.value })} /></div>
                  <div><Label>E-mail</Label><Input value={editing.customer_email ?? ""} onChange={(e) => setEditing({ ...editing, customer_email: e.target.value })} /></div>
                  <div className="col-span-2"><Label>Adres</Label><Input value={editing.customer_address ?? ""} onChange={(e) => setEditing({ ...editing, customer_address: e.target.value })} /></div>
                  <div><Label>Postcode</Label><Input value={editing.customer_postal_code ?? ""} onChange={(e) => setEditing({ ...editing, customer_postal_code: e.target.value })} /></div>
                  <div><Label>Plaats</Label><Input value={editing.customer_city ?? ""} onChange={(e) => setEditing({ ...editing, customer_city: e.target.value })} /></div>
                  <div><Label>Voertuig (merk/model)</Label><Input placeholder="bv. 79Bike Falcon Pro" value={editing.vehicle ?? ""} onChange={(e) => setEditing({ ...editing, vehicle: e.target.value })} /></div>
                  <div><Label>Status</Label>
                    <Select value={editing.status} onValueChange={(v) => setEditing({ ...editing, status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{STATUSES.map((s) => <SelectItem key={s.v} value={s.v}>{s.l}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div><Label>Klacht / wens klant</Label><Textarea rows={2} value={editing.complaint ?? ""} onChange={(e) => setEditing({ ...editing, complaint: e.target.value })} /></div>
                <div><Label>Interne notities</Label><Textarea rows={2} value={editing.notes ?? ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></div>

                <div className="rounded-lg border border-border p-3">
                  <div className="font-medium mb-2">Prijsopgave</div>
                  {!editing.items.length && <p className="text-sm text-foreground/50">Vink rechts werkzaamheden aan.</p>}
                  <div className="space-y-2">
                    {editing.items.map((i: JobItem, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <Input className="flex-1 h-8" value={i.name} onChange={(e) => updItem(idx, { name: e.target.value })} />
                        <Button size="icon" variant="ghost" className="size-7" onClick={() => updItem(idx, { quantity: Math.max(1, i.quantity - 1) })}><Minus className="size-3" /></Button>
                        <span className="w-5 text-center">{i.quantity}</span>
                        <Button size="icon" variant="ghost" className="size-7" onClick={() => updItem(idx, { quantity: i.quantity + 1 })}><Plus className="size-3" /></Button>
                        <Input className="w-20 h-8" type="number" step="0.01" value={i.price} onChange={(e) => updItem(idx, { price: Number(e.target.value) })} />
                        <Button size="icon" variant="ghost" className="size-7" onClick={() => setEditing({ ...editing, items: editing.items.filter((_: any, k: number) => k !== idx) })}><Trash2 className="size-3" /></Button>
                      </div>
                    ))}
                  </div>
                  <Button size="sm" variant="outline" className="mt-2" onClick={() => setEditing({ ...editing, items: [...editing.items, { task_id: null, name: "Extra werkzaamheden", price: 0, vat_rate: 21, quantity: 1 }] })}>
                    <Plus className="size-3 mr-1" /> Eigen regel
                  </Button>
                  <div className="flex justify-between border-t border-border mt-3 pt-3 font-semibold">
                    <span>Totaal incl. BTW</span><span>{eur(jobTotal(editing.items))}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex gap-2 mb-3">
                  <Button size="sm" variant={pickTab === "werk" ? "default" : "outline"} onClick={() => setPickTab("werk")}>Werkzaamheden</Button>
                  <Button size="sm" variant={pickTab === "onderdelen" ? "default" : "outline"} onClick={() => setPickTab("onderdelen")}>Onderdelen</Button>
                </div>
                {pickTab === "werk" ? (
                  <>
                    <div className="relative mb-3">
                      <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40" />
                      <Input className="pl-9" placeholder="Zoek werkzaamheid..." value={taskQ} onChange={(e) => setTaskQ(e.target.value)} />
                    </div>
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                      {grouped.map(([cat, list]) => (
                        <div key={cat}>
                          <div className="text-[10px] uppercase tracking-[0.2em] text-foreground/40 mb-1">{cat}</div>
                          {list.map((t) => {
                            const checked = editing.items.some((i: JobItem) => i.task_id === t.id);
                            return (
                              <label key={t.id} className={`flex items-center gap-3 rounded-md px-2 py-1.5 text-sm cursor-pointer hover:bg-accent ${checked ? "bg-accent" : ""}`}>
                                <Checkbox checked={checked} onCheckedChange={() => toggle(t)} />
                                <span className="flex-1">{t.name}</span>
                                <span className="text-foreground/70">{eur(Number(t.price))}</span>
                              </label>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="relative mb-3">
                      <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40" />
                      <Input className="pl-9" placeholder="Zoek onderdeel op naam, merk of artikelnr..." value={partQ} onChange={(e) => setPartQ(e.target.value)} />
                    </div>
                    <div className="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
                      {filteredParts.map((p) => {
                        const checked = editing.items.some((i: JobItem) => i.part_id === p.id);
                        const out = !!p.stock_status && p.stock_status !== "in_stock";
                        return (
                          <label key={p.id} className={`flex items-center gap-3 rounded-md px-2 py-1.5 text-sm cursor-pointer hover:bg-accent ${checked ? "bg-accent" : ""}`}>
                            <Checkbox checked={checked} onCheckedChange={() => togglePart(p)} />
                            <span className="flex-1">
                              {p.name}
                              <span className="block text-xs text-foreground/50">{p.brand}{p.article_number ? ` · ${p.article_number}` : ""}{out ? " · uitverkocht" : ""}</span>
                            </span>
                            <span className="text-foreground/70">{eur(Number(p.price))}</span>
                          </label>
                        );
                      })}
                      {!filteredParts.length && <p className="text-sm text-foreground/50 p-2">Geen onderdelen gevonden.</p>}
                    </div>
                  </>
                )}
              </div>

              <div className="md:col-span-2 flex justify-end gap-2 border-t border-border pt-4">
                <Button variant="outline" onClick={() => setEditing(null)}>Annuleren</Button>
                <Button variant="outline" disabled={busy} onClick={onSave}>Opslaan</Button>
                <Button disabled={busy} onClick={makeInvoice}><Receipt className="size-4 mr-1" /> {editing.invoice_id ? "Factuur bijwerken" : "Maak factuur"}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Prices({ tasks, reload }: { tasks: Task[]; reload: () => void }) {
  const [editing, setEditing] = useState<any | null>(null);
  const categories = [...new Set(tasks.map((t) => t.category))];

  async function save() {
    if (!editing.name?.trim()) { toast.error("Naam is verplicht"); return; }
    const { id, created_at, updated_at, ...rest } = editing;
    rest.price = Number(rest.price) || 0;
    rest.vat_rate = Number(rest.vat_rate) || 0;
    rest.duration_minutes = rest.duration_minutes ? Number(rest.duration_minutes) : null;
    const res = id ? await supabase.from("service_tasks").update(rest).eq("id", id) : await supabase.from("service_tasks").insert(rest);
    if (res.error) toast.error(res.error.message); else { toast.success("Opgeslagen"); setEditing(null); reload(); }
  }
  async function remove(id: string) {
    if (!confirm("Werkzaamheid verwijderen?")) return;
    await supabase.from("service_tasks").delete().eq("id", id); reload();
  }

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-foreground/60">Prijzen zijn inclusief BTW. Deze lijst verschijnt als vinkjes in elke werkbon.</p>
        <Button onClick={() => setEditing({ name: "", category: categories[0] ?? "Algemeen", price: 0, vat_rate: 21, duration_minutes: 30, is_active: true, sort_order: 0 })}>
          <Plus className="size-4 mr-1" /> Werkzaamheid toevoegen
        </Button>
      </div>
      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/50 text-left text-foreground/60">
            <tr><th className="p-3">Categorie</th><th className="p-3">Werkzaamheid</th><th className="p-3">Tijd</th><th className="p-3 text-right">Prijs</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id} className={`border-t border-border ${t.is_active ? "" : "opacity-50"}`}>
                <td className="p-3 text-foreground/60">{t.category}</td>
                <td className="p-3 font-medium">{t.name}</td>
                <td className="p-3 text-foreground/60">{t.duration_minutes ? `${t.duration_minutes} min` : "-"}</td>
                <td className="p-3 text-right">{eur(Number(t.price))}</td>
                <td className="p-3 text-right whitespace-nowrap">
                  <Button size="icon" variant="ghost" onClick={() => setEditing({ ...t })}><Pencil className="size-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => remove(t.id)}><Trash2 className="size-4" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?.id ? "Werkzaamheid bewerken" : "Nieuwe werkzaamheid"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div><Label>Naam</Label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
              <div><Label>Categorie</Label><Input list="svc-cats" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
                <datalist id="svc-cats">{categories.map((c) => <option key={c} value={c} />)}</datalist></div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Prijs incl. BTW</Label><Input type="number" step="0.01" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} /></div>
                <div><Label>BTW %</Label><Input type="number" value={editing.vat_rate} onChange={(e) => setEditing({ ...editing, vat_rate: e.target.value })} /></div>
                <div><Label>Tijd (min)</Label><Input type="number" value={editing.duration_minutes ?? ""} onChange={(e) => setEditing({ ...editing, duration_minutes: e.target.value })} /></div>
              </div>
              <label className="flex items-center gap-2 text-sm"><Checkbox checked={editing.is_active} onCheckedChange={(v) => setEditing({ ...editing, is_active: !!v })} /> Actief (zichtbaar in werkbonnen)</label>
              <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setEditing(null)}>Annuleren</Button><Button onClick={save}>Opslaan</Button></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
