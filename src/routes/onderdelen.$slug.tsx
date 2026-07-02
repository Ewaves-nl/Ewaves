import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Layout } from "@/components/site/Layout";
import { PartProductCard } from "@/components/site/PartProductCard";
import { usePartCategoryBySlug } from "@/lib/parts";
import { SignedImg } from "@/components/SignedImg";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";

export const Route = createFileRoute("/onderdelen/$slug")({
  head: ({ params }) => {
    const url = `https://ewaves.nl/onderdelen/${params.slug}`;
    const TITLE = `Onderdelen — ${params.slug} | EWaves`;
    const DESC = `Bekijk alle beschikbare onderdelen in de categorie ${params.slug}. Snelle levering, deskundig advies.`;
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: PartCategoryPage,
});

function PartCategoryPage() {
  const { slug } = Route.useParams();
  const data = usePartCategoryBySlug(slug);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("default");
  const cart = useCart();

  if (data === null) {
    return <Layout><div className="py-32 text-center text-foreground/60">Laden…</div></Layout>;
  }
  if (!data.category) {
    return (
      <Layout>
        <div className="py-32 text-center">
          <h1 className="font-display text-3xl font-semibold mb-3">Categorie niet gevonden</h1>
          <Link to="/onderdelen" className="text-brand">← Terug naar onderdelen</Link>
        </div>
      </Layout>
    );
  }

  const cat = data.category;
  let products = data.products.filter((p) =>
    !query || p.name.toLowerCase().includes(query.toLowerCase()) || (p.brand ?? "").toLowerCase().includes(query.toLowerCase())
  );
  if (sort === "price-asc") products = [...products].sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === "price-desc") products = [...products].sort((a, b) => Number(b.price) - Number(a.price));
  if (sort === "name") products = [...products].sort((a, b) => a.name.localeCompare(b.name));

  function order(p: typeof products[number]) {
    cart.add({
      slug: p.slug,
      name: p.name,
      brand: p.brand ?? "",
      price: Number(p.price),
      image: p.image_url ?? undefined,
    } as any, { plate: false, quantity: 1 });
    toast.success(`${p.name} toegevoegd aan winkelwagen`);
    navigate({ to: "/winkelwagen" });
  }

  return (
    <Layout>
      {cat.banner_url ? (
        <section className="relative h-64 md:h-80 overflow-hidden border-b border-border">
          <SignedImg src={cat.banner_url} alt={cat.title} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
          <div className="relative h-full mx-auto max-w-7xl px-6 lg:px-10 flex flex-col justify-end pb-8">
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-3">
              <Link to="/onderdelen" className="hover:underline">Onderdelen</Link> · {cat.title}
            </p>
            <h1 className="font-display text-4xl lg:text-5xl font-semibold">{cat.title}</h1>
            {cat.short_description && <p className="mt-3 text-foreground/70 max-w-2xl">{cat.short_description}</p>}
          </div>
        </section>
      ) : (
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-6 lg:px-10 pt-28 pb-14">
            <p className="text-xs uppercase tracking-[0.3em] text-brand mb-4">
              <Link to="/onderdelen" className="hover:underline">Onderdelen</Link> · {cat.title}
            </p>
            <h1 className="font-display text-4xl lg:text-5xl font-semibold">{cat.title}</h1>
            {cat.short_description && <p className="mt-4 text-foreground/70 max-w-2xl">{cat.short_description}</p>}
          </div>
        </section>
      )}

      <section className="py-12 bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {data.products.length > 0 && (
            <div className="mb-8 flex flex-col md:flex-row md:items-center gap-3">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Zoek in deze categorie…"
                className="md:max-w-xs"
              />
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="md:w-52"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Standaard</SelectItem>
                  <SelectItem value="price-asc">Prijs: laag → hoog</SelectItem>
                  <SelectItem value="price-desc">Prijs: hoog → laag</SelectItem>
                  <SelectItem value="name">Naam A-Z</SelectItem>
                </SelectContent>
              </Select>
              <div className="md:ml-auto text-sm text-foreground/60">
                {products.length} {products.length === 1 ? "product" : "producten"}
              </div>
            </div>
          )}

          {products.length === 0 ? (
            <div className="text-center py-20 text-foreground/60">
              {data.products.length === 0
                ? <>Nog geen producten in deze categorie. <Link to="/contact" className="text-brand">Neem contact op</Link>.</>
                : "Geen producten gevonden voor deze zoekopdracht."}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {products.map((p) => <PartProductCard key={p.id} product={p} onOrder={order} />)}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
