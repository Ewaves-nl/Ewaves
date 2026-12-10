import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Cookie, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { needsAnswer, onConsentChange, readChoice, saveChoices } from "@/lib/consent";

export function CookieConsent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const policy = pathname === "/privacy";
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [gpc, setGpc] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      setAnalytics(readChoice("analytics") === "granted");
      setGpc((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
      void needsAnswer(["analytics"]).then((needed) => { if (active) setOpen(needed); });
    };
    refresh();
    const unsubscribe = onConsentChange(refresh);
    return () => { active = false; unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!open || !panel.current) return;
    const page = document.getElementById("cookie-page");
    const dialog = panel.current;
    if (policy) {
      if (!page) return;
      const previous = page.style.paddingBottom;
      const resize = () => { page.style.paddingBottom = `${dialog.getBoundingClientRect().height + 24}px`; };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(dialog);
      return () => { observer.disconnect(); page.style.paddingBottom = previous; };
    }
    const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    const wasInert = page?.inert ?? false;
    if (page) page.inert = true;
    document.body.style.overflow = "hidden";
    const focusables = () => Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]'));
    (focusables()[0] ?? dialog).focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); }
      if (event.key !== "Tab") return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) { event.preventDefault(); dialog.focus(); return; }
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    };
    const focusin = (event: FocusEvent) => { if (event.target instanceof Node && !dialog.contains(event.target)) (focusables()[0] ?? dialog).focus(); };
    document.addEventListener("keydown", keydown, true);
    document.addEventListener("focusin", focusin);
    return () => {
      if (page) page.inert = wasInert;
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", keydown, true);
      document.removeEventListener("focusin", focusin);
      focused?.focus();
    };
  }, [open, policy, settings]);

  const save = (granted: boolean) => {
    saveChoices({ analytics: granted ? "granted" : "denied" });
    setOpen(false);
    setSettings(false);
  };

  return <>
    {!open && <Button variant="outline" className="cookie-launch" onClick={() => {
      setAnalytics(readChoice("analytics") === "granted");
      setSettings(true);
      setOpen(true);
    }}><Cookie aria-hidden="true" />Cookie-instellingen</Button>}
    {open && <div className={`cookie-layer${policy ? " cookie-policy" : ""}`}>
      <div ref={panel} className="cookie-dialog" role={policy ? "region" : "dialog"} aria-modal={policy ? undefined : true} aria-labelledby="cookie-title" aria-describedby="cookie-description" tabIndex={-1}>
        <h2 id="cookie-title">{settings ? "Cookie-instellingen" : "Jouw privacykeuze"}</h2>
        <p id="cookie-description">We tellen bezoeken zonder je te identificeren. Als je accepteert, meten we ook klikken en andere acties. Voor onze eigen statistieken bewaren we dan willekeurige bezoek- en sessiecodes op je apparaat. Dit helpt ons de site te verbeteren.</p>
        <p><Link to="/privacy">Lees ons privacybeleid</Link></p>
        {settings ? <>
          <div className="cookie-row"><div><strong>Noodzakelijk</strong><small>Voor de werking van de site, winkelwagen en inloggen.</small></div><span><ShieldCheck className="inline size-4 mr-1" aria-hidden="true" />Altijd actief</span></div>
          <div className="cookie-row"><div><label htmlFor="cookie-analytics"><strong>Analytische statistieken</strong></label><small>Aangeboden door Lovable en EWaves.</small></div><Switch id="cookie-analytics" checked={analytics && !gpc} disabled={gpc} onCheckedChange={setAnalytics} /></div>
          {gpc && <p>Het privacysignaal van je browser geldt: analytische tracking staat uit.</p>}
          <Button variant="outline" className="cookie-save" onClick={() => save(analytics && !gpc)}>Voorkeuren opslaan</Button>
        </> : <>
          <div className="cookie-actions"><Button variant="outline" onClick={() => save(false)}>Alles weigeren</Button><Button variant="outline" onClick={() => save(true)}>Alles accepteren</Button></div>
          <Button variant="link" className="cookie-settings" onClick={() => setSettings(true)}>Cookie-instellingen</Button>
        </>}
      </div>
    </div>}
  </>;
}
