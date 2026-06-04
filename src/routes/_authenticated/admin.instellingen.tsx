import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/instellingen")({
  component: SettingsAdmin,
});

function SettingsAdmin() {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    supabase.from("site_settings").select("*").eq("id", 1).single()
      .then(({ data }) => setSettings(data ?? { id: 1, banner_enabled: false }));
  }, []);

  async function save() {
    if (!settings) return;
    const { error } = await supabase.from("site_settings").update({
      banner_enabled: settings.banner_enabled,
      banner_text: settings.banner_text,
      banner_code: settings.banner_code,
      banner_link: settings.banner_link,
    }).eq("id", 1);
    if (error) toast.error(error.message);
    else toast.success("Opgeslagen");
  }

  if (!settings) return <div className="p-8 text-foreground/60">Laden...</div>;

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="font-display text-3xl font-semibold mb-6">Instellingen</h1>

      <div className="rounded-lg border border-border bg-card p-6 space-y-5">
        <div>
          <h2 className="font-semibold mb-1">Actie-banner</h2>
          <p className="text-sm text-foreground/60 mb-4">Verschijnt bovenaan op elke pagina.</p>
        </div>
        <div className="flex items-center gap-3">
          <Switch checked={settings.banner_enabled} onCheckedChange={v => setSettings({ ...settings, banner_enabled: v })} />
          <Label>Banner aan</Label>
        </div>
        <div>
          <Label>Bannertekst</Label>
          <Input value={settings.banner_text ?? ""} onChange={e => setSettings({ ...settings, banner_text: e.target.value })} placeholder="Bv. Winteractie: €500 korting op de Falcon Pro" />
        </div>
        <div>
          <Label>Kortingscode (optioneel)</Label>
          <Input value={settings.banner_code ?? ""} onChange={e => setSettings({ ...settings, banner_code: e.target.value })} placeholder="WINTER500" />
        </div>
        <div>
          <Label>Link (optioneel)</Label>
          <Input value={settings.banner_link ?? ""} onChange={e => setSettings({ ...settings, banner_link: e.target.value })} placeholder="/e-crossers" />
        </div>
        <Button onClick={save}>Opslaan</Button>
      </div>
    </div>
  );
}
