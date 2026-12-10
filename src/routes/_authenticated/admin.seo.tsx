import { useServerFn } from "@tanstack/react-start";
import { submitToSearchEngines } from "@/lib/indexnow.functions";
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

export const Route = createFileRoute("/_authenticated/admin/seo")({
  component: SeoAdmin,
});

const PAGES = [
  { key: "home", label: "Home (/)" },
  { key: "e-crossers", label: "E-Crossers (/e-crossers)" },
  { key: "occasions", label: "Occasions (/occasions)" },
  { key: "onderdelen", label: "Onderdelen (/onderdelen)" },
  { key: "accessoires", label: "Accessoires (/accessoires)" },
  { key: "werkplaats", label: "Werkplaats (/werkplaats)" },
  { key: "service", label: "Service (/service)" },
  { key: "over-ons", label: "Over ons (/over-ons)" },
  { key: "blog", label: "Blog (/blog)" },
  { key: "contact", label: "Contact (/contact)" },
];

function SeoAdmin() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    supabase.from("site_settings").select("content").eq("id", 1).maybeSingle()
      .then(({ data }) => {
        setContent({ ...DEFAULT_CONTENT, ...((data as any)?.content ?? {}) });
        setLoaded(true);
      });
  }, []);

  function patchSeo(p: Partial<SiteContent["seo"]>) {
    setContent({ ...content, seo: { ...content.seo, ...p } });
  }
  function patchPage(key: string, p: any) {
    setContent({
      ...content,
      pages: { ...content.pages, [key]: { ...(content.pages?.[key] ?? {}), ...p } },
    });
  }

  const notifySearch = useServerFn(submitToSearchEngines);
  const [sending, setSending] = useState(false);
  async function sendToSearch() {
    setSending(true);
    try {
      const r = await notifySearch({ data: {} });
      if (r.ok) toast.success(r.message); else toast.error(r.message);
    } catch { toast.error("Versturen is niet gelukt. Probeer het later opnieuw."); }
    finally { setSending(false); }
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
          <h1 className="font-display text-3xl font-semibold">SEO & meta</h1>
          <p className="text-sm text-foreground/60 mt-1">Standaardwaarden voor titel/beschrijving en per-pagina overrides.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={sending} onClick={sendToSearch} title="Meldt alle pagina's uit de sitemap bij Bing, Copilot en ChatGPT (IndexNow)">{sending ? "Versturen…" : "Stuur naar zoekmachines"}</Button>
          <Button onClick={save}>Opslaan</Button>
        </div>
      </div>

      <Tabs defaultValue="defaults">
        <TabsList>
          <TabsTrigger value="defaults">Standaardwaarden</TabsTrigger>
          <TabsTrigger value="per-pagina">Per pagina</TabsTrigger>
        </TabsList>

        <TabsContent value="defaults" className="mt-6 space-y-4">
          <div className="rounded-lg border border-border bg-card p-5 space-y-4">
            <Field label="Standaard titel (max ~60 tekens)">
              <Input value={content.seo.default_title} onChange={(e) => patchSeo({ default_title: e.target.value })} />
            </Field>
            <Field label="Standaard beschrijving (max ~160 tekens)">
              <Textarea rows={3} value={content.seo.default_description} onChange={(e) => patchSeo({ default_description: e.target.value })} />
            </Field>
            <Field label="Standaard OG afbeelding (URL, ~1200×630)">
              <Input value={content.seo.default_og_image ?? ""} onChange={(e) => patchSeo({ default_og_image: e.target.value })} placeholder="https://…/og.jpg" />
            </Field>
            <Field label="Keywords (komma-gescheiden)">
              <Input value={content.seo.keywords ?? ""} onChange={(e) => patchSeo({ keywords: e.target.value })} />
            </Field>
          </div>
        </TabsContent>

        <TabsContent value="per-pagina" className="mt-6 space-y-4">
          {PAGES.map((p) => {
            const v = content.pages?.[p.key] ?? {};
            return (
              <div key={p.key} className="rounded-lg border border-border bg-card p-5">
                <div className="font-semibold mb-3">{p.label}</div>
                <div className="space-y-3">
                  <Field label="Titel">
                    <Input value={v.seo_title ?? ""} onChange={(e) => patchPage(p.key, { seo_title: e.target.value })} placeholder="Laat leeg voor standaard" />
                  </Field>
                  <Field label="Beschrijving">
                    <Textarea rows={2} value={v.seo_description ?? ""} onChange={(e) => patchPage(p.key, { seo_description: e.target.value })} placeholder="Laat leeg voor standaard" />
                  </Field>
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
