import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/berichten")({
  component: MessagesAdmin,
});

function MessagesAdmin() {
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false })
      .then(({ data }) => setMessages(data ?? []));
  }, []);

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-semibold mb-6">Berichten</h1>
      <div className="space-y-4">
        {messages.length === 0 && <p className="text-foreground/60">Nog geen berichten.</p>}
        {messages.map(m => (
          <div key={m.id} className="rounded-lg border border-border bg-card p-5">
            <div className="flex justify-between items-start mb-2">
              <div>
                <div className="font-semibold">{m.name} <span className="text-foreground/60 font-normal">— {m.email}</span></div>
                {m.phone && <div className="text-xs text-foreground/60">{m.phone}</div>}
                {m.topic && <div className="text-xs text-brand mt-1">{m.topic}</div>}
              </div>
              <div className="text-xs text-foreground/50">{new Date(m.created_at).toLocaleString("nl-NL")}</div>
            </div>
            <p className="text-sm whitespace-pre-wrap text-foreground/80">{m.message}</p>
            <a href={`mailto:${m.email}`} className="inline-block mt-3 text-sm text-brand hover:underline">Antwoord →</a>
          </div>
        ))}
      </div>
    </div>
  );
}
