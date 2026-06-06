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
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/navigatie")({
  component: NavigationAdmin,
});

function NavigationAdmin() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    supabase.from("site_settings").select("content").eq("id", 1).maybeSingle()
      .then(({ data }) => { setContent({ ...DEFAULT_CONTENT, ...((data as any)?.content ?? {}) }); setLoaded(true); });
  }, []);

  function patchNav(p: Partial<SiteContent["nav"]>) { setContent({ ...content, nav: { ...content.nav, ...p } }); }
  function patchFooter(p: Partial<SiteContent["footer"]>) { setContent({ ...content, footer: { ...content.footer, ...p } }); }

  async function save() {
    try { await saveSiteContent(content); toast.success("Opgeslagen"); }
    catch (e: any) { toast.error(e.message); }
  }

  function move<T>(arr: T[], i: number, dir: -1 | 1): T[] {
    const j = i + dir;
    if (j < 0 || j >= arr.length) return arr;
    const out = [...arr]; [out[i], out[j]] = [out[j], out[i]]; return out;
  }

  if (!loaded) return <div className="p-8 text-foreground/60">Laden...</div>;

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">Navigatie & Footer</h1>
          <p className="text-sm text-foreground/60 mt-1">Beheer menu-items en footer-kolommen.</p>
        </div>
        <Button onClick={save}>Opslaan</Button>
      </div>

      <Tabs defaultValue="nav">
        <TabsList>
          <TabsTrigger value="nav">Hoofdmenu</TabsTrigger>
          <TabsTrigger value="footer">Footer</TabsTrigger>
          <TabsTrigger value="bottom">Footer onderaan</TabsTrigger>
        </TabsList>

        <TabsContent value="nav" className="mt-6 space-y-4">
          <div className="rounded-lg border border-border bg-card p-5 space-y-4">
            <h3 className="font-semibold">Menu items</h3>
            {content.nav.items.map((item, i) => (
              <div key={i} className="flex gap-2 items-center">
                <Input className="flex-1" placeholder="Label" value={item.label} onChange={(e) => {
                  const arr = [...content.nav.items]; arr[i] = { ...item, label: e.target.value }; patchNav({ items: arr });
                }} />
                <Input className="flex-1" placeholder="/pad" value={item.to} onChange={(e) => {
                  const arr = [...content.nav.items]; arr[i] = { ...item, to: e.target.value }; patchNav({ items: arr });
                }} />
                <Button variant="ghost" size="icon" onClick={() => patchNav({ items: move(content.nav.items, i, -1) })}><ArrowUp className="size-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => patchNav({ items: move(content.nav.items, i, 1) })}><ArrowDown className="size-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => patchNav({ items: content.nav.items.filter((_, x) => x !== i) })}><Trash2 className="size-4 text-red-500" /></Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => patchNav({ items: [...content.nav.items, { label: "", to: "/" }] })}>
              <Plus className="size-4 mr-2" /> Menu-item toevoegen
            </Button>
            <div className="border-t border-border pt-4 mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="CTA knop tekst"><Input value={content.nav.cta_label} onChange={(e) => patchNav({ cta_label: e.target.value })} /></Field>
              <Field label="CTA knop link"><Input value={content.nav.cta_to} onChange={(e) => patchNav({ cta_to: e.target.value })} /></Field>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="footer" className="mt-6 space-y-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <Field label="Footer beschrijving (onder logo)">
              <Textarea rows={3} value={content.footer.description} onChange={(e) => patchFooter({ description: e.target.value })} />
            </Field>
          </div>

          {content.footer.columns.map((col, ci) => (
            <div key={ci} className="rounded-lg border border-border bg-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Input className="flex-1" placeholder="Kolomtitel" value={col.title} onChange={(e) => {
                  const arr = [...content.footer.columns]; arr[ci] = { ...col, title: e.target.value }; patchFooter({ columns: arr });
                }} />
                <Button variant="ghost" size="icon" onClick={() => patchFooter({ columns: move(content.footer.columns, ci, -1) })}><ArrowUp className="size-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => patchFooter({ columns: move(content.footer.columns, ci, 1) })}><ArrowDown className="size-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => patchFooter({ columns: content.footer.columns.filter((_, x) => x !== ci) })}><Trash2 className="size-4 text-red-500" /></Button>
              </div>
              {col.links.map((l, li) => (
                <div key={li} className="flex gap-2 items-center pl-4">
                  <Input className="flex-1" placeholder="Label" value={l.label} onChange={(e) => {
                    const arr = [...content.footer.columns]; arr[ci].links[li] = { ...l, label: e.target.value }; patchFooter({ columns: arr });
                  }} />
                  <Input className="flex-1" placeholder="/pad" value={l.to} onChange={(e) => {
                    const arr = [...content.footer.columns]; arr[ci].links[li] = { ...l, to: e.target.value }; patchFooter({ columns: arr });
                  }} />
                  <Button variant="ghost" size="icon" onClick={() => {
                    const arr = [...content.footer.columns]; arr[ci].links = arr[ci].links.filter((_, x) => x !== li); patchFooter({ columns: arr });
                  }}><Trash2 className="size-4 text-red-500" /></Button>
                </div>
              ))}
              <Button variant="outline" size="sm" className="ml-4" onClick={() => {
                const arr = [...content.footer.columns]; arr[ci].links = [...arr[ci].links, { label: "", to: "/" }]; patchFooter({ columns: arr });
              }}><Plus className="size-4 mr-2" /> Link toevoegen</Button>
            </div>
          ))}
          <Button variant="outline" onClick={() => patchFooter({ columns: [...content.footer.columns, { title: "Nieuwe kolom", links: [] }] })}>
            <Plus className="size-4 mr-2" /> Kolom toevoegen
          </Button>
        </TabsContent>

        <TabsContent value="bottom" className="mt-6 space-y-4">
          <div className="rounded-lg border border-border bg-card p-5 space-y-3">
            <h3 className="font-semibold">Onderaan in de footer (naast © tekst)</h3>
            {content.footer.bottom_links.map((l, i) => (
              <div key={i} className="flex gap-2 items-center">
                <Input className="flex-1" placeholder="Label" value={l.label} onChange={(e) => {
                  const arr = [...content.footer.bottom_links]; arr[i] = { ...l, label: e.target.value }; patchFooter({ bottom_links: arr });
                }} />
                <Input className="flex-1" placeholder="/pad" value={l.to} onChange={(e) => {
                  const arr = [...content.footer.bottom_links]; arr[i] = { ...l, to: e.target.value }; patchFooter({ bottom_links: arr });
                }} />
                <Button variant="ghost" size="icon" onClick={() => patchFooter({ bottom_links: content.footer.bottom_links.filter((_, x) => x !== i) })}><Trash2 className="size-4 text-red-500" /></Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => patchFooter({ bottom_links: [...content.footer.bottom_links, { label: "", to: "/" }] })}>
              <Plus className="size-4 mr-2" /> Link toevoegen
            </Button>
            <div className="border-t border-border pt-4 mt-4">
              <Field label="Extra © tekst"><Input value={content.footer.copyright_extra} onChange={(e) => patchFooter({ copyright_extra: e.target.value })} /></Field>
            </div>
          </div>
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
