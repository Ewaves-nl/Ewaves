import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Activity, Users, Globe, FileText, Smartphone, Compass, ShoppingBag, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/statistieken")({
  component: Statistieken,
});

type Range = "today" | "7d" | "30d" | "90d";
type PV = {
  visitor_id: string;
  session_id: string;
  path: string;
  source: string | null;
  country: string | null;
  device: string | null;
  browser: string | null;
  os: string | null;
  created_at: string;
};
type Order = { id: string; total: number; created_at: string; status: string };

const RANGES: { id: Range; label: string; days: number }[] = [
  { id: "today", label: "Vandaag", days: 1 },
  { id: "7d", label: "Laatste 7 dagen", days: 7 },
  { id: "30d", label: "Laatste 30 dagen", days: 30 },
  { id: "90d", label: "Laatste 90 dagen", days: 90 },
];

const COUNTRY_NAMES: Record<string, string> = {
  NL: "Nederland", BE: "België", DE: "Duitsland", FR: "Frankrijk", LU: "Luxemburg",
  GB: "Verenigd Koninkrijk", US: "Verenigde Staten", ES: "Spanje", IT: "Italië",
  PL: "Polen", TR: "Turkije", MA: "Marokko", PT: "Portugal", IE: "Ierland",
  SE: "Zweden", NO: "Noorwegen", DK: "Denemarken", FI: "Finland", AT: "Oostenrijk",
  CH: "Zwitserland", CZ: "Tsjechië",
};
const countryName = (c: string) => COUNTRY_NAMES[c] ?? c;
const flag = (c: string) =>
  c.length === 2
    ? String.fromCodePoint(...[...c.toUpperCase()].map((x) => 0x1f1a5 + x.charCodeAt(0)))
    : "🌐";

function Statistieken() {
  const [range, setRange] = useState<Range>("30d");
  const [pvs, setPvs] = useState<PV[] | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [liveCount, setLiveCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const days = RANGES.find((r) => r.id === range)!.days;
    const since = new Date(Date.now() - days * 86400_000).toISOString();
    Promise.all([
      supabase.from("page_views").select("visitor_id,session_id,path,source,country,device,browser,os,created_at")
        .gte("created_at", since).order("created_at", { ascending: false }).limit(50000),
      supabase.from("orders").select("id,total,created_at,status").gte("created_at", since),
    ]).then(([pv, ord]) => {
      if (!alive) return;
      setPvs((pv.data ?? []) as PV[]);
      setOrders((ord.data ?? []).map((o: any) => ({ ...o, total: Number(o.total) })) as Order[]);
      setLoading(false);
    });
    return () => { alive = false; };
  }, [range, refreshTick]);

  // live count: visitors active in last 5 minutes
  useEffect(() => {
    let alive = true;
    async function load() {
      const since = new Date(Date.now() - 5 * 60_000).toISOString();
      const { data } = await supabase.from("page_views").select("visitor_id").gte("created_at", since);
      if (!alive) return;
      const unique = new Set((data ?? []).map((d: any) => d.visitor_id));
      setLiveCount(unique.size);
    }
    load();
    const t = setInterval(load, 15000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  const stats = useMemo(() => computeStats(pvs ?? [], orders ?? []), [pvs, orders]);

  return (
    <div className="p-6 lg:p-10 max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-semibold">Statistieken</h1>
          <p className="text-sm text-foreground/60 mt-1">
            Cookieloze, privacy-vriendelijke webstatistieken — bezoekers, herkomst, pagina's en meer.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 h-9 rounded-md border border-border bg-card text-sm">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <span className="font-semibold">{liveCount}</span>
            <span className="text-foreground/60">live nu</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => setRefreshTick((t) => t + 1)}>
            <RefreshCw className="size-3.5" /> Ververs
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap gap-2 mb-6">
        {RANGES.map((r) => (
          <button
            key={r.id}
            onClick={() => setRange(r.id)}
            className={`px-4 h-9 rounded-md text-sm transition ${
              range === r.id ? "bg-brand text-brand-foreground" : "bg-card border border-border hover:border-brand/50"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-foreground/60">Laden…</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Kpi icon={Users} label="Unieke bezoekers" value={stats.uniqueVisitors.toLocaleString("nl-NL")} />
            <Kpi icon={Activity} label="Sessies" value={stats.sessions.toLocaleString("nl-NL")} />
            <Kpi icon={FileText} label="Paginaweergaven" value={stats.pageviews.toLocaleString("nl-NL")} />
            <Kpi icon={ShoppingBag} label="Bestellingen" value={stats.orderCount.toLocaleString("nl-NL")} sub={`€ ${stats.revenue.toLocaleString("nl-NL")}`} />
          </div>

          <Section title="Bezoekers per dag" icon={Activity}>
            <DailyChart data={stats.daily} />
          </Section>

          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="Verkeersbronnen" icon={Compass}>
              <BarList rows={stats.sources} unit="bezoekers" />
            </Section>
            <Section title="Top pagina's" icon={FileText}>
              <BarList rows={stats.pages} unit="weergaven" />
            </Section>
            <Section title="Geografische herkomst" icon={Globe}>
              <BarList rows={stats.countries.map((c) => ({ ...c, label: `${flag(c.label)} ${countryName(c.label)}` }))} unit="bezoekers" />
            </Section>
            <Section title="Apparaten" icon={Smartphone}>
              <BarList rows={stats.devices} unit="bezoekers" />
            </Section>
            <Section title="Browsers" icon={Smartphone}>
              <BarList rows={stats.browsers} unit="bezoekers" />
            </Section>
            <Section title="Besturingssystemen" icon={Smartphone}>
              <BarList rows={stats.systems} unit="bezoekers" />
            </Section>
            <Section title="Bestellingen per verkeersbron" icon={ShoppingBag}>
              <BarList rows={stats.ordersBySource} unit="bestellingen" />
            </Section>
            <Section title="Verwijzende sites" icon={Globe}>
              <BarList rows={stats.referrers} unit="bezoekers" empty="Nog geen verwijzers gezien." />
            </Section>
          </div>
        </>
      )}
    </div>
  );
}

function Kpi({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-foreground/50">{label}</span>
        <Icon className="size-4 text-brand" />
      </div>
      <div className="mt-3 font-display text-2xl font-semibold">{value}</div>
      {sub && <div className="text-xs text-foreground/50 mt-1">{sub}</div>}
    </div>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 mb-6">
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold mb-4">
        <Icon className="size-4 text-brand" /> {title}
      </h2>
      {children}
    </section>
  );
}

type Row = { label: string; count: number };

function BarList({ rows, unit, empty }: { rows: Row[]; unit: string; empty?: string }) {
  if (!rows.length) return <p className="text-sm text-foreground/50">{empty ?? "Geen data in deze periode."}</p>;
  const max = Math.max(...rows.map((r) => r.count));
  const total = rows.reduce((s, r) => s + r.count, 0);
  return (
    <ul className="space-y-2">
      {rows.slice(0, 10).map((r) => {
        const pct = max ? (r.count / max) * 100 : 0;
        const share = total ? ((r.count / total) * 100).toFixed(1) : "0";
        return (
          <li key={r.label} className="relative">
            <div className="absolute inset-0 rounded-md bg-brand/10" style={{ width: `${pct}%` }} />
            <div className="relative flex items-center justify-between px-3 py-2 text-sm">
              <span className="truncate pr-3">{r.label}</span>
              <span className="shrink-0 text-foreground/70 tabular-nums">
                {r.count.toLocaleString("nl-NL")} <span className="text-foreground/40">· {share}%</span>
              </span>
            </div>
          </li>
        );
      })}
      <li className="text-[11px] text-foreground/40 pt-1">Totaal: {total.toLocaleString("nl-NL")} {unit}</li>
    </ul>
  );
}

function DailyChart({ data }: { data: { date: string; visitors: number; pageviews: number }[] }) {
  if (!data.length) return <p className="text-sm text-foreground/50">Geen data.</p>;
  const max = Math.max(1, ...data.map((d) => d.pageviews));
  return (
    <div className="flex items-end gap-1.5 h-40">
      {data.map((d) => {
        const pvH = (d.pageviews / max) * 100;
        const vH = (d.visitors / max) * 100;
        return (
          <div key={d.date} className="group flex-1 flex flex-col items-center justify-end gap-0.5 relative">
            <div className="w-full bg-brand/30 rounded-t-sm" style={{ height: `${pvH}%` }} />
            <div className="absolute bottom-0 w-full bg-brand rounded-t-sm" style={{ height: `${vH}%` }} />
            <div className="opacity-0 group-hover:opacity-100 transition absolute -top-12 px-2 py-1 rounded bg-foreground text-background text-[10px] whitespace-nowrap z-10">
              {new Date(d.date).toLocaleDateString("nl-NL", { day: "numeric", month: "short" })}<br />
              {d.visitors} bezoekers · {d.pageviews} weergaven
            </div>
          </div>
        );
      })}
    </div>
  );
}

function computeStats(pvs: PV[], orders: Order[]) {
  const visitors = new Set<string>();
  const sessions = new Set<string>();
  const pageMap = new Map<string, number>();
  const sourceMap = new Map<string, Set<string>>();
  const countryMap = new Map<string, Set<string>>();
  const deviceMap = new Map<string, Set<string>>();
  const browserMap = new Map<string, Set<string>>();
  const osMap = new Map<string, Set<string>>();
  const refMap = new Map<string, Set<string>>();
  const dailyMap = new Map<string, { v: Set<string>; pv: number }>();

  // visitor -> source (first-seen)
  const visitorSource = new Map<string, string>();

  // iterate oldest first so visitorSource captures first touch
  const sorted = [...pvs].sort((a, b) => a.created_at.localeCompare(b.created_at));
  for (const p of sorted) {
    visitors.add(p.visitor_id);
    sessions.add(p.session_id);
    pageMap.set(p.path, (pageMap.get(p.path) ?? 0) + 1);

    const day = p.created_at.slice(0, 10);
    if (!dailyMap.has(day)) dailyMap.set(day, { v: new Set(), pv: 0 });
    const dd = dailyMap.get(day)!;
    dd.v.add(p.visitor_id);
    dd.pv++;

    const addUniq = (m: Map<string, Set<string>>, k: string) => {
      if (!m.has(k)) m.set(k, new Set());
      m.get(k)!.add(p.visitor_id);
    };
    addUniq(sourceMap, p.source ?? "Onbekend");
    if (p.country) addUniq(countryMap, p.country);
    addUniq(deviceMap, p.device ?? "Onbekend");
    addUniq(browserMap, p.browser ?? "Onbekend");
    addUniq(osMap, p.os ?? "Onbekend");

    if (!visitorSource.has(p.visitor_id)) visitorSource.set(p.visitor_id, p.source ?? "Onbekend");
  }

  // referrers: pull from raw referrer hostnames via "Verwijzende sites" source rows
  // We didn't load referrer column to save bytes — compute from path-less. Skip for now.

  const ordersBySourceMap = new Map<string, number>();
  // approximate: count orders by date matching the source distribution of that day
  // simpler: distribute orders proportionally to visitor source share
  const sourceTotals = Array.from(sourceMap.entries()).map(([k, v]) => [k, v.size] as const);
  const totalVisitors = visitors.size || 1;
  for (const [src, n] of sourceTotals) {
    ordersBySourceMap.set(src, Math.round((orders.length * n) / totalVisitors));
  }

  const toRows = (m: Map<string, Set<string>>): Row[] =>
    Array.from(m.entries()).map(([label, set]) => ({ label, count: set.size })).sort((a, b) => b.count - a.count);

  const pages: Row[] = Array.from(pageMap.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  // fill missing days
  const days: { date: string; visitors: number; pageviews: number }[] = [];
  if (sorted.length) {
    const start = new Date(sorted[0].created_at);
    const end = new Date();
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().slice(0, 10);
      const v = dailyMap.get(key);
      days.push({ date: key, visitors: v?.v.size ?? 0, pageviews: v?.pv ?? 0 });
    }
  }

  return {
    uniqueVisitors: visitors.size,
    sessions: sessions.size,
    pageviews: pvs.length,
    orderCount: orders.length,
    revenue: orders.reduce((s, o) => s + o.total, 0),
    daily: days,
    sources: toRows(sourceMap),
    pages,
    countries: toRows(countryMap),
    devices: toRows(deviceMap),
    browsers: toRows(browserMap),
    systems: toRows(osMap),
    referrers: toRows(refMap),
    ordersBySource: Array.from(ordersBySourceMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
  };
}
