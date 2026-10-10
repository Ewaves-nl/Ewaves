import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  LayoutDashboard, Package, ShoppingBag, Mail, FileText, Settings, LogOut, ArrowLeft,
  LayoutTemplate, Menu, HelpCircle, Star, Tag, Image as ImageIcon, Search, BarChart3, Receipt,
  Link2, Wrench, BookOpen,
} from "lucide-react";




export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

type NavItem = { to: string; label: string; icon: any; exact?: boolean };
type NavGroup = { title: string; items: NavItem[] };

const GROUPS: NavGroup[] = [
  {
    title: "Overzicht",
    items: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { to: "/admin/statistieken", label: "Statistieken", icon: BarChart3 },
    ],
  },
  {
    title: "Verkoop",
    items: [
      { to: "/admin/bestellingen", label: "Bestellingen", icon: ShoppingBag },
      { to: "/admin/facturen", label: "Facturen", icon: Receipt },
      { to: "/admin/service", label: "Service/Onderhoud", icon: Wrench },
      { to: "/admin/montage", label: "Montage Uitleg", icon: BookOpen },
      { to: "/admin/producten", label: "Producten", icon: Package },
      { to: "/admin/onderdelen", label: "Onderdelen CMS", icon: Package },
      { to: "/admin/kortingen", label: "Kortingscodes", icon: Tag },
    ],
  },
  {
    title: "Content",
    items: [
      { to: "/admin/inhoud", label: "Pagina-inhoud", icon: LayoutTemplate },
      { to: "/admin/navigatie", label: "Navigatie & Footer", icon: Menu },
      { to: "/admin/faqs", label: "FAQ's", icon: HelpCircle },
      { to: "/admin/reviews", label: "Klantreviews", icon: Star },
      { to: "/admin/blogs", label: "Blogs", icon: FileText },
      { to: "/admin/media", label: "Mediabibliotheek", icon: ImageIcon },
    ],
  },
  {
    title: "Klanten",
    items: [{ to: "/admin/berichten", label: "Berichten", icon: Mail }],
  },
  {
    title: "Instellingen",
    items: [
      { to: "/admin/instellingen", label: "Bedrijf & banner", icon: Settings },
      { to: "/admin/seo", label: "SEO & meta", icon: Search },
      { to: "/admin/outreach", label: "Outreach tracker", icon: Link2 },
    ],
  },

];

function AdminLayout() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState<string>("");
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate({ to: "/auth" }); return; }
      setUserEmail(user.email ?? "");
      const { data } = await supabase
        .from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
      setIsAdmin(!!data);
      setChecking(false);
    })();
  }, [navigate]);

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Uitgelogd");
    navigate({ to: "/auth" });
  }

  if (checking) return <div className="min-h-screen flex items-center justify-center text-foreground/60">Laden...</div>;

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <h1 className="font-display text-2xl font-semibold mb-3">Geen toegang</h1>
          <p className="text-sm text-foreground/60 mb-6">
            Je account ({userEmail}) heeft geen beheerdersrechten.
          </p>
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={() => navigate({ to: "/" })}>Naar website</Button>
            <Button onClick={signOut}>Uitloggen</Button>
          </div>
        </div>
      </div>
    );
  }

  const isInvoicePrintView = /^\/admin\/facturen\/[^/]+\/print$/.test(pathname);

  if (isInvoicePrintView) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="w-64 border-r border-border bg-card/30 flex flex-col">
        <div className="px-6 py-5 border-b border-border">
          <Link to="/" className="font-display text-lg font-semibold">
            EWAVES <span className="text-brand">admin</span>
          </Link>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <div className="px-3 mb-1.5 text-[10px] uppercase tracking-[0.2em] text-foreground/40">{g.title}</div>
              <div className="space-y-0.5">
                {g.items.map((item) => {
                  const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to as any}
                      className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                        active ? "bg-brand text-brand-foreground" : "text-foreground/70 hover:bg-accent hover:text-foreground"
                      }`}
                    >
                      <Icon className="size-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="border-t border-border px-3 py-4 space-y-1">
          <div className="px-3 text-xs text-foreground/50 truncate mb-2">{userEmail}</div>
          <Link to="/" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-foreground/70 hover:bg-accent">
            <ArrowLeft className="size-4" /> Naar website
          </Link>
          <button onClick={signOut} className="w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm text-foreground/70 hover:bg-accent">
            <LogOut className="size-4" /> Uitloggen
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
