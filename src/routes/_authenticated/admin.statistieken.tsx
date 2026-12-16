import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Activity, Users, Globe, FileText, Smartphone, Compass, ShoppingBag, RefreshCw,
  Bot, ShieldCheck, MousePointerClick, TrendingDown, Repeat, Clock, Layers, AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

export const Route = createFileRoute("/_authenticated/admin/statistieken")({
  component: Statistieken,
});

type Range = "today" | "7d" | "30d" | "90d";
type Quality = "human" | "suspicious" | "bot";
type PV = {
  visitor_id: string;
  session_id: string;
  path: string;
  source: string | null;
  country: string | null;
  device: string | null;
  browser: string | null;
  os: string | null;
  referrer: string | null;
  quality: Quality;
  quality_reason: string | null;
  created_at: string;
};
type Order = AdminOrder & { total: number };
type Ev = {
  visitor_id: string;
  session_id: string;
  event_type: string;
  path?: string | null;
  meta?: { label?: string } | null;
  product_slug: string | null;
  value: number | null;
  quality: Quality;
  created_at: string;
};

import { type AdminOrder, isSale, isAuthorized, likelyBotSessions, methodBreakdown, itemsOf, qtyOf } from "@/lib/admin-metrics";
import { methodLabel } from "@/lib/payment-methods";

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
  CH: "Zwitserland", CZ: "Tsjechië", JP: "Japan", BR: "Brazilië", AU: "Australië",
  IN: "India", CN: "China", RU: "Rusland", UA: "Oekraïne",
};
const countryName = (c: string) => COUNTRY_NAMES[c] ?? c;
const flag = (c: string) =>
  c.length === 2
    ? String.fromCodePoint(...[...c.toUpperCase()].map((x) => 0x1f1a5 + x.charCodeAt(0)))
    : "🌐";

const NL_TARGET = new Set(["NL", "BE", "DE", "LU"]);

function Statistieken() {
  const [range, setRange] = useState<Range>("30d");
  const [showBots, setShowBots] = useState(false);
  const [pvsAll, setPvsAll] = useState<PV[] | null>(null);
  const [eventsAll, setEventsAll] = useState<Ev[] | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [liveCount, setLiveCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  const sinceDate = useMemo(() => {
    const days = RANGES.find((r) => r.id === range)!.days;
    if (range === "today") {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      return d;
    }
    // Start at midnight `days-1` days ago so a 7-day window shows 7 full day buckets
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (days - 1));
    return d;
  }, [range]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const since = sinceDate.toISOString();

    async function fetchAll<T>(
      build: (from: number, to: number) => PromiseLike<{ data: unknown[] | null }>,
    ): Promise<T[]> {
      const PAGE = 1000;
      const out: T[] = [];
      for (let from = 0; from < 200000; from += PAGE) {
        const { data } = await build(from, from + PAGE - 1);
        const rows = (data ?? []) as T[];
        out.push(...rows);
        if (rows.length < PAGE) break;
      }
      return out;
    }

    Promise.all([
      fetchAll<PV>((from, to) =>
        supabase.from("page_views")
          .select("visitor_id,session_id,path,source,country,device,browser,os,referrer,quality,quality_reason,created_at")
          .gte("created_at", since).order("created_at", { ascending: true }).range(from, to) as unknown as PromiseLike<{ data: unknown[] | null }>,
      ),
      fetchAll<Ev>((from, to) =>
        supabase.from("analytics_events")
          .select("visitor_id,session_id,event_type,path,meta,product_slug,value,quality,created_at")
          .gte("created_at", since).order("created_at", { ascending: true }).range(from, to) as unknown as PromiseLike<{ data: unknown[] | null }>,
      ),
      supabase.from("orders").select("id,total,created_at,status,payment_status,paid_at,payment_method,mollie_payment_id,is_test,items").gte("created_at", since),
    ]).then(([pv, ev, ord]) => {
      if (!alive) return;
      setPvsAll(pv);
      setEventsAll(ev);
      setOrders((ord.data ?? []).map((o) => ({ ...(o as Order), total: Number((o as Order).total) })));
      setLoading(false);
    });
    return () => { alive = false; };
  }, [sinceDate, refreshTick]);

  useEffect(() => {
    let alive = true;
    async function load() {
      const since = new Date(Date.now() - 5 * 60_000).toISOString();
      const { data } = await supabase.from("page_views")
        .select("visitor_id").eq("quality", "human").gte("created_at", since);
      if (!alive) return;
      const unique = new Set((data ?? []).map((d: { visitor_id: string }) => d.visitor_id));
      setLiveCount(unique.size);
    }
    load();
    const t = setInterval(load, 15000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  // Bot filter: the user-agent check at ingestion, plus one-page direct desktop visits from outside NL/BE/DE/LU.
  const botSessions = useMemo(() => likelyBotSessions((pvsAll ?? []).filter((p) => p.quality === "human")), [pvsAll]);
  const pvs = useMemo(
    () => (pvsAll ?? []).filter((p) => showBots ? true : p.quality === "human" && !botSessions.has(p.session_id)),
    [pvsAll, showBots, botSessions],
  );
  const events = useMemo(
    () => (eventsAll ?? []).filter((e) => showBots ? true : e.quality === "human" && !botSessions.has(e.session_id)),
    [eventsAll, showBots, botSessions],
  );
  const realOrders = useMemo(() => (orders ?? []).filter((o) => !o.is_test), [orders]);
  const paidOrders = useMemo(() => realOrders.filter((o) => isSale(o) || isAuthorized(o)), [realOrders]);

  const stats = useMemo(() => computeStats(pvs, paidOrders, events, sinceDate), [pvs, paidOrders, events, sinceDate]);
  const perModel = useMemo(() => computePerModel(pvs, events, paidOrders), [pvs, events, paidOrders]);
  const methods = useMemo(() => methodBreakdown(realOrders), [realOrders]);
  const cartCount = useMemo(() => events.filter((e) => e.event_type === "add_to_cart").length, [events]);
  const filtered = (pvsAll ?? []).length - pvs.length;

  return (
    <div className="p-6 lg:p-8 max-w-6xl space-y-5">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-semibold mr-auto">Statistieken</h1>
        <span className="flex items-center gap-2 text-sm text-foreground/70">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          <b>{liveCount}</b> nu op de site
        </span>
        <div className="flex gap-1">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className={`px-3 h-8 rounded-md text-sm transition ${range === r.id ? "bg-brand text-brand-foreground" : "bg-card border border-border hover:border-brand/50"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={() => setRefreshTick((t) => t + 1)} aria-label="Ververs">
          <RefreshCw className="size-3.5" />
        </Button>
      </header>

      {loading ? (
        <div className="text-foreground/60">Laden…</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Kpi icon={Users} label="Bezoekers" value={stats.uniqueVisitors.toLocaleString("nl-NL")} sub={`${stats.pageviews.toLocaleString("nl-NL")} pagina's bekeken`} />
            <Kpi icon={ShoppingBag} label="Verkopen" value={stats.orderCount.toLocaleString("nl-NL")} sub={`€ ${stats.revenue.toLocaleString("nl-NL")} ontvangen`} />
            <Kpi icon={MousePointerClick} label="Conversie" value={`${stats.conversionRate.toFixed(2)}%`} sub="bezoekers die betaalden" />
            <Kpi icon={ShoppingBag} label="In winkelwagen" value={cartCount.toLocaleString("nl-NL")} sub="keer iets toegevoegd" />
          </div>

          <Section title="Bezoekers per dag" icon={Activity}>
            <DailyChart data={stats.daily} />
          </Section>

          <Section title="Per model" icon={ShoppingBag}>
            <ModelTable rows={perModel} />
          </Section>

          <div className="grid lg:grid-cols-2 gap-5">
            <Section title="Waar komen bezoekers vandaan" icon={Compass}>
              <BarList rows={stats.sources} unit="bezoekers" />
            </Section>
            <Section title="Meest bekeken pagina's" icon={FileText}>
              <BarList rows={stats.pages.slice(0, 8)} unit="weergaven" />
            </Section>
            <Section title="Mobiel of computer" icon={Smartphone}>
              <BarList rows={stats.devices} unit="bezoekers" />
            </Section>
            <Section title="Betaalmethodes" icon={MousePointerClick}>
              <MethodTable rows={methods} />
            </Section>
          </div>

          {!showBots && filtered > 0 && (
            <p className="text-xs text-foreground/50">
              {filtered.toLocaleString("nl-NL")} weergaven van bots en nepverkeer zijn weggelaten.{" "}
              <button className="underline" onClick={() => setShowBots(true)}>Toch meetellen</button>
            </p>
          )}
          {showBots && (
            <p className="text-xs text-foreground/50">
              Bots en nepverkeer tellen nu mee. <button className="underline" onClick={() => setShowBots(false)}>Weglaten</button>
            </p>
          )}
        </>
      )}
    </div>
  );
}

function Kpi({ icon: Icon, label, value, sub }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; sub?: string }) {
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

function Section({ title, icon: Icon, children }: { title: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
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
  const chartData = data.map((d) => ({
    ...d,
    label: new Date(d.date).toLocaleDateString("nl-NL", { day: "numeric", month: "short" }),
  }));
  return (
    <ChartContainer
      config={{
        visitors: { label: "Bezoekers", color: "hsl(var(--brand))" },
        pageviews: { label: "Paginaweergaven", color: "hsl(var(--brand) / 0.4)" },
      }}
      className="h-64 w-full aspect-auto"
    >
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border/40" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} interval="preserveStartEnd" />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} allowDecimals={false} width={32} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="pageviews" fill="var(--color-pageviews)" radius={[3, 3, 0, 0]} />
        <Bar dataKey="visitors" fill="var(--color-visitors)" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}

function formatDuration(seconds: number) {
  if (!seconds || !isFinite(seconds)) return "0s";
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${s}s`;
}

function computeStats(pvs: PV[], orders: Order[], _events: Ev[], sinceDate?: Date) {
  const visitors = new Set<string>();
  const sessions = new Map<string, { count: number; firstTs: number; lastTs: number }>();
  const pageMap = new Map<string, number>();
  const sourceMap = new Map<string, Set<string>>();
  const countryMap = new Map<string, Set<string>>();
  const deviceMap = new Map<string, Set<string>>();
  const browserMap = new Map<string, Set<string>>();
  const osMap = new Map<string, Set<string>>();
  const refMap = new Map<string, Set<string>>();
  const dailyMap = new Map<string, { v: Set<string>; pv: number }>();
  const visitorFirstSeen = new Map<string, string>();

  const sorted = [...pvs].sort((a, b) => a.created_at.localeCompare(b.created_at));
  for (const p of sorted) {
    visitors.add(p.visitor_id);
    const ts = new Date(p.created_at).getTime();
    const sess = sessions.get(p.session_id);
    if (sess) {
      sess.count++;
      sess.lastTs = ts;
    } else {
      sessions.set(p.session_id, { count: 1, firstTs: ts, lastTs: ts });
    }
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

    // Referrer hostname tracking (excl. self)
    if (p.referrer) {
      try {
        const host = new URL(p.referrer).hostname.toLowerCase();
        if (!host.endsWith("ewaves.nl") && !host.endsWith("lovable.app")) {
          addUniq(refMap, host);
        }
      } catch { /* ignore */ }
    }

    if (!visitorFirstSeen.has(p.visitor_id)) visitorFirstSeen.set(p.visitor_id, p.created_at);
  }

  // Returning visitors: more than one session
  const visitorSessions = new Map<string, Set<string>>();
  for (const p of sorted) {
    if (!visitorSessions.has(p.visitor_id)) visitorSessions.set(p.visitor_id, new Set());
    visitorSessions.get(p.visitor_id)!.add(p.session_id);
  }
  let returning = 0;
  for (const s of visitorSessions.values()) if (s.size > 1) returning++;

  // Bounce: sessions with only 1 pageview
  let bouncedSessions = 0;
  let totalDuration = 0;
  let durationSamples = 0;
  for (const s of sessions.values()) {
    if (s.count === 1) bouncedSessions++;
    const d = (s.lastTs - s.firstTs) / 1000;
    if (d > 0 && d < 3600) { totalDuration += d; durationSamples++; }
  }

  const toRows = (m: Map<string, Set<string>>): Row[] =>
    Array.from(m.entries()).map(([label, set]) => ({ label, count: set.size })).sort((a, b) => b.count - a.count);

  const pages: Row[] = Array.from(pageMap.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  const days: { date: string; visitors: number; pageviews: number }[] = [];
  const start = sinceDate ? new Date(sinceDate) : (sorted.length ? new Date(sorted[0].created_at) : null);
  if (start) {
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().slice(0, 10);
      const v = dailyMap.get(key);
      days.push({ date: key, visitors: v?.v.size ?? 0, pageviews: v?.pv ?? 0 });
    }
  }

  const uniqueVisitors = visitors.size;
  const sessionCount = sessions.size;
  return {
    uniqueVisitors,
    sessions: sessionCount,
    pageviews: pvs.length,
    orderCount: orders.length,
    revenue: orders.reduce((s, o) => s + o.total, 0),
    conversionRate: uniqueVisitors ? (orders.length / uniqueVisitors) * 100 : 0,
    bounceRate: sessionCount ? (bouncedSessions / sessionCount) * 100 : 0,
    avgSessionDuration: durationSamples ? totalDuration / durationSamples : 0,
    pagesPerSession: sessionCount ? pvs.length / sessionCount : 0,
    returning,
    returningPct: uniqueVisitors ? (returning / uniqueVisitors) * 100 : 0,
    daily: days,
    sources: toRows(sourceMap),
    pages,
    countries: toRows(countryMap),
    devices: toRows(deviceMap),
    browsers: toRows(browserMap),
    systems: toRows(osMap),
    referrers: toRows(refMap),
  };
}

type ModelRow = { slug: string; views: number; carts: number; sold: number };

/** Per model: unique viewers of its page, cart adds and units sold. */
function computePerModel(pvs: PV[], events: Ev[], paid: Order[]): ModelRow[] {
  const m = new Map<string, { views: Set<string>; carts: number; sold: number }>();
  const get = (slug: string) => { let e = m.get(slug); if (!e) { e = { views: new Set(), carts: 0, sold: 0 }; m.set(slug, e); } return e; };
  const slugOf = (path?: string | null) => (path ?? "").match(/^\/e-crossers\/([^/?#]+)/)?.[1];
  for (const p of pvs) { const s = slugOf(p.path); if (s) get(s).views.add(p.visitor_id); }
  for (const e of events) {
    if (e.event_type === "product_view" && e.product_slug) get(e.product_slug).views.add(e.visitor_id);
    else if (e.event_type === "add_to_cart" && e.product_slug) get(e.product_slug).carts++;
  }
  for (const o of paid) for (const it of itemsOf(o)) if (it.slug && !it.options?.reservation) get(it.slug).sold += qtyOf(it);
  return [...m.entries()].map(([slug, e]) => ({ slug, views: e.views.size, carts: e.carts, sold: e.sold }))
    .filter((r) => r.views > 0 || r.sold > 0).sort((a, b) => b.sold - a.sold || b.views - a.views).slice(0, 12);
}

function ModelTable({ rows }: { rows: ModelRow[] }) {
  if (rows.length === 0) return <p className="text-sm text-foreground/60">Nog geen modelpagina's bekeken in deze periode.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-foreground/60">
          <tr><th className="py-1.5 pr-4">Model</th><th className="py-1.5 pr-4 text-right">Bekeken</th><th className="py-1.5 pr-4 text-right">In winkelwagen</th><th className="py-1.5 text-right">Verkocht</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.slug} className="border-t border-border">
              <td className="py-1.5 pr-4">{r.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</td>
              <td className="py-1.5 pr-4 text-right tabular-nums">{r.views}</td>
              <td className="py-1.5 pr-4 text-right tabular-nums">{r.carts}</td>
              <td className="py-1.5 text-right tabular-nums font-semibold">{r.sold}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : "–");

function MethodTable({ rows }: { rows: ReturnType<typeof methodBreakdown> }) {
  if (!rows.length) return <p className="text-sm text-foreground/50">Nog geen bestellingen in deze periode.</p>;
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-xs uppercase tracking-wide text-foreground/60">
        <tr><th className="py-2 pr-4">Methode</th><th className="py-2 pr-4 text-right">Gestart</th><th className="py-2 pr-4 text-right">Betaald/goedgekeurd</th><th className="py-2 pr-4 text-right">Afgebroken</th><th className="py-2 text-right">Slaagt</th></tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.method} className="border-t border-border">
            <td className="py-2 pr-4">{methodLabel(r.method)}</td>
            <td className="py-2 pr-4 text-right tabular-nums">{r.started}</td>
            <td className="py-2 pr-4 text-right tabular-nums">{r.paid}</td>
            <td className="py-2 pr-4 text-right tabular-nums">{r.failed}</td>
            <td className={`py-2 text-right tabular-nums ${r.started >= 3 && r.paid / r.started < 0.3 ? "text-rose-500" : ""}`}>{pct(r.paid, r.started)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
