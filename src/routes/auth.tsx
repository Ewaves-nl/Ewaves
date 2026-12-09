import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { EcBackdrop } from "@/components/site/EcMedia";
import { ArrowLeft, Loader2, LogIn, Mail } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Inloggen beheer | EWaves" },
      { name: "description", content: "Inloggen op het EWaves beheerpaneel." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Inloggen beheer | EWaves" },
      { property: "og:description", content: "Inloggen op het EWaves beheerpaneel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/admin" });
    });
  }, [navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Als dit account bestaat is er een herstel-e-mail verstuurd.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welkom terug!");
        navigate({ to: "/admin" });
      }
    } catch (err: any) {
      console.error(err);
      toast.error(mode === "signin" ? "Inloggen is niet gelukt. Controleer je e-mailadres en wachtwoord." : "Dat is niet gelukt. Probeer het opnieuw.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-shop has-backdrop">
        <EcBackdrop />
        <EcPageHero
          eyebrow="Beheer"
          title={mode === "signin" ? "Inloggen" : "Wachtwoord vergeten"}
          accent={mode === "signin" ? "Inloggen" : "vergeten"}
          intro={mode === "signin" ? "Toegang tot het beheerpaneel." : "Vul je e-mail in, dan sturen we een herstellink."}
        />
        <div className="ec-container">
          <div className="ec-panel is-outline ec-auth">
            <form onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="ec-label">E-mail</label>
                <input id="email" type="email" autoComplete="email" className="ec-field" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              {mode === "signin" && (
                <div>
                  <label htmlFor="password" className="ec-label">Wachtwoord</label>
                  <input id="password" type="password" autoComplete="current-password" minLength={8} className="ec-field" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
              )}
              <button type="submit" disabled={loading} className="ec-action ec-full">
                <span>
                  {loading ? <Loader2 className="animate-spin" aria-hidden="true" /> : mode === "signin" ? <LogIn aria-hidden="true" /> : <Mail aria-hidden="true" />}
                  {loading
                    ? "Even geduld..."
                    : mode === "signin"
                      ? "Inloggen"
                      : "Verstuur herstellink"}
                </span>
              </button>
            </form>
            <div className="ec-auth-links">
              <button
                type="button"
                onClick={() => setMode(mode === "signin" ? "forgot" : "signin")}
                className="ec-text-btn"
              >
                {mode === "signin" ? "Wachtwoord vergeten?" : "← Terug naar inloggen"}
              </button>
              <Link to="/" className="ec-text-btn">
                <ArrowLeft className="size-4" aria-hidden="true" /> Terug naar website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
