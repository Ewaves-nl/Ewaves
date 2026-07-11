import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, ExternalLink, Link as LinkIcon } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/outreach")({
  component: OutreachPage,
});

type Status = "todo" | "contacted" | "replied" | "negotiating" | "link_live" | "declined";

const STATUS_LABELS: Record<Status, string> = {
  todo: "Nog te doen",
  contacted: "Gemaild",
  replied: "Reactie",
  negotiating: "In gesprek",
  link_live: "Link live",
  declined: "Afgewezen",
};

const STATUS_COLORS: Record<Status, string> = {
  todo: "bg-muted text-foreground/70",
  contacted: "bg-blue-500/15 text-blue-500",
  replied: "bg-amber-500/15 text-amber-500",
  negotiating: "bg-purple-500/15 text-purple-500",
  link_live: "bg-emerald-500/15 text-emerald-500",
  declined: "bg-red-500/15 text-red-500",
};

type Row = {
  id: string;
  name: string;
  domain: string | null;
  url: string | null;
  category: string | null;
  contact_name: string | null;
  contact_email: string | null;
  authority_score: number | null;
  status: Status;
  priority: number;
  notes: string | null;
  follow_up_at: string | null;
  contacted_at: string | null;
  replied_at: string | null;
  link_acquired_at: string | null;
  link_url: string | null;
};

const empty: Partial<Row> = {
  name: "", domain: "", url: "", category: "", contact_name: "", contact_email: "",
  authority_score: null, status: "todo", priority: 3, notes: "", follow_up_at: null, link_url: "",
};

function OutreachPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Partial<Row> | null>(null);
  const [open, setOpen] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("outreach_targets")
      .select("*")
      .order("priority", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data ?? []) as Row[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (filter !== "all" && r.status !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!(r.name?.toLowerCase().includes(q) || r.domain?.toLowerCase().includes(q) || r.category?.toLowerCase().includes(q))) return false;
      }
      return true;
    });
  }, [rows, filter, search]);

  const stats = useMemo(() => {
    const s = { total: rows.length, contacted: 0, replied: 0, live: 0 };
    for (const r of rows) {
      if (r.status === "contacted" || r.status === "replied" || r.status === "negotiating") s.contacted++;
      if (r.status === "replied" || r.status === "negotiating") s.replied++;
      if (r.status === "link_live") s.live++;
    }
    return s;
  }, [rows]);

  function openNew() { setEditing({ ...empty }); setOpen(true); }
  function openEdit(r: Row) { setEditing({ ...r }); setOpen(true); }

  async function save() {
    if (!editing || !editing.name) { toast.error("Naam is verplicht"); return; }
    const payload: any = {
      name: editing.name,
      domain: editing.domain || null,
      url: editing.url || null,
      category: editing.category || null,
      contact_name: editing.contact_name || null,
      contact_email: editing.contact_email || null,
      authority_score: editing.authority_score ?? null,
      status: editing.status ?? "todo",
      priority: editing.priority ?? 3,
      notes: editing.notes || null,
      follow_up_at: editing.follow_up_at || null,
      link_url: editing.link_url || null,
    };
    // Auto-timestamp on status transitions
    const prev = rows.find((r) => r.id === editing.id);
    const now = new Date().toISOString();
    if (payload.status === "contacted" && !prev?.contacted_at) payload.contacted_at = now;
    if ((payload.status === "replied" || payload.status === "negotiating") && !prev?.replied_at) payload.replied_at = now;
    if (payload.status === "link_live" && !prev?.link_acquired_at) payload.link_acquired_at = now;

    const q = editing.id
      ? supabase.from("outreach_targets").update(payload).eq("id", editing.id)
      : supabase.from("outreach_targets").insert(payload);
    const { error } = await q;
    if (error) { toast.error(error.message); return; }
    toast.success("Opgeslagen");
    setOpen(false);
    setEditing(null);
    load();
  }

  async function remove(id: string) {
    if (!confirm("Weet je zeker dat je dit target wilt verwijderen?")) return;
    const { error } = await supabase.from("outreach_targets").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Verwijderd");
    load();
  }

  async function quickStatus(r: Row, status: Status) {
    const patch: any = { status };
    const now = new Date().toISOString();
    if (status === "contacted" && !r.contacted_at) patch.contacted_at = now;
    if ((status === "replied" || status === "negotiating") && !r.replied_at) patch.replied_at = now;
    if (status === "link_live" && !r.link_acquired_at) patch.link_acquired_at = now;
    const { error } = await supabase.from("outreach_targets").update(patch).eq("id", r.id);
    if (error) { toast.error(error.message); return; }
    load();
  }

  return (
    <div className="p-8 max-w-[1400px]">
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl font-semibold">Outreach tracker</h1>
          <p className="text-sm text-foreground/60 mt-1">Beheer backlink-outreach voor authority score.</p>
        </div>
        <Button onClick={openNew}><Plus className="size-4 mr-2" /> Nieuw target</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Totaal targets", value: stats.total },
          { label: "Gecontacteerd", value: stats.contacted },
          { label: "Reactie ontvangen", value: stats.replied },
          { label: "Links live", value: stats.live },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-border bg-card/30 p-4">
            <div className="text-xs uppercase tracking-wide text-foreground/50">{s.label}</div>
            <div className="text-2xl font-semibold mt-1">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-4 flex-wrap items-center">
        <Input placeholder="Zoeken..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
        <div className="flex gap-1 flex-wrap">
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>Alle</FilterChip>
          {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
            <FilterChip key={s} active={filter === s} onClick={() => setFilter(s)}>{STATUS_LABELS[s]}</FilterChip>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/50 text-left text-xs uppercase tracking-wide text-foreground/60">
            <tr>
              <th className="px-3 py-2">P</th>
              <th className="px-3 py-2">Naam</th>
              <th className="px-3 py-2">Categorie</th>
              <th className="px-3 py-2">AS</th>
              <th className="px-3 py-2">Contact</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Follow-up</th>
              <th className="px-3 py-2 text-right">Acties</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={8} className="px-3 py-8 text-center text-foreground/50">Laden...</td></tr>}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={8} className="px-3 py-8 text-center text-foreground/50">Geen targets.</td></tr>
            )}
            {filtered.map((r) => (
              <tr key={r.id} className="border-t border-border hover:bg-accent/30">
                <td className="px-3 py-2"><PriorityDot p={r.priority} /></td>
                <td className="px-3 py-2">
                  <div className="font-medium">{r.name}</div>
                  {r.domain && (
                    <a href={r.url ?? `https://${r.domain}`} target="_blank" rel="noopener noreferrer"
                       className="text-xs text-foreground/50 hover:text-brand inline-flex items-center gap-1">
                      {r.domain} <ExternalLink className="size-3" />
                    </a>
                  )}
                  {r.link_url && (
                    <a href={r.link_url} target="_blank" rel="noopener noreferrer"
                       className="text-xs text-emerald-500 hover:underline inline-flex items-center gap-1 ml-2">
                      <LinkIcon className="size-3" /> live link
                    </a>
                  )}
                </td>
                <td className="px-3 py-2 text-foreground/70">{r.category ?? "—"}</td>
                <td className="px-3 py-2 text-foreground/70">{r.authority_score ?? "—"}</td>
                <td className="px-3 py-2 text-foreground/70">
                  {r.contact_email ? <a href={`mailto:${r.contact_email}`} className="hover:text-brand">{r.contact_email}</a> : "—"}
                </td>
                <td className="px-3 py-2">
                  <select
                    value={r.status}
                    onChange={(e) => quickStatus(r, e.target.value as Status)}
                    className={`text-xs rounded px-2 py-1 border-0 ${STATUS_COLORS[r.status]}`}
                  >
                    {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2 text-foreground/70">{r.follow_up_at ?? "—"}</td>
                <td className="px-3 py-2 text-right">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(r)}><Pencil className="size-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(r.id)}><Trash2 className="size-4" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?.id ? "Target bewerken" : "Nieuw target"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label>Naam *</Label>
                <Input value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div>
                <Label>Domein</Label>
                <Input value={editing.domain ?? ""} onChange={(e) => setEditing({ ...editing, domain: e.target.value })} placeholder="voorbeeld.nl" />
              </div>
              <div>
                <Label>URL</Label>
                <Input value={editing.url ?? ""} onChange={(e) => setEditing({ ...editing, url: e.target.value })} placeholder="https://..." />
              </div>
              <div>
                <Label>Categorie</Label>
                <Input value={editing.category ?? ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} placeholder="Directory / Press / ..." />
              </div>
              <div>
                <Label>Authority score</Label>
                <Input type="number" value={editing.authority_score ?? ""} onChange={(e) => setEditing({ ...editing, authority_score: e.target.value ? Number(e.target.value) : null })} />
              </div>
              <div>
                <Label>Contactpersoon</Label>
                <Input value={editing.contact_name ?? ""} onChange={(e) => setEditing({ ...editing, contact_name: e.target.value })} />
              </div>
              <div>
                <Label>Contact e-mail</Label>
                <Input type="email" value={editing.contact_email ?? ""} onChange={(e) => setEditing({ ...editing, contact_email: e.target.value })} />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={editing.status ?? "todo"} onValueChange={(v) => setEditing({ ...editing, status: v as Status })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
                      <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Prioriteit (1=hoog)</Label>
                <Select value={String(editing.priority ?? 3)} onValueChange={(v) => setEditing({ ...editing, priority: Number(v) })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 — hoog</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3 — normaal</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                    <SelectItem value="5">5 — laag</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Follow-up datum</Label>
                <Input type="date" value={editing.follow_up_at ?? ""} onChange={(e) => setEditing({ ...editing, follow_up_at: e.target.value || null })} />
              </div>
              <div className="col-span-2">
                <Label>Live link URL (indien verkregen)</Label>
                <Input value={editing.link_url ?? ""} onChange={(e) => setEditing({ ...editing, link_url: e.target.value })} placeholder="https://..." />
              </div>
              <div className="col-span-2">
                <Label>Notities</Label>
                <Textarea rows={4} value={editing.notes ?? ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Annuleren</Button>
            <Button onClick={save}>Opslaan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
        active ? "bg-brand text-brand-foreground border-brand" : "border-border text-foreground/70 hover:bg-accent"
      }`}
    >
      {children}
    </button>
  );
}

function PriorityDot({ p }: { p: number }) {
  const color = p <= 1 ? "bg-red-500" : p === 2 ? "bg-orange-500" : p === 3 ? "bg-yellow-500" : "bg-foreground/30";
  return <span title={`Prioriteit ${p}`} className={`inline-block size-2 rounded-full ${color}`} />;
}
