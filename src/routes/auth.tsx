import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  ssr: false,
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
      toast.error(err.message ?? "Er ging iets mis");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-md px-6 py-16">
        <h1 className="font-display text-3xl font-semibold mb-2">
          {mode === "signin" ? "Inloggen" : "Wachtwoord vergeten"}
        </h1>
        <p className="text-sm text-foreground/60 mb-8">
          {mode === "signin"
            ? "Toegang tot het beheerpaneel."
            : "Vul je e-mail in, dan sturen we een herstellink."}
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          {mode === "signin" && (
            <div>
              <Label htmlFor="password">Wachtwoord</Label>
              <Input id="password" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          )}
          <Button type="submit" disabled={loading} className="w-full">
            {loading
              ? "Even geduld..."
              : mode === "signin"
                ? "Inloggen"
                : "Verstuur herstellink"}
          </Button>
        </form>
        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "forgot" : "signin")}
          className="mt-6 text-sm text-foreground/60 hover:text-foreground underline"
        >
          {mode === "signin" ? "Wachtwoord vergeten?" : "← Terug naar inloggen"}
        </button>
        <div className="mt-8">
          <Link to="/" className="text-sm text-foreground/50 hover:text-foreground">
            ← Terug naar website
          </Link>
        </div>
      </div>
    </Layout>
  );
}
