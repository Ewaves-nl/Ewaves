import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/site/Layout";
import { EcPageHero } from "@/components/site/EcPageHero";
import { EcBackdrop } from "@/components/site/EcMedia";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nieuw wachtwoord | EWaves" },
      { name: "description", content: "Stel een nieuw wachtwoord in voor je EWaves beheerdersaccount." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Nieuw wachtwoord | EWaves" },
      { property: "og:description", content: "Stel een nieuw wachtwoord in voor je EWaves beheerdersaccount." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Supabase plaatst de recovery-sessie automatisch via de URL-hash
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Wachtwoord moet minimaal 8 tekens zijn");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      console.error(error);
      toast.error("Je wachtwoord opslaan is niet gelukt. Vraag een nieuwe herstel-link aan en probeer het opnieuw.");
      return;
    }
    toast.success("Wachtwoord bijgewerkt. Je bent ingelogd.");
    navigate({ to: "/admin" });
  }

  return (
    <Layout>
      <div className="ewaves-theme ec-overview ec-shop has-backdrop">
        <EcBackdrop />
        <EcPageHero
          eyebrow="Beheer"
          title="Nieuw wachtwoord"
          accent="wachtwoord"
          intro="Kies een nieuw wachtwoord voor je beheerdersaccount."
        />
        <div className="ec-container">
          <div className="ec-panel is-outline ec-auth">
            {!ready ? (
              <p className="text-sm leading-relaxed text-[var(--header-muted)]">
                Deze pagina werkt alleen via de link in je herstel-e-mail. Vraag eerst een nieuwe link
                aan via <Link to="/auth" className="text-[var(--header-accent)] underline underline-offset-4">de inlogpagina</Link>.
              </p>
            ) : (
              <form onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="password" className="ec-label">Nieuw wachtwoord</label>
                  <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    className="ec-field"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" disabled={loading} className="ec-action ec-full">
                  <span>
                    {loading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
                    {loading ? "Bezig..." : "Wachtwoord opslaan"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
