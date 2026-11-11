import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Copy, CopyPlus, Shuffle } from "lucide-react";
import { DISCOUNT_SCOPES, formatDiscountValue } from "@/lib/discount-calc";

export const Route = createFileRoute("/_authenticated/admin/kortingen")({
  head: () => ({ meta: [{ title: "Kortingscodes — EWaves admin" }, { name: "robots", content: "noindex" }] }),
  component: DiscountAdmin,
});

type Row = {
  id?: string; code: string; description: string | null; discount_type: string; discount_value: number | string;
  minimum_order: number | string; max_uses: number | string | null; max_uses_per_customer: number | string | null;
  valid_from: string | null; valid_until: string | null; is_active: boolean; applies_to: string[]; uses?: number;
};

const empty: Row = {
  code: "", description: "", discount_type: "percentage", discount_value: 10, minimum_order: 0,
  max_uses: null, max_uses_per_customer: null, valid_from: "", valid_until: "", is_active: true, applies_to: [],
};

export function discountStatus(d: { is_active: boolean; valid_from: string | null; valid_until: string | null; max_uses: number | null; uses: number }, now = new Date()) {
  if (!d.is_active) return { label: "Uitgeschakeld", cls: "bg-muted text-foreground/60" };
  if (d.max_uses != null && d.uses >= d.max_uses) return { label: "Opgebruikt", cls: "bg-amber-500/15 text-amber-600" };
  if (d.valid_until && now > new Date(d.valid_until)) return { label: "Verlopen", cls: "bg-red-500/10 text-red-500" };
  if (d.valid_from && now < new Date(d.valid_from)) return { label: "Gepland", cls: "bg-blue-500/10 text-blue-500" };
  return { label: "Actief", cls: "bg-green-500/15 text-green-600" };
}

function genCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const arr = new Uint32Array(4);
  crypto.getRandomValues(arr);
  return `EWAVES-${Array.from(arr, (n) => chars[n % chars.length]).join("")}`;
}
const toLocal = (v: string | null) => {
  if (!v) return "";
  const d = new Date(v);
  if (isNaN(d.getTime())) return String(v).slice(0, 16);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

function DiscountAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<Row | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  async function load() {
    const { data, error } = await supabase.from("discount_codes").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setItems(data ?? []);
  }
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => items.filter((d) => !q || d.code.includes(q.toUpperCase()) || (d.description ?? "").toLowerCase().includes(q.toLowerCase())), [items, q]);

  function validate(r: Row) {
    const e: Record<string, string> = {};
    const code = r.code.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{2,40}$/.test(code)) e.code = "Gebruik 2–40 tekens: letters, cijfers, - of _";
    else if (items.some((d) => d.code.toUpperCase() === code && d.id !== r.id)) e.code = "Deze code bestaat al";
    const v = Number(r.discount_value);
    if (!(v > 0)) e.discount_value = "Waarde moet groter dan 0 zijn";
    else if (r.discount_type === "percentage" && v > 100) e.discount_value = "Percentage mag maximaal 100 zijn";
    if (Number(r.minimum_order) < 0) e.minimum_order = "Kan niet negatief zijn";
    for (const k of ["max_uses", "max_uses_per_customer"] as const) {
      const x = r[k];
      if (x !== null && x !== "" && !(Number.isInteger(Number(x)) && Number(x) >= 1)) e[k] = "Heel getal vanaf 1 of leeg";
    }
    if (r.valid_from && r.valid_until && new Date(r.valid_until) <= new Date(r.valid_from)) e.valid_until = "Einddatum moet na de startdatum liggen";
    return e;
  }

  async function save() {
    if (!editing) return;
    const e = validate(editing);
    setErrors(e);
    if (Object.keys(e).length) return;
    const num = (x: unknown) => (x === "" || x == null ? null : Number(x));
    const payload = {
      code: editing.code.trim().toUpperCase(),
      description: editing.description || null,
      discount_type: editing.discount_type,
      discount_value: Number(editing.discount_value),
      minimum_order: Number(editing.minimum_order) || 0,
      max_uses: num(editing.max_uses),
      max_uses_per_customer: num(editing.max_uses_per_customer),
      valid_from: editing.valid_from ? new Date(editing.valid_from).toISOString() : null,
      valid_until: editing.valid_until ? new Date(editing.valid_until).toISOString() : null,
      is_active: editing.is_active,
      applies_to: editing.applies_to,
    };
    const res = editing.id
      ? await supabase.from("discount_codes").update(payload).eq("id", editing.id)
      : await supabase.from("discount_codes").insert(payload);
    if (res.error) toast.error(res.error.message.includes("duplicate") ? "Deze code bestaat al" : res.error.message);
    else { toast.success("Kortingscode opgeslagen"); setOpen(false); load(); }
  }

  async function toggle(d: any) {
    const { error } = await supabase.from("discount_codes").update({ is_active: !d.is_active }).eq("id", d.id);
    if (error) toast.error(error.message); else { toast.success(d.is_active ? "Uitgeschakeld" : "Geactiveerd"); load(); }
  }

  async function remove(d: any) {
    if (d.uses > 0) {
      if (confirm(`${d.code} is al ${d.uses}× gebruikt. Verwijderen kan orders onduidelijk maken — wil je de code in plaats daarvan uitschakelen?`)) {
        if (d.is_active) await toggle(d);
      }
      return;
    }
    if (!confirm(`Kortingscode ${d.code} definitief verwijderen?`)) return;
    const { error } = await supabase.from("discount_codes").delete().eq("id", d.id);
    if (error) toast.error(error.message); else { toast.success("Verwijderd"); load(); }
  }

  function edit(d: any, duplicate = false) {
    setErrors({});
    setEditing({
      ...(duplicate ? {} : { id: d.id, uses: d.uses }),
      code: duplicate ? genCode() : d.code,
      description: d.description ?? "",
      discount_type: d.discount_type,
      discount_value: d.discount_value,
      minimum_order: d.minimum_order,
      max_uses: d.max_uses,
      max_uses_per_customer: d.max_uses_per_customer,
      valid_from: toLocal(d.valid_from),
      valid_until: toLocal(d.valid_until),
      is_active: duplicate ? true : d.is_active,
      applies_to: d.applies_to ?? [],
    });
    setOpen(true);
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">Kortingscodes</h1>
          <p className="text-sm text-foreground/60 mt-1">Codes worden pas meegeteld als de betaling geslaagd is.</p>
        </div>
        <div className="flex gap-2">
          <Input placeholder="Zoek code…" value={q} onChange={(e) => setQ(e.target.value)} className="w-44" />
          <Button onClick={() => { setErrors({}); setEditing({ ...empty, code: genCode() }); setOpen(true); }}>
            <Plus className="size-4 mr-2" /> Nieuwe code
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-16 text-center text-foreground/60">Nog geen kortingscodes.</div>
        ) : (
          <table className="w-full text-sm min-w-[860px]">
            <thead className="bg-muted/30 text-left text-xs uppercase tracking-wide text-foreground/60">
              <tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Waarde</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Geldig</th><th className="px-4 py-3">Gebruikt</th><th className="px-4 py-3">Aan/uit</th><th className="px-4 py-3"></th></tr>
            </thead>
            <tbody>
              {filtered.map((d) => {
                const st = discountStatus(d);
                return (
                  <tr key={d.id} className="border-t border-border align-top">
                    <td className="px-4 py-3">
                      <span className="font-mono font-semibold">{d.code}</span>
                      <button onClick={() => { navigator.clipboard.writeText(d.code); toast.success("Gekopieerd"); }} className="ml-2 text-foreground/40 hover:text-brand" aria-label="Kopieer code"><Copy className="size-3 inline" /></button>
                      {d.description && <div className="text-xs text-foreground/50 mt-0.5">{d.description}</div>}
                      <div className="text-[11px] text-foreground/50 mt-0.5">
                        {Number(d.minimum_order) > 0 && <>Min. € {Number(d.minimum_order).toFixed(2)} · </>}
                        {(d.applies_to ?? []).length ? (d.applies_to as string[]).map((s) => DISCOUNT_SCOPES.find((x) => x.id === s)?.label ?? s).join(", ") : "Alle producten"}
                      </div>
                    </td>
                    <td className="px-4 py-3">{d.discount_type === "percentage" ? "Percentage" : "Vast bedrag"}</td>
                    <td className="px-4 py-3 font-semibold">{formatDiscountValue(d.discount_type, Number(d.discount_value))}</td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${st.cls}`}>{st.label}</span></td>
                    <td className="px-4 py-3 text-xs text-foreground/60 whitespace-nowrap">
                      {d.valid_from ? new Date(d.valid_from).toLocaleDateString("nl-NL") : "—"} → {d.valid_until ? new Date(d.valid_until).toLocaleDateString("nl-NL") : "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{d.uses} van {d.max_uses ?? "∞"}{d.max_uses_per_customer ? <div className="text-[11px] text-foreground/50">max {d.max_uses_per_customer}× p.p.</div> : null}</td>
                    <td className="px-4 py-3"><Switch checked={d.is_active} onCheckedChange={() => toggle(d)} aria-label="Aan/uit" /></td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Button size="icon" variant="ghost" onClick={() => edit(d)} aria-label="Bewerken"><Pencil className="size-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => edit(d, true)} aria-label="Dupliceren"><CopyPlus className="size-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => remove(d)} aria-label="Verwijderen"><Trash2 className="size-4 text-red-500" /></Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?.id ? "Code bewerken" : "Nieuwe kortingscode"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Code" error={errors.code}>
                  <div className="flex gap-2">
                    <Input value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })} placeholder="ZOMER10" className="font-mono" />
                    <Button type="button" variant="outline" onClick={() => setEditing({ ...editing, code: genCode() })} title="Genereer code"><Shuffle className="size-4 mr-1" />Genereer</Button>
                  </div>
                </Field>
                <Field label="Interne notitie"><Input value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
                <Field label="Type">
                  <Select value={editing.discount_type} onValueChange={(v) => setEditing({ ...editing, discount_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Vast bedrag (€)</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label={editing.discount_type === "percentage" ? "Waarde (%)" : "Waarde (€)"} error={errors.discount_value}><Input type="number" min={0} step="0.01" value={editing.discount_value} onChange={(e) => setEditing({ ...editing, discount_value: e.target.value })} /></Field>
                <Field label="Startdatum (optioneel)"><Input type="datetime-local" value={editing.valid_from ?? ""} onChange={(e) => setEditing({ ...editing, valid_from: e.target.value })} /></Field>
                <Field label="Einddatum (optioneel)" error={errors.valid_until}><Input type="datetime-local" value={editing.valid_until ?? ""} onChange={(e) => setEditing({ ...editing, valid_until: e.target.value })} /></Field>
                <Field label="Min. bestelwaarde (€)" error={errors.minimum_order}><Input type="number" min={0} step="0.01" value={editing.minimum_order} onChange={(e) => setEditing({ ...editing, minimum_order: e.target.value })} /></Field>
                <Field label="Max. gebruik totaal (leeg = onbeperkt)" error={errors.max_uses}><Input type="number" min={1} value={editing.max_uses ?? ""} onChange={(e) => setEditing({ ...editing, max_uses: e.target.value })} /></Field>
                <Field label="Max. per klant (e-mail)" error={errors.max_uses_per_customer}><Input type="number" min={1} value={editing.max_uses_per_customer ?? ""} onChange={(e) => setEditing({ ...editing, max_uses_per_customer: e.target.value })} /></Field>
              </div>
              <Field label="Van toepassing op">
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setEditing({ ...editing, applies_to: [] })} className={`text-xs px-3 py-1.5 rounded-full border ${editing.applies_to.length === 0 ? "border-brand bg-brand/10 text-brand" : "border-border"}`}>Alle producten</button>
                  {DISCOUNT_SCOPES.map((s) => {
                    const on = editing.applies_to.includes(s.id);
                    return (
                      <button key={s.id} type="button" onClick={() => setEditing({ ...editing, applies_to: on ? editing.applies_to.filter((x) => x !== s.id) : [...editing.applies_to, s.id] })} className={`text-xs px-3 py-1.5 rounded-full border ${on ? "border-brand bg-brand/10 text-brand" : "border-border"}`}>{s.label}</button>
                    );
                  })}
                </div>
              </Field>
              <div className="flex items-center gap-3"><Switch checked={editing.is_active} onCheckedChange={(v) => setEditing({ ...editing, is_active: v })} /><Label>Actief</Label></div>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setOpen(false)}>Annuleren</Button><Button onClick={save}>Opslaan</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <div><Label className="mb-1.5 block text-xs uppercase tracking-wide text-foreground/60">{label}</Label>{children}{error && <p className="mt-1 text-xs text-red-500">{error}</p>}</div>;
}
