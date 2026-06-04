import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout, PageHeader } from "@/components/site/Layout";

export const Route = createFileRoute("/winkelwagen")({
  head: () => ({
    meta: [
      { title: "Winkelwagen — EWaves" },
      { name: "description", content: "Jouw winkelwagen bij EWaves." },
    ],
  }),
  component: Winkelwagen,
});

function Winkelwagen() {
  return (
    <Layout>
      <PageHeader eyebrow="Winkelwagen" title="Jouw bestelling." />
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <div className="rounded-3xl border border-border bg-surface p-12">
            <p className="text-foreground/70">Je winkelwagen is leeg.</p>
            <Link
              to="/e-crossers"
              className="mt-6 inline-flex items-center h-12 px-6 rounded-full bg-brand text-brand-foreground font-semibold hover:opacity-90 transition glow-brand"
            >
              Bekijk e-crossers
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
