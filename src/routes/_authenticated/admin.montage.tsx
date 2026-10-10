import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AssemblyGuide } from "@/components/admin/AssemblyGuide";
import { assemblyReferences } from "@/lib/assembly-references";

const bikesQuery = queryOptions({
  queryKey: ["admin", "assembly-bikes"],
  queryFn: async () => {
    const { data, error } = await supabase.from("products").select("name,brand,slug").eq("product_type", "e-crosser").order("sort_order");
    if (error) throw error;
    return (data ?? []).map((bike) => ({ ...bike, brand: bike.brand.toLowerCase() === "sur-ron" ? "Sur-Ron" : bike.brand }));
  },
  staleTime: 60_000,
});

export const Route = createFileRoute("/_authenticated/admin/montage")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bikesQuery),
  head: () => ({ meta: [
    { title: "Montage Uitleg & Nm-referentie | EWaves admin" },
    { name: "description", content: "EWaves werkplaatsreferentie per merk en model: aanhaalmomenten met bronvermelding, montagecontrole en fabrikantdocumentatie." },
    { property: "og:title", content: "Montage Uitleg | EWaves werkplaats" },
    { property: "og:description", content: "Privé montageoverzicht voor EWaves: modelspecifieke Nm-waarden, handleidingen en eindcontrole." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: MontageAdmin,
});

function MontageAdmin() {
  const { data: bikes } = useSuspenseQuery(bikesQuery);
  return <AssemblyGuide bikes={bikes} references={assemblyReferences} />;
}