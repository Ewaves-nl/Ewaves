import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2, Check, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/berichten")({
  component: MessagesAdmin,
});

type View = "open" | "done" | "all";

function waLink(phone: string | null | undefined): string | null {
  const d = (phone ?? "").replace(/\D/g, "").replace(/^0(?=6)/, "31").replace(/^00/, "");
  return d.length >= 9 ? `https://wa.me/${d}` : null;
}

function MessagesAdmin() {
  const [messages, setMessages] = useState<any[]>([]);
  const [view, setView] = useState<View>("open");

  async function load() {
    const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    setMessages(data ?? []);
  }

  useEffect(() => { load(); }, []);

  async function setHandled(id: string, handled: boolean) {
    const { error } = await supabase.from("contact_messages").update({ handled_at: handled ? new Date().toISOString() : null } as never).eq("id", id);
    if (error) { toast.error("Opslaan is niet gelukt."); return; }
    toast.success(handled ? "Gemarkeerd als afgehandeld" : "Weer op open gezet");
    load();
  }

  async function remove(id: string) {
    if (!confirm("Dit bericht definitief verwijderen?")) return;
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Bericht verwijderd");
    load();
  }

  const openCount = messages.filter((m) => !m.handled_at).length;
  const visible = messages.filter((m) => view === "all" || (view === "open" ? !m.handled_at : !!m.handled_at));

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-semibold mb-6">Berichten</h1>
      <div className="mb-4 flex flex-wrap gap-2">
        {([["open", `Open (${openCount})`], ["done", "Afgehandeld"], ["all", "Alles"]] as const).map(([id, label]) => (
          <Button key={id} size="sm" variant={view === id ? "default" : "outline"} onClick={() => setView(id)}>{label}</Button>
        ))}
      </div>
      <div className="space-y-4">
        {visible.length === 0 && <p className="text-foreground/60">{view === "open" ? "Geen openstaande berichten. Alles is beantwoord." : "Geen berichten in dit overzicht."}</p>}
        {visible.map((m) => {
          const wa = waLink(m.phone);
          return (
            <div key={m.id} className={`rounded-lg border border-border bg-card p-5 ${m.handled_at ? "opacity-70" : ""}`}>
              <div className="flex justify-between items-start mb-2 gap-4">
                <div>
                  <div className="font-semibold">{m.name} <span className="text-foreground/60 font-normal">· {m.email}</span></div>
                  {m.phone && <div className="text-xs text-foreground/60">{m.phone}</div>}
                  {m.topic && <div className="text-xs text-brand mt-1">{m.topic}</div>}
                </div>
                <div className="text-xs text-foreground/50 text-right">
                  {new Date(m.created_at).toLocaleString("nl-NL")}
                  {m.handled_at && <div>Afgehandeld {new Date(m.handled_at).toLocaleDateString("nl-NL")}</div>}
                </div>
              </div>
              <p className="text-sm whitespace-pre-wrap text-foreground/80">{m.message}</p>
              <div className="flex flex-wrap items-center gap-3 mt-3">
                <a href={`mailto:${m.email}`} className="text-sm text-brand hover:underline">Mailen</a>
                {m.phone && <a href={`tel:${String(m.phone).replace(/\s/g, "")}`} className="text-sm text-brand hover:underline">Bellen</a>}
                {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="text-sm text-brand hover:underline">WhatsApp</a>}
                {m.handled_at ? (
                  <Button size="sm" variant="outline" onClick={() => setHandled(m.id, false)}><RotateCcw className="size-4 mr-1" /> Weer open</Button>
                ) : (
                  <Button size="sm" onClick={() => setHandled(m.id, true)}><Check className="size-4 mr-1" /> Afgehandeld</Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => remove(m.id)} className="ml-auto text-red-500 hover:text-red-600 hover:bg-red-50">
                  <Trash2 className="size-4 mr-1" /> Verwijderen
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
