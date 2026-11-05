import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/site-content";
import { businessAddress, parseOpeningHours, socialLinks, telE164 } from "@/lib/business-schema";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async () => {
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data } = await supabase.rpc("get_public_site_settings");
      const content = ((Array.isArray(data) ? data[0] : data)?.content ?? {}) as Partial<SiteContent>;
      return {
        company: { ...DEFAULT_CONTENT.company, ...(content.company ?? {}) },
        socials: content.socials ?? DEFAULT_CONTENT.socials,
      };
    } catch {
      return { company: DEFAULT_CONTENT.company, socials: DEFAULT_CONTENT.socials };
    }
  },
  staleTime: Infinity,
  head: ({ loaderData }) => {
    const company = loaderData?.company ?? DEFAULT_CONTENT.company;
    const socials = socialLinks(loaderData?.socials ?? DEFAULT_CONTENT.socials);
    const hoursSpec = parseOpeningHours(company.hours);
    const tel = telE164(company.phone);
    const SITE_URL = "https://ewaves.nl";
    const TITLE = "EWaves — Dé #1 e-crosser dealer van Nederland";
    const DESC = "Dé Nederlandse specialist in elektrische crossmotoren: Sur-Ron, Talaria, E-Ride Pro, 79Bike & Altis. Eigen werkplaats, garantie en advies.";
    const OG_IMAGE = `${SITE_URL}/og-default.jpg`;
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: TITLE },
        { name: "description", content: DESC },
        { name: "author", content: "EWaves" },
        { name: "google-site-verification", content: "5HxW85WWI0yQ5Qv0scBNF8Pu63-cY5gEz5EjT73dUtY" },
        { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
        { name: "googlebot", content: "index, follow" },
        { name: "keywords", content: "e crosser, elektrische crossmotor, elektrische dirt bike, e cross motor, elektrische motorcross, elektrische offroad motor, Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis, elektrische crossmotor kopen, e-crosser Nederland" },
        { name: "language", content: "nl" },
        { name: "geo.region", content: "NL" },
        { name: "geo.placename", content: "Heemstede" },
        { property: "og:site_name", content: "EWaves" },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "nl_NL" },
        { property: "og:url", content: SITE_URL },
        { property: "og:image", content: OG_IMAGE },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: TITLE },
        { name: "twitter:description", content: DESC },
        { name: "twitter:image", content: OG_IMAGE },
      ],

      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", type: "image/png", sizes: "96x96", href: "/favicon.png" },
        { rel: "icon", type: "image/x-icon", sizes: "16x16 32x32 48x48", href: "/favicon.ico" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": `${SITE_URL}/#organization`,
                name: "EWaves",
                alternateName: ["eWaves", "EWaves Heemstede"],
                url: SITE_URL,
                logo: OG_IMAGE,
                image: OG_IMAGE,
                description: DESC,
                email: company.email,
                telephone: tel,
                areaServed: ["NL", "BE", "DE"],
                slogan: "Dé e-crosser dealer van Nederland",
                foundingLocation: { "@type": "Place", name: "Heemstede, Nederland" },
                knowsAbout: [
                  "Elektrische crossmotor",
                  "Sur-Ron",
                  "Talaria",
                  "79Bike",
                  "E-Ride Pro",
                  "Elektrische motorfiets",
                  "L1e homologatie",
                  "L3e homologatie",
                  "Motorfiets kentekenregistratie RDW",
                  "Elektrische offroad motor",
                  "E-crosser onderhoud",
                  "E-crosser tuning",
                ],
                identifier: {
                  "@type": "PropertyValue",
                  propertyID: "Google Knowledge Graph",
                  value: "kg:/g/11nqxmbjth",
                },
                address: businessAddress(company),
                sameAs: [
                  ...socials,
                  "https://www.google.com/search?kgmid=/g/11nqxmbjth",
                  "https://maps.app.goo.gl/T9GL78ig2EojF2nv7",
                ],


              },
              {
                "@type": ["LocalBusiness", "AutomotiveBusiness", "Store"],
                "@id": `${SITE_URL}/#localbusiness`,
                name: "EWaves",
                url: SITE_URL,
                image: OG_IMAGE,
                logo: OG_IMAGE,
                telephone: tel,
                email: company.email,
                sameAs: socials,
                priceRange: "€2.500 - €12.000",
                currenciesAccepted: "EUR",
                paymentAccepted: "iDEAL, Klarna, Creditcard, Overboeking",
                areaServed: ["NL", "BE", "DE"],
                address: businessAddress(company),
                geo: {
                  "@type": "GeoCoordinates",
                  latitude: 52.3508,
                  longitude: 4.6236,
                },
                hasMap: "https://maps.app.goo.gl/T9GL78ig2EojF2nv7",
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: "5.0",
                  reviewCount: "2",
                  bestRating: "5",
                  worstRating: "1",
                },
                ...(hoursSpec.length ? { openingHoursSpecification: hoursSpec } : {}),
              },

              {
                "@type": "WebSite",
                "@id": `${SITE_URL}/#website`,
                url: SITE_URL,
                name: "EWaves",
                inLanguage: "nl-NL",
                description: DESC,
                publisher: { "@id": `${SITE_URL}/#organization` },
                potentialAction: {
                  "@type": "SearchAction",
                  target: `${SITE_URL}/e-crossers?q={search_term_string}`,
                  "query-input": "required name=search_term_string",
                },
              },
            ],
          }),
        },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="nl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

import { CartProvider } from "@/lib/cart";
import { useRouterState } from "@tanstack/react-router";
import { trackPageview } from "@/lib/track";
import { Toaster } from "@/components/ui/sonner";

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    trackPageview(pathname);
  }, [pathname]);

  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
        <Toaster />
      </CartProvider>
    </QueryClientProvider>
  );
}
