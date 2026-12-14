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

  const qualityBreakdown = useMemo(() => {
    const all = pvsAll ?? [];
    const b = { human: 0, suspicious: 0, bot: 0 };
    for (const p of all) b[p.quality]++;
    return b;
  }, [pvsAll]);

  const stats = useMemo(() => computeStats(pvs, paidOrders, events, sinceDate), [pvs, paidOrders, events, sinceDate]);
  const funnel = useMemo(() => computeFunnel(pvs, events, realOrders, paidOrders), [pvs, events, realOrders, paidOrders]);
  const perModel = useMemo(() => computePerModel(pvs, events, paidOrders), [pvs, events, paidOrders]);
  const landing = useMemo(() => computeLanding(pvs, events), [pvs, events]);
  const methods = useMemo(() => methodBreakdown(realOrders), [realOrders]);
  const geoQuality = useMemo(() => computeGeoQuality(pvsAll ?? []), [pvsAll]);
  const leads = useMemo(() => {
    const byType = new Map<string, number>();
    const byPage = new Map<string, number>();
    let total = 0;
    for (const e of events) {
      if (e.event_type !== "lead" && e.event_type !== "callback_request") continue;
      const label = e.event_type === "callback_request" ? "contact_callback" : (e.meta?.label ?? "onbekend");
      if (e.event_type === "callback_request" && events.some((x) => x.event_type === "lead" && x.session_id === e.session_id && x.meta?.label === "contact_callback")) continue;
      total++;
      byType.set(label, (byType.get(label) ?? 0) + 1);
      const page = e.path || "onbekend";
      byPage.set(page, (byPage.get(page) ?? 0) + 1);
    }
    const NAMES: Record<string, string> = { contact_whatsapp: "WhatsApp", contact_phone: "Bellen", contact_form: "Contactformulier", booking_visit: "Proefrit aangevraagd", contact_callback: "Terugbelverzoek" };
    const rows = (m: Map<string, number>, name?: (k: string) => string) => Array.from(m.entries()).map(([k, count]) => ({ label: name ? name(k) : k, count })).sort((a, b) => b.count - a.count).slice(0, 12);
    return { total, byType: rows(byType, (k) => NAMES[k] ?? k), byPage: rows(byPage) };
  }, [events]);
  const cartAdds = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of events) {
      if (e.event_type !== "add_to_cart" || !e.product_slug) continue;
      counts.set(e.product_slug, (counts.get(e.product_slug) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([slug, count]) => ({
        label: slug
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()),
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [events]);

  return (
    <div className="p-6 lg:p-10 max-w-7xl">
      <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-semibold">Statistieken</h1>
          <p className="text-sm text-foreground/60 mt-1">
            Cookieloze, privacy-vriendelijke webstatistieken — met automatische bot- en kwaliteitsdetectie.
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

      {/* Quality banner */}
      <div className="rounded-xl border border-border bg-card p-4 mb-6 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-emerald-500" />
          <span className="text-sm"><b>{qualityBreakdown.human.toLocaleString("nl-NL")}</b> menselijk</span>
        </div>
        <div className="flex items-center gap-2">
          <AlertTriangle className="size-4 text-amber-500" />
          <span className="text-sm"><b>{qualityBreakdown.suspicious.toLocaleString("nl-NL")}</b> verdacht</span>
        </div>
        <div className="flex items-center gap-2">
          <Bot className="size-4 text-foreground/50" />
          <span className="text-sm"><b>{qualityBreakdown.bot.toLocaleString("nl-NL")}</b> bots/crawlers</span>
        </div>
        <div className="flex items-center gap-2">
          <Bot className="size-4 text-foreground/50" />
          <span className="text-sm" title="Eén pagina, geen verwijzing, desktop, van buiten NL/BE/DE/LU"><b>{botSessions.size.toLocaleString("nl-NL")}</b> sessies waarschijnlijk bot (buitenland, 1 pagina)</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <label className="text-xs text-foreground/60">Toon ook bots & verdacht verkeer</label>
          <button
            onClick={() => setShowBots(!showBots)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${showBots ? "bg-brand" : "bg-border"}`}
          >
            <span className={`inline-block size-4 rounded-full bg-white transition ${showBots ? "translate-x-4" : "translate-x-0.5"}`} />
          </button>
        </div>
      </div>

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
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Kpi icon={Users} label="Unieke bezoekers" value={stats.uniqueVisitors.toLocaleString("nl-NL")} />
            <Kpi icon={Activity} label="Sessies" value={stats.sessions.toLocaleString("nl-NL")} />
            <Kpi icon={FileText} label="Paginaweergaven" value={stats.pageviews.toLocaleString("nl-NL")} />
            <Kpi icon={ShoppingBag} label="Betaalde bestellingen" value={stats.orderCount.toLocaleString("nl-NL")} sub={`€ ${stats.revenue.toLocaleString("nl-NL")}`} />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Kpi icon={MousePointerClick} label="Conversieratio" value={`${stats.conversionRate.toFixed(2)}%`} sub={`${stats.orderCount}/${stats.uniqueVisitors || 0} bezoekers`} />
            <Kpi icon={TrendingDown} label="Bounce rate" value={`${stats.bounceRate.toFixed(1)}%`} sub="Sessies met 1 pagina" />
            <Kpi icon={Clock} label="Gem. sessieduur" value={formatDuration(stats.avgSessionDuration)} />
            <Kpi icon={Layers} label="Pagina's per sessie" value={stats.pagesPerSession.toFixed(2)} />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Kpi icon={Repeat} label="Terugkerende bezoekers" value={`${stats.returningPct.toFixed(0)}%`} sub={`${stats.returning} van ${stats.uniqueVisitors}`} />
            <Kpi icon={Users} label="Nieuwe bezoekers" value={`${(100 - stats.returningPct).toFixed(0)}%`} sub={`${stats.uniqueVisitors - stats.returning} nieuw`} />
            <Kpi icon={ShoppingBag} label="Add-to-cart events" value={funnel.addToCart.toLocaleString("nl-NL")} />
            <Kpi icon={MousePointerClick} label="Checkout gestart" value={funnel.checkoutStart.toLocaleString("nl-NL")} />
          </div>

          <Section title="Per model" icon={ShoppingBag}>
            <ModelTable rows={perModel} />
          </Section>

          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="Landingspagina's: waar komen leads vandaan?" icon={FileText}>
              <LeadTable rows={landing.pages} first="Eerste pagina" />
            </Section>
            <Section title="Bronnen: welk verkeer levert leads op?" icon={Compass}>
              <LeadTable rows={landing.sources} first="Bron" />
            </Section>
          </div>

          <Section title="Betaalmethodes: waar haken klanten af?" icon={MousePointerClick}>
            <MethodTable rows={methods} />
          </Section>

          <Section title={`Leads: WhatsApp, bellen en formulieren (${leads.total})`} icon={Users}>
            <div className="grid lg:grid-cols-2 gap-6">
              <BarList rows={leads.byType} unit="leads" empty="Nog geen leads gemeten in deze periode (meting loopt sinds de overstap naar Vercel)." />
              <BarList rows={leads.byPage} unit="leads" empty="Nog geen leads per pagina." />
            </div>
          </Section>

          {/* Funnel */}
          <Section title="Conversiefunnel" icon={MousePointerClick}>
            <FunnelView funnel={funnel} />
          </Section>

          <Section title="Bezoekers per dag" icon={Activity}>
            <DailyChart data={stats.daily} />
          </Section>

          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="Toegevoegd aan winkelwagen" icon={ShoppingBag}>
              <BarList rows={cartAdds} unit="toevoegingen" empty="Nog niemand heeft iets in de winkelwagen gelegd in deze periode." />
            </Section>
            <Section title="Verkeersbronnen" icon={Compass}>
              <BarList rows={stats.sources} unit="bezoekers" />
            </Section>
            <Section title="Top pagina's" icon={FileText}>
              <BarList rows={stats.pages} unit="weergaven" />
            </Section>
            <Section title="Geografische herkomst" icon={Globe}>
              <BarList rows={stats.countries.map((c) => ({ ...c, label: `${flag(c.label)} ${countryName(c.label)}` }))} unit="bezoekers" />
            </Section>
            <Section title="Geografische verkeerskwaliteit" icon={ShieldCheck}>
              <GeoQualityList rows={geoQuality} />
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
            <Section title="Verwijzende sites" icon={Globe}>
              <BarList rows={stats.referrers} unit="bezoekers" empty="Nog geen externe verwijzers gezien." />
            </Section>
          </div>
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

function GeoQualityList({ rows }: { rows: { country: string; human: number; bot: number; suspicious: number }[] }) {
  if (!rows.length) return <p className="text-sm text-foreground/50">Geen data.</p>;
  return (
    <ul className="space-y-2">
      {rows.slice(0, 12).map((r) => {
        const tot = r.human + r.bot + r.suspicious;
        const humanPct = (r.human / tot) * 100;
        const target = NL_TARGET.has(r.country);
        return (
          <li key={r.country} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              {flag(r.country)} {countryName(r.country)}
              {!target && r.human === 0 && tot > 5 && (
                <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600">vermoedelijk bot</span>
              )}
            </span>
            <span className="flex items-center gap-2 tabular-nums text-xs">
              <span className="text-emerald-500">{r.human}m</span>
              <span className="text-amber-500">{r.suspicious}v</span>
              <span className="text-foreground/50">{r.bot}b</span>
              <span className="text-foreground/40 ml-1">({humanPct.toFixed(0)}% mens)</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function FunnelView({ funnel }: { funnel: ReturnType<typeof computeFunnel> }) {
  const steps = [
    { label: "Bezoekers", count: funnel.visitors, color: "bg-brand/30" },
    { label: "Product bekeken", count: funnel.productView, color: "bg-brand/40" },
    { label: "Contact opgenomen of in winkelwagen", count: funnel.engaged, color: "bg-brand/55" },
    { label: "Checkout gestart", count: funnel.checkoutStart, color: "bg-brand/65" },
    { label: "Bestelling geplaatst (ook afgebroken)", count: funnel.checkoutComplete, color: "bg-brand/80" },
    { label: "Betaald of goedgekeurd", count: funnel.paid, color: "bg-brand" },
  ];
  const max = Math.max(1, ...steps.map((s) => s.count));
  return (
    <div className="space-y-3">
      {steps.map((s, i) => {
        const pct = (s.count / max) * 100;
        const prev = i > 0 ? steps[i - 1].count : null;
        const drop = prev && prev > 0 ? ((1 - s.count / prev) * 100) : null;
        const conv = prev && prev > 0 ? ((s.count / prev) * 100) : null;
        return (
          <div key={s.label}>
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="font-medium">{s.label}</span>
              <span className="tabular-nums">
                {s.count.toLocaleString("nl-NL")}
                {conv !== null && (
                  <span className={`ml-2 text-xs ${drop! > 70 ? "text-rose-500" : "text-foreground/50"}`}>
                    {conv.toFixed(1)}% conversie
                  </span>
                )}
              </span>
            </div>
            <div className="h-8 rounded-md bg-border/30 overflow-hidden">
              <div className={`h-full ${s.color} transition-all`} style={{ width: `${Math.max(pct, 2)}%` }} />
            </div>
          </div>
        );
      })}
      <p className="text-xs text-foreground/50 pt-2">
        Totale conversie (bezoeker → betaald): <b>{funnel.visitors ? ((funnel.paid / funnel.visitors) * 100).toFixed(2) : "0.00"}%</b>
        {" · "}bezoeker → contact of winkelwagen: <b>{funnel.visitors ? ((funnel.engaged / funnel.visitors) * 100).toFixed(1) : "0.0"}%</b>
      </p>
    </div>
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

function computeFunnel(pvs: PV[], events: Ev[], orders: Order[], paid: Order[]) {
  const visitors = new Set(pvs.map((p) => p.visitor_id));
  const productViewers = new Set<string>();
  const cartAdders = new Set<string>();
  const checkoutStarters = new Set<string>();
  const checkoutCompleters = new Set<string>();
  const engaged = new Set<string>();
  for (const e of events) {
    if (e.event_type === "lead" || e.event_type === "callback_request" || e.event_type === "add_to_cart") engaged.add(e.visitor_id);
    if (e.event_type === "product_view") productViewers.add(e.visitor_id);
    else if (e.event_type === "add_to_cart") cartAdders.add(e.visitor_id);
    else if (e.event_type === "checkout_start") checkoutStarters.add(e.visitor_id);
    else if (e.event_type === "checkout_complete") checkoutCompleters.add(e.visitor_id);
  }
  // Fallback for product views derived from path
  for (const p of pvs) {
    if (p.path.startsWith("/e-crossers/") && p.path.length > "/e-crossers/".length) productViewers.add(p.visitor_id);
  }
  return {
    visitors: visitors.size,
    productView: productViewers.size,
    addToCart: cartAdders.size,
    checkoutStart: checkoutStarters.size,
    engaged: engaged.size,
    // Orders trump explicit tracking events
    checkoutComplete: Math.max(checkoutCompleters.size, orders.length),
    paid: paid.length,
  };
}

function computeGeoQuality(pvsAll: PV[]) {
  const m = new Map<string, { country: string; human: Set<string>; bot: Set<string>; suspicious: Set<string> }>();
  for (const p of pvsAll) {
    if (!p.country) continue;
    if (!m.has(p.country)) m.set(p.country, { country: p.country, human: new Set(), bot: new Set(), suspicious: new Set() });
    const e = m.get(p.country)!;
    if (p.quality === "human") e.human.add(p.visitor_id);
    else if (p.quality === "bot") e.bot.add(p.visitor_id);
    else e.suspicious.add(p.visitor_id);
  }
  return Array.from(m.values())
    .map((e) => ({ country: e.country, human: e.human.size, bot: e.bot.size, suspicious: e.suspicious.size }))
    .sort((a, b) => (b.human + b.bot + b.suspicious) - (a.human + a.bot + a.suspicious));
}


type ModelRow = { slug: string; views: number; leads: number; carts: number; sold: number };

/** Per model: unique viewers, leads started on its page, cart adds and units sold. */
function computePerModel(pvs: PV[], events: Ev[], paid: Order[]): ModelRow[] {
  const m = new Map<string, { views: Set<string>; leads: number; carts: number; sold: number }>();
  const get = (slug: string) => { let e = m.get(slug); if (!e) { e = { views: new Set(), leads: 0, carts: 0, sold: 0 }; m.set(slug, e); } return e; };
  const slugOf = (path?: string | null) => (path ?? "").match(/^\/e-crossers\/([^/?#]+)/)?.[1];
  for (const p of pvs) { const s = slugOf(p.path); if (s) get(s).views.add(p.visitor_id); }
  for (const e of events) {
    if (e.event_type === "product_view" && e.product_slug) get(e.product_slug).views.add(e.visitor_id);
    else if (e.event_type === "add_to_cart" && e.product_slug) get(e.product_slug).carts++;
    else if (e.event_type === "lead" || e.event_type === "callback_request") { const s = slugOf(e.path); if (s) get(s).leads++; }
  }
  for (const o of paid) for (const it of itemsOf(o)) if (it.slug && m.has(it.slug) && !it.options?.reservation) get(it.slug).sold += qtyOf(it);
  return [...m.entries()].map(([slug, e]) => ({ slug, views: e.views.size, leads: e.leads, carts: e.carts, sold: e.sold }))
    .sort((a, b) => b.views - a.views).slice(0, 25);
}

type LeadRow = { label: string; sessions: number; leads: number };

/** Sessions per first page and per source, with how many of those sessions produced a lead. */
function computeLanding(pvs: PV[], events: Ev[]) {
  const leadSessions = new Set(events.filter((e) => e.event_type === "lead" || e.event_type === "callback_request").map((e) => e.session_id));
  const first = new Map<string, PV>();
  for (const p of [...pvs].sort((a, b) => a.created_at.localeCompare(b.created_at))) if (!first.has(p.session_id)) first.set(p.session_id, p);
  const pages = new Map<string, LeadRow>();
  const sources = new Map<string, LeadRow>();
  const add = (map: Map<string, LeadRow>, key: string, lead: boolean) => {
    const r = map.get(key) ?? { label: key, sessions: 0, leads: 0 };
    r.sessions++;
    if (lead) r.leads++;
    map.set(key, r);
  };
  for (const [sid, p] of first) {
    add(pages, p.path, leadSessions.has(sid));
    add(sources, p.source ?? "Onbekend", leadSessions.has(sid));
  }
  const sort = (m: Map<string, LeadRow>) => [...m.values()].sort((a, b) => b.leads - a.leads || b.sessions - a.sessions).slice(0, 15);
  return { pages: sort(pages), sources: sort(sources) };
}

const pct = (a: number, b: number) => (b > 0 ? `${((a / b) * 100).toFixed(1)}%` : "—");
const nameOf = (slug: string) => slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

function ModelTable({ rows }: { rows: ModelRow[] }) {
  if (!rows.length) return <p className="text-sm text-foreground/50">Nog geen modelpagina's bekeken in deze periode.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase tracking-wide text-foreground/60">
          <tr><th className="py-2 pr-4">Model</th><th className="py-2 pr-4 text-right">Bekeken</th><th className="py-2 pr-4 text-right">Leads</th><th className="py-2 pr-4 text-right">Winkelwagen</th><th className="py-2 pr-4 text-right">Verkocht</th><th className="py-2 text-right">Bekeken → lead</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.slug} className="border-t border-border">
              <td className="py-2 pr-4"><a className="hover:underline" href={`/e-crossers/${r.slug}`} target="_blank" rel="noopener noreferrer">{nameOf(r.slug)}</a></td>
              <td className="py-2 pr-4 text-right tabular-nums">{r.views}</td>
              <td className="py-2 pr-4 text-right tabular-nums">{r.leads}</td>
              <td className="py-2 pr-4 text-right tabular-nums">{r.carts}</td>
              <td className="py-2 pr-4 text-right tabular-nums">{r.sold}</td>
              <td className={`py-2 text-right tabular-nums ${r.views >= 30 && r.leads + r.carts === 0 ? "text-rose-500" : ""}`}>{pct(r.leads, r.views)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-foreground/50 pt-2">Rood: veel bekeken maar geen enkele lead of winkelwagen. Kijk daar naar prijs, foto's en tekst.</p>
    </div>
  );
}

function LeadTable({ rows, first }: { rows: LeadRow[]; first: string }) {
  if (!rows.length) return <p className="text-sm text-foreground/50">Geen data in deze periode.</p>;
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-xs uppercase tracking-wide text-foreground/60">
        <tr><th className="py-2 pr-4">{first}</th><th className="py-2 pr-4 text-right">Sessies</th><th className="py-2 pr-4 text-right">Met lead</th><th className="py-2 text-right">%</th></tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className="border-t border-border">
            <td className="py-2 pr-4 truncate max-w-[260px]" title={r.label}>{r.label}</td>
            <td className="py-2 pr-4 text-right tabular-nums">{r.sessions}</td>
            <td className="py-2 pr-4 text-right tabular-nums">{r.leads}</td>
            <td className="py-2 text-right tabular-nums">{pct(r.leads, r.sessions)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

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
