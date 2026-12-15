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
import cookieCss from "@/components/site/cookie-consent.css?url";
import consentDefaults from "@/lib/consent-defaults.js?raw";
import { CookieConsent } from "@/components/site/CookieConsent";
import { onConsentChange } from "@/lib/consent";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/site-content";
import { businessAddress, socialLinks, telE164 } from "@/lib/business-schema";
import { brandPage, DEALER_BRANDS, DEALER_LINE, NAP, ON_REQUEST_BRANDS, ON_REQUEST_LINE, SHOWROOM_LINE } from "@/lib/business-facts";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { EcMessagePage } from "@/components/site/EcMessagePage";
import { isUntrackedPath, linkConversion, RAMPIFY_SITE_ID, RAMPIFY_SRC, RAMPIFY_STUB, trackConversion } from "@/lib/rampify";

function NotFoundComponent() {
  return (
    <EcMessagePage
      eyebrow="404"
      title="Pagina niet gevonden"
      accent="niet gevonden"
      text="De pagina die je zoekt bestaat niet of is verplaatst."
      actions={
        <>
          <Link to="/" className="ec-action"><span>Naar de homepage</span></Link>
          <Link to="/e-crossers" className="ec-action ec-outline"><span>Bekijk e-crossers</span></Link>
          <Link to="/onderdelen" className="ec-action ec-outline"><span>Onderdelen</span></Link>
          <Link to="/contact" className="ec-action ec-outline"><span>Contact</span></Link>
        </>
      }
    />
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  // Rendered without the site layout on purpose: the layout itself may be what failed.
  return (
    <div className="ewaves-theme ec-overview ec-fallback">
      <div className="ec-empty">
        <h1>Deze pagina laadde niet.</h1>
        <p>Er ging aan onze kant iets mis. Probeer het opnieuw of ga terug naar de homepage.</p>
        <div className="ec-empty-actions">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="ec-action"
          >
            <span>Opnieuw proberen</span>
          </button>
          <a href="/" className="ec-action ec-outline">
            <span>Naar de homepage</span>
          </a>
          <a href="/e-crossers" className="ec-action ec-outline">
            <span>E-crossers</span>
          </a>
          <a href="/contact" className="ec-action ec-outline">
            <span>Contact</span>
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
  head: ({ loaderData, matches }) => {
    // Unknown URLs (and loaders that throw notFound) get their own title and stay out of the index.
    const notFound = (matches ?? []).some((m) => {
      const x = m as { status?: string; _notFound?: boolean; globalNotFound?: boolean };
      return x.status === "notFound" || !!x._notFound || !!x.globalNotFound;
    });
    const untracked = (matches ?? []).some((m) => isUntrackedPath((m as { pathname?: string }).pathname ?? ""));
    const company = loaderData?.company ?? DEFAULT_CONTENT.company;
    const socials = socialLinks(loaderData?.socials ?? DEFAULT_CONTENT.socials);
    const tel = telE164(company.phone);
    const SITE_URL = "https://ewaves.nl";
    const TITLE = "EWaves | E-crosser dealer in Heemstede";
    const DESC = `${DEALER_LINE}. ${SHOWROOM_LINE}`;
    // Structured data carries the full facts; no openingHoursSpecification because there are no fixed hours.
    const ORG_DESC = `${DEALER_LINE}. ${ON_REQUEST_LINE} ${SHOWROOM_LINE}`;
    const BRANDS_LD = [
      ...DEALER_BRANDS.map((name) => ({ "@type": "Brand", name, ...(brandPage(name) ? { url: `${SITE_URL}${brandPage(name)}` } : {}) })),
      ...ON_REQUEST_BRANDS.map((name) => ({ "@type": "Brand", name, description: "Op aanvraag leverbaar" })),
    ];
    const OG_IMAGE = `${SITE_URL}/og-default.jpg`;
    const LOGO = `${SITE_URL}/logo.png`;
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#000000" },
        { title: notFound ? "Pagina niet gevonden | EWaves" : TITLE },
        { name: "description", content: DESC },
        { name: "author", content: "EWaves" },
        { name: "google-site-verification", content: "5HxW85WWI0yQ5Qv0scBNF8Pu63-cY5gEz5EjT73dUtY" },
        { name: "robots", content: notFound ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1" },
        { name: "googlebot", content: notFound ? "noindex, follow" : "index, follow" },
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
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "EWaves.nl logo" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: TITLE },
        { name: "twitter:description", content: DESC },
        { name: "twitter:image", content: OG_IMAGE },
      ],

      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "stylesheet", href: cookieCss },
        // Brand kit icons: small square files at stable paths, each with its size.
        { rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
        { rel: "icon", type: "image/png", sizes: "96x96", href: "/favicon.png" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
        { rel: "manifest", href: "/site.webmanifest" },
      ],
      scripts: [
        { children: consentDefaults },
        // Cookieless Rampify statistics: outside the cookie banner, never on admin or sign-in pages.
        ...(untracked ? [] : [{ children: RAMPIFY_STUB }, { src: RAMPIFY_SRC, defer: true, "data-site-id": RAMPIFY_SITE_ID } as { src: string; defer: boolean }]),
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
                logo: LOGO,
                image: OG_IMAGE,
                description: ORG_DESC,
                email: company.email,
                telephone: tel,
                areaServed: ["NL", "BE", "DE"],
                slogan: "E-crosser dealer in Heemstede",
                foundingLocation: { "@type": "Place", name: "Heemstede, Nederland" },
                knowsAbout: [
                  "Elektrische crossmotor",
                  "Sur-Ron",
                  "Talaria",
                  "E-Ride Pro",
                  "79Bike",
                  "Altis",
                  "Apexx",
                  "Ventus (op aanvraag)",
                  "Stark (op aanvraag)",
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
                brand: BRANDS_LD,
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
                name: NAP.name,
                url: SITE_URL,
                description: `${SHOWROOM_LINE} ${DEALER_LINE}. ${ON_REQUEST_LINE}`,
                image: OG_IMAGE,
                logo: LOGO,
                telephone: tel,
                email: company.email,
                sameAs: socials,
                priceRange: "€2.500 - €12.000",
                currenciesAccepted: "EUR",
                paymentAccepted: "iDEAL | Wero, Creditcard, Klarna, in3, Riverty, Pay by Bank, Overboeking",
                areaServed: ["NL", "BE", "DE"],
                address: businessAddress(company),
                geo: {
                  "@type": "GeoCoordinates",
                  latitude: 52.3508,
                  longitude: 4.6236,
                },
                hasMap: NAP.mapsUrl,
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
        <div id="cookie-page">{children}</div>
        <CookieConsent />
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
    return onConsentChange(() => { trackPageview(pathname); });
  }, [pathname]);

  // Phone and WhatsApp clicks anywhere on the site count as a conversion.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      const label = linkConversion(a?.getAttribute("href"));
      if (label) trackConversion(label);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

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
