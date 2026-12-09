import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_CONTENT, saveSiteContent, SiteContent } from "@/lib/site-content";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/instellingen")({
  component: SettingsAdmin,
});

function SettingsAdmin() {
  const [banner, setBanner] = useState<any>(null);
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle().then(({ data }) => {
      if (data) {
        setBanner({
          banner_enabled: data.banner_enabled,
          banner_text: data.banner_text ?? "",
          banner_code: data.banner_code ?? "",
          banner_link: data.banner_link ?? "",
        });
        setContent({ ...DEFAULT_CONTENT, ...((data as any).content ?? {}) });
      } else {
        setBanner({ banner_enabled: false, banner_text: "", banner_code: "", banner_link: "" });
      }
      setLoaded(true);
    });
  }, []);

  const company = content.company;
  const socials = content.socials;

  function patchCompany(p: Partial<SiteContent["company"]>) {
    setContent({ ...content, company: { ...company, ...p } });
  }
  function patchSocials(p: Partial<SiteContent["socials"]>) {
    setContent({ ...content, socials: { ...socials, ...p } });
  }

  async function saveAll() {
    try {
      const { error } = await supabase.from("site_settings").update(banner).eq("id", 1);
      if (error) throw error;
      await saveSiteContent(content);
      toast.success("Opgeslagen");
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  if (!loaded) return <div className="p-8 text-foreground/60">Laden...</div>;

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">Bedrijf & banner</h1>
          <p className="text-sm text-foreground/60 mt-1">Contactgegevens, openingstijden, social media en aankondigingsbanner.</p>
        </div>
        <Button onClick={saveAll}>Opslaan</Button>
      </div>

      <Tabs defaultValue="bedrijf">
        <TabsList>
          <TabsTrigger value="bedrijf">Bedrijf</TabsTrigger>
          <TabsTrigger value="hours">Openingstijden</TabsTrigger>
          <TabsTrigger value="social">Social media</TabsTrigger>
          <TabsTrigger value="banner">Banner</TabsTrigger>
        </TabsList>

        <TabsContent value="bedrijf" className="mt-6 space-y-4">
          <Section>
            <Grid>
              <Field label="Bedrijfsnaam"><Input value={company.name} onChange={(e) => patchCompany({ name: e.target.value })} /></Field>
              <Field label="Tagline"><Input value={company.tagline} onChange={(e) => patchCompany({ tagline: e.target.value })} /></Field>
              <Field label="E-mail"><Input value={company.email} onChange={(e) => patchCompany({ email: e.target.value })} /></Field>
              <Field label="Telefoon"><Input value={company.phone} onChange={(e) => patchCompany({ phone: e.target.value })} /></Field>
              <Field label="WhatsApp nummer (bv. 31613793079)"><Input value={company.whatsapp} onChange={(e) => patchCompany({ whatsapp: e.target.value })} /></Field>
              <Field label="KvK (optioneel)"><Input value={company.kvk ?? ""} onChange={(e) => patchCompany({ kvk: e.target.value })} /></Field>
              <Field label="BTW (optioneel)"><Input value={company.btw ?? ""} onChange={(e) => patchCompany({ btw: e.target.value })} /></Field>
              <Field label="IBAN (voor bankoverboekingen)"><Input value={company.iban ?? ""} onChange={(e) => patchCompany({ iban: e.target.value })} placeholder="NL00 BANK 0000 0000 00" /></Field>
              <Field label="IBAN ten name van"><Input value={company.iban_name ?? ""} onChange={(e) => patchCompany({ iban_name: e.target.value })} /></Field>
            </Grid>
          </Section>
          <Section title="Adres">
            <Grid>
              <Field label="Straat + nummer"><Input value={company.address_line1} onChange={(e) => patchCompany({ address_line1: e.target.value })} /></Field>
              <Field label="Extra regel (optioneel)"><Input value={company.address_line2 ?? ""} onChange={(e) => patchCompany({ address_line2: e.target.value })} /></Field>
              <Field label="Postcode"><Input value={company.postal_code} onChange={(e) => patchCompany({ postal_code: e.target.value })} /></Field>
              <Field label="Plaats"><Input value={company.city} onChange={(e) => patchCompany({ city: e.target.value })} /></Field>
              <Field label="Land"><Input value={company.country} onChange={(e) => patchCompany({ country: e.target.value })} /></Field>
            </Grid>
          </Section>
        </TabsContent>

        <TabsContent value="hours" className="mt-6">
          <Section title="Openingstijden">
            <div className="space-y-2">
              {company.hours.map((h, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <Input className="w-40" value={h.day} onChange={(e) => {
                    const arr = [...company.hours]; arr[i] = { ...h, day: e.target.value }; patchCompany({ hours: arr });
                  }} placeholder="Showroom en werkplaats" />
                  <Input className="flex-1" value={h.time} onChange={(e) => {
                    const arr = [...company.hours]; arr[i] = { ...h, time: e.target.value }; patchCompany({ hours: arr });
                  }} placeholder="Uitsluitend op afspraak" />
                  <Button variant="ghost" size="icon" onClick={() => {
                    patchCompany({ hours: company.hours.filter((_, x) => x !== i) });
                  }}><Trash2 className="size-4 text-red-500" /></Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => patchCompany({ hours: [...company.hours, { day: "", time: "" }] })}>
                <Plus className="size-4 mr-2" /> Regel toevoegen
              </Button>
            </div>
          </Section>
        </TabsContent>

        <TabsContent value="social" className="mt-6">
          <Section title="Social media links">
            <Grid>
              <Field label="Instagram"><Input value={socials.instagram ?? ""} onChange={(e) => patchSocials({ instagram: e.target.value })} placeholder="https://instagram.com/..." /></Field>
              <Field label="TikTok"><Input value={socials.tiktok ?? ""} onChange={(e) => patchSocials({ tiktok: e.target.value })} /></Field>
              <Field label="YouTube"><Input value={socials.youtube ?? ""} onChange={(e) => patchSocials({ youtube: e.target.value })} /></Field>
              <Field label="Facebook"><Input value={socials.facebook ?? ""} onChange={(e) => patchSocials({ facebook: e.target.value })} /></Field>
              <Field label="LinkedIn"><Input value={socials.linkedin ?? ""} onChange={(e) => patchSocials({ linkedin: e.target.value })} /></Field>
            </Grid>
          </Section>
        </TabsContent>

        <TabsContent value="banner" className="mt-6">
          <Section title="Aankondigingsbanner" hint="Verschijnt bovenaan elke pagina als ingeschakeld.">
            <div className="flex items-center gap-3 mb-3">
              <Switch checked={banner.banner_enabled} onCheckedChange={(v) => setBanner({ ...banner, banner_enabled: v })} />
              <Label>Banner aan</Label>
            </div>
            <Field label="Tekst"><Input value={banner.banner_text} onChange={(e) => setBanner({ ...banner, banner_text: e.target.value })} placeholder="Bv. Winteractie: €500 korting" /></Field>
            <Field label="Kortingscode (optioneel)"><Input value={banner.banner_code} onChange={(e) => setBanner({ ...banner, banner_code: e.target.value })} placeholder="WINTER500" /></Field>
            <Field label="Link (optioneel)"><Input value={banner.banner_link} onChange={(e) => setBanner({ ...banner, banner_link: e.target.value })} placeholder="/e-crossers" /></Field>
          </Section>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Section({ title, hint, children }: { title?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      {title && <div className="mb-4">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        {hint && <p className="text-xs text-foreground/55 mt-0.5">{hint}</p>}
      </div>}
      <div className="space-y-4">{children}</div>
    </div>
  );
}
function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs uppercase tracking-wide text-foreground/60">{label}</Label>
      {children}
    </div>
  );
}
