import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_CONTENT, saveSiteContent, SiteContent } from "@/lib/site-content";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/inhoud")({
  component: ContentAdmin,
});

const ICON_OPTIONS = ["Truck", "Shield", "Wrench", "MapPin", "Zap", "Battery", "Star", "Award", "Heart", "ThumbsUp"];
const PAGES = [
  { key: "over-ons", label: "Over ons" },
  { key: "service", label: "Service & garantie" },
  { key: "werkplaats", label: "Werkplaats" },
  { key: "contact", label: "Contact" },
];

function ContentAdmin() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    supabase.from("site_settings").select("content").eq("id", 1).maybeSingle()
      .then(({ data }) => { setContent({ ...DEFAULT_CONTENT, ...((data as any)?.content ?? {}) }); setLoaded(true); });
  }, []);

  function patchHero(p: Partial<SiteContent["hero"]>) {
    setContent({ ...content, hero: { ...content.hero, ...p } });
  }
  function patchPage(key: string, p: any) {
    setContent({ ...content, pages: { ...content.pages, [key]: { ...(content.pages?.[key] ?? {}), ...p } } });
  }

  async function save() {
    try { await saveSiteContent(content); toast.success("Opgeslagen"); }
    catch (e: any) { toast.error(e.message); }
  }

  if (!loaded) return <div className="p-8 text-foreground/60">Laden...</div>;

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">Pagina-inhoud</h1>
          <p className="text-sm text-foreground/60 mt-1">Beheer de teksten op de homepage en statische pagina's.</p>
        </div>
        <Button onClick={save}>Opslaan</Button>
      </div>

      <Tabs defaultValue="hero">
        <TabsList>
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="usp">USP-strip</TabsTrigger>
          <TabsTrigger value="pages">Pagina's</TabsTrigger>
        </TabsList>

        <TabsContent value="hero" className="mt-6 space-y-4">
          <div className="rounded-lg border border-border bg-card p-5 space-y-4">
            <Field label="Eyebrow (kleine tekst boven titel)"><Input value={content.hero.eyebrow} onChange={(e) => patchHero({ eyebrow: e.target.value })} /></Field>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Titel deel 1"><Input value={content.hero.title_main} onChange={(e) => patchHero({ title_main: e.target.value })} /></Field>
              <Field label="Titel deel 2 (accent)"><Input value={content.hero.title_accent} onChange={(e) => patchHero({ title_accent: e.target.value })} /></Field>
            </div>
            <Field label="Subtitel"><Textarea rows={3} value={content.hero.subtitle} onChange={(e) => patchHero({ subtitle: e.target.value })} /></Field>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Primaire knop tekst"><Input value={content.hero.primary_cta_label} onChange={(e) => patchHero({ primary_cta_label: e.target.value })} /></Field>
              <Field label="Primaire knop link"><Input value={content.hero.primary_cta_to} onChange={(e) => patchHero({ primary_cta_to: e.target.value })} /></Field>
              <Field label="Secundaire knop tekst"><Input value={content.hero.secondary_cta_label} onChange={(e) => patchHero({ secondary_cta_label: e.target.value })} /></Field>
              <Field label="Secundaire knop link"><Input value={content.hero.secondary_cta_to} onChange={(e) => patchHero({ secondary_cta_to: e.target.value })} /></Field>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="usp" className="mt-6">
          <div className="rounded-lg border border-border bg-card p-5 space-y-3">
            <p className="text-sm text-foreground/60">USP's verschijnen onder de hero op de homepage.</p>
            {content.usps.map((u, i) => (
              <div key={i} className="flex gap-2 items-center">
                <select className="h-10 px-3 rounded-md border border-input bg-background text-sm w-36"
                  value={u.icon} onChange={(e) => {
                    const arr = [...content.usps]; arr[i] = { ...u, icon: e.target.value };
                    setContent({ ...content, usps: arr });
                  }}>
                  {ICON_OPTIONS.map(o => <option key={o}>{o}</option>)}
                </select>
                <Input className="flex-1" value={u.label} onChange={(e) => {
                  const arr = [...content.usps]; arr[i] = { ...u, label: e.target.value };
                  setContent({ ...content, usps: arr });
                }} />
                <Button variant="ghost" size="icon" onClick={() => setContent({ ...content, usps: content.usps.filter((_, x) => x !== i) })}>
                  <Trash2 className="size-4 text-red-500" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setContent({ ...content, usps: [...content.usps, { icon: "Star", label: "" }] })}>
              <Plus className="size-4 mr-2" /> USP toevoegen
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="pages" className="mt-6 space-y-4">
          {PAGES.map((p) => {
            const v = content.pages?.[p.key] ?? {};
            return (
              <div key={p.key} className="rounded-lg border border-border bg-card p-5">
                <div className="font-semibold mb-3">{p.label}</div>
                <div className="space-y-3">
                  <Field label="Titel (op de pagina)"><Input value={v.title ?? ""} onChange={(e) => patchPage(p.key, { title: e.target.value })} /></Field>
                  <Field label="Intro / lead"><Textarea rows={2} value={v.intro ?? ""} onChange={(e) => patchPage(p.key, { intro: e.target.value })} /></Field>
                  <Field label="Body (volledige tekst, markdown ondersteund)"><Textarea rows={8} value={v.body ?? ""} onChange={(e) => patchPage(p.key, { body: e.target.value })} /></Field>
                </div>
              </div>
            );
          })}
        </TabsContent>
      </Tabs>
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
