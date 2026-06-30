import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function SiteBanner() {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    supabase.rpc("get_public_site_settings").then(({ data }) => {
      const row = Array.isArray(data) ? data[0] : data;
      setSettings(row ?? null);
    });
  }, []);

  if (!settings?.banner_enabled || !settings?.banner_text) return null;

  const content = (
    <div className="flex items-center justify-center gap-3 text-xs sm:text-sm font-medium text-brand-foreground">
      <span>{settings.banner_text}</span>
      {settings.banner_code && (
        <span className="rounded bg-brand-foreground/15 px-2 py-0.5 font-mono tracking-wide">
          {settings.banner_code}
        </span>
      )}
    </div>
  );

  return (
    <div className="w-full bg-brand py-2 px-4 text-center">
      {settings.banner_link ? (
        <a href={settings.banner_link} className="block">{content}</a>
      ) : content}
    </div>
  );
}
