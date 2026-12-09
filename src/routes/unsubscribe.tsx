import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { EcMessagePage } from "@/components/site/EcMessagePage";

export const Route = createFileRoute("/unsubscribe")({
  head: () => ({
    meta: [
      { title: "Afmelden voor e-mails | EWaves" },
      { name: "description", content: "Meld je af voor e-mails van EWaves." },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { token?: string } => (typeof s["token"] === "string" && s["token"] ? { token: s["token"] } : {}),
  component: Unsubscribe,
});

type State = "checking" | "ready" | "done" | "already" | "invalid" | "error";

function Unsubscribe() {
  const { token } = Route.useSearch();
  const [state, setState] = useState<State>(token ? "checking" : "invalid");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    fetch(`/email/unsubscribe?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as { valid?: boolean; reason?: string };
        if (!alive) return;
        if (res.ok && body.valid) setState("ready");
        else if (body.reason === "already_unsubscribed") setState("already");
        else setState("invalid");
      })
      .catch(() => { if (alive) setState("error"); });
    return () => { alive = false; };
  }, [token]);

  async function confirm() {
    setBusy(true);
    try {
      const res = await fetch("/email/unsubscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
      const body = (await res.json().catch(() => ({}))) as { success?: boolean; reason?: string };
      if (res.ok && body.success) setState("done");
      else if (body.reason === "already_unsubscribed") setState("already");
      else setState("error");
    } catch {
      setState("error");
    }
    setBusy(false);
  }

  const COPY: Record<State, { title: string; accent: string; text: string }> = {
    checking: { title: "Even controleren…", accent: "controleren", text: "We controleren je afmeldlink." },
    ready: { title: "Afmelden voor e-mails.", accent: "Afmelden", text: "Wil je geen e-mails meer van EWaves ontvangen? Bevestig hieronder. Let op: je krijgt dan ook geen orderbevestigingen meer per e-mail." },
    done: { title: "Je bent afgemeld.", accent: "afgemeld", text: "Je ontvangt geen e-mails meer van EWaves." },
    already: { title: "Je was al afgemeld.", accent: "afgemeld", text: "Dit e-mailadres ontvangt al geen e-mails meer van EWaves." },
    invalid: { title: "Deze link werkt niet.", accent: "werkt niet", text: "De afmeldlink is onvolledig of verlopen. Gebruik de link onderaan een recente e-mail, of neem contact met ons op." },
    error: { title: "Afmelden lukt nu niet.", accent: "lukt nu niet", text: "Er ging iets mis. Probeer het zo opnieuw of neem contact met ons op." },
  };
  const c = COPY[state];

  return (
    <EcMessagePage
      eyebrow="E-mail"
      title={c.title}
      accent={c.accent}
      text={c.text}
      alert={state === "error"}
      actions={
        <>
          {state === "ready" && (
            <button type="button" onClick={confirm} disabled={busy} className="ec-action" data-testid="confirm-unsubscribe">
              <span>{busy ? "Bezig…" : "Afmelden bevestigen"}</span>
            </button>
          )}
          <Link to="/" className="ec-action ec-outline"><span>Naar de homepage</span></Link>
          <Link to="/contact" className="ec-action ec-outline"><span>Contact</span></Link>
        </>
      }
    />
  );
}
