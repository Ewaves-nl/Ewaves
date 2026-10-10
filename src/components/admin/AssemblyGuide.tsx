import { useMemo, useState } from "react";
import { BookOpen, Search, ExternalLink, ShieldCheck, AlertTriangle, ListChecks, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { assemblyChecks, inspectionPoints, matchReference, type AssemblyReference } from "@/lib/assembly";

type Bike = { name: string; brand: string; slug: string };

export function AssemblyGuide({ bikes, references }: { bikes: Bike[]; references: AssemblyReference[] }) {
  const [brand, setBrand] = useState("79Bike");
  const [model, setModel] = useState("");
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");
  const [tab, setTab] = useState("torques");
  const [checked, setChecked] = useState<string[]>([]);
  const allBikes = useMemo(() => {
    const result = [...bikes];
    for (const reference of references) {
      if (!result.some((bike) => bike.brand === reference.brand && bike.name === reference.model)) {
        result.push({ brand: reference.brand, name: reference.model, slug: `reference-${reference.brand}-${reference.model}` });
      }
    }
    return result;
  }, [bikes, references]);
  const brands = [...new Set(allBikes.map((bike) => bike.brand))].sort();
  const brandBikes = allBikes.filter((bike) => bike.brand === brand);
  const selected = brandBikes.find((bike) => bike.slug === model) ?? brandBikes[0];
  const reference = selected ? matchReference(selected.brand, selected.name, references) : undefined;
  const specs = reference?.specs ?? [];
  const groups = [...new Set([...inspectionPoints.map((point) => point.group), ...specs.map((spec) => spec.group)])];
  const query = search.trim().toLocaleLowerCase("nl");
  const rows = specs.filter((spec) => (group === "all" || spec.group === group) && `${spec.component} ${spec.group} ${spec.condition}`.toLocaleLowerCase("nl").includes(query));
  const missing = inspectionPoints.filter((point) =>
    !specs.some((spec) => spec.component === point.component) &&
    (group === "all" || point.group === group) &&
    `${point.component} ${point.group}`.toLocaleLowerCase("nl").includes(query),
  );

  function resetSelection() { setSearch(""); setGroup("all"); setChecked([]); }

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-8 space-y-6">
      <header className="flex items-start gap-3">
        <BookOpen className="size-7 shrink-0 text-brand mt-1" />
        <div><h1 className="font-display text-3xl font-semibold tracking-normal">Montage Uitleg</h1><p className="text-sm text-muted-foreground mt-1">Werkplaatsreferentie · aanhaalmomenten & montagecontrole</p></div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 border-y border-border py-5">
        <div className="space-y-2"><Label htmlFor="assembly-brand">Merk</Label>
          <Select value={brand} onValueChange={(value) => { setBrand(value); setModel(""); resetSelection(); }}>
            <SelectTrigger id="assembly-brand" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>{brands.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2"><Label htmlFor="assembly-model">Model / uitvoering</Label>
          <Select value={selected?.slug ?? ""} onValueChange={(value) => { setModel(value); resetSelection(); }}>
            <SelectTrigger id="assembly-model" className="w-full"><SelectValue placeholder="Selecteer een model" /></SelectTrigger>
            <SelectContent>{brandBikes.map((bike) => <SelectItem key={bike.slug} value={bike.slug}>{bike.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      <div role="note" className="flex items-start gap-3 border-l-2 border-brand pl-4 text-sm">
        <AlertTriangle className="size-5 shrink-0 text-brand" />
        <div><p className="font-medium">Geen schattingen voor veiligheidskritische bouten.</p><p className="text-muted-foreground mt-1">Controleer altijd bouwjaar, uitvoering en gemonteerde onderdelen. ‘Niet geverifieerd’ is géén montagevoorschrift. Gebruik geen Nm-waarde van een ander model. Smering en borgmiddel uitsluitend volgens de genoemde bron.</p></div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border pb-4" role="tablist" aria-label="Montageoverzicht">
        <Button role="tab" aria-selected={tab === "torques"} variant={tab === "torques" ? "default" : "outline"} onClick={() => setTab("torques")}><Wrench className="size-4" /> Nm-overzicht</Button>
        {reference?.instructions?.length ? <Button role="tab" aria-selected={tab === "instructions"} variant={tab === "instructions" ? "default" : "outline"} onClick={() => setTab("instructions")}><BookOpen className="size-4" /> Montagehandleiding NL</Button> : null}
        <Button role="tab" aria-selected={tab === "checks"} variant={tab === "checks" ? "default" : "outline"} onClick={() => setTab("checks")}><ListChecks className="size-4" /> Montage & eindcontrole</Button>
        <Button role="tab" aria-selected={tab === "sources"} variant={tab === "sources" ? "default" : "outline"} onClick={() => setTab("sources")}><BookOpen className="size-4" /> Handleidingen</Button>
      </div>

      <section aria-label={selected?.name ?? "Modelreferentie"} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-semibold tracking-normal">{selected?.name}</h2><span className="text-sm text-muted-foreground">{specs.length} bronvermelde Nm-waarden</span></div>
        {reference?.notes.map((note) => <p key={note} className="text-sm text-muted-foreground">{note}</p>)}

        {tab === "torques" && <>
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-48 flex-1"><Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Zoek bout of onderdeel" placeholder="Zoek bout, onderdeel of montagepunt…" value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" /></div>
            <Select value={group} onValueChange={setGroup}><SelectTrigger aria-label="Onderdeelgroep" className="w-full sm:w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Alle onderdelen</SelectItem>{groups.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select>
          </div>
          {!specs.length && <p className="text-sm border border-border rounded-md p-4">Voor deze exacte uitvoering zijn nog geen fabrikantwaarden geverifieerd. Vraag de juiste werkplaatshandleiding op vóór montage.</p>}
          <div className="overflow-x-auto border border-border rounded-md">
            <table className="w-full min-w-[650px] text-sm text-left">
              <thead className="bg-muted text-muted-foreground"><tr><th className="p-3">Verbinding</th><th className="p-3 w-28">Nm</th><th className="p-3">Voorwaarde / bron</th></tr></thead>
              <tbody>
                {rows.map((spec) => {
                  const source = reference?.sources.find((entry) => entry.id === spec.sourceId);
                  return <tr key={`${spec.component}-${spec.section}`} className="border-t border-border"><td className="p-3 align-top"><div className="font-medium">{spec.component}</div><div className="text-xs text-muted-foreground mt-1">{spec.group}</div></td><td className="p-3 align-top font-semibold text-brand tabular-nums">{spec.torque}</td><td className="p-3 align-top"><p>{spec.condition}</p>{source && <a className="mt-2 inline-flex items-center gap-1 text-xs text-brand underline underline-offset-4" href={source.url} target="_blank" rel="noopener noreferrer">{spec.section}<ExternalLink className="size-3" /></a>}</td></tr>;
                })}
                {missing.map((point) => <tr key={point.component} className="border-t border-border text-muted-foreground"><td className="p-3"><div>{point.component}</div><div className="text-xs mt-1">{point.group}</div></td><td className="p-3">—</td><td className="p-3 text-xs">Niet geverifieerd voor deze uitvoering · fabrikantvoorschrift nodig</td></tr>)}
                {!rows.length && !missing.length && <tr><td className="p-6 text-center text-muted-foreground" colSpan={3}>Geen montagepunten gevonden voor deze zoekopdracht.</td></tr>}
              </tbody>
            </table>
          </div>
        </>}

        {tab === "instructions" && <div className="divide-y divide-border">
          {!reference?.instructions?.length && <p className="py-4 text-sm text-muted-foreground">Voor deze uitvoering is nog geen vertaalde montagehandleiding toegevoegd.</p>}
          {reference?.instructions?.map((instruction, index) => {
            const source = reference.sources.find((entry) => entry.id === instruction.sourceId);
            return <section key={instruction.title} className="py-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2"><h3 className="font-semibold tracking-normal">{index + 1}. {instruction.title}</h3>{source && <a href={`${source.url}#page=${instruction.page}`} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 text-xs text-brand underline underline-offset-4">Origineel · p. {instruction.page}<ExternalLink className="size-3" /></a>}</div>
              <ol className="list-decimal pl-5 space-y-2 text-sm leading-relaxed">{instruction.steps.map((step) => <li key={step} className="pl-1">{step}</li>)}</ol>
            </section>;
          })}
        </div>}

        {tab === "checks" && <>
          <p className="text-sm text-muted-foreground">Algemene werkplaatscontrole, geen vervanging van de modelhandleiding. Vinkjes gelden alleen zolang deze pagina en modelselectie open blijven; dit is geen opgeslagen werkbon.</p>
          <ol className="divide-y divide-border">{assemblyChecks.map((step, index) => <li key={step.title} className="py-4 flex gap-3 items-start"><Checkbox aria-label={step.title} className="mt-1 shrink-0" checked={checked.includes(step.title)} onCheckedChange={(value) => setChecked(value === true ? [...checked, step.title] : checked.filter((title) => title !== step.title))} /><div><h3 className="font-medium text-sm tracking-normal">{index + 1}. {step.title}</h3><p className="text-sm text-muted-foreground mt-1 leading-relaxed">{step.detail}</p></div></li>)}</ol>
          <div className="flex items-center justify-between gap-3 border-t border-border pt-4"><span className="text-sm inline-flex items-center gap-2"><ShieldCheck className="size-4 text-brand" /> {checked.length} / {assemblyChecks.length} gecontroleerd</span><Button variant="outline" onClick={() => setChecked([])}>Controle wissen</Button></div>
        </>}

        {tab === "sources" && <div className="divide-y divide-border">
          {!reference?.sources.length && <p className="py-4 text-sm text-muted-foreground">Nog geen geverifieerde handleiding voor deze exacte uitvoering. Vraag de fabrikant of importeur om de juiste montage- en servicehandleiding, inclusief aanhaalmomenten.</p>}
          {reference?.sources.map((source) => <div className="py-4 space-y-2" key={source.id}><h3 className="font-medium tracking-normal">{source.title}</h3><p className="text-sm text-muted-foreground">{source.applicability}</p><Button variant="outline" asChild><a href={source.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" /> Open fabrikantdocumentatie</a></Button></div>)}
        </div>}
      </section>
    </div>
  );
}