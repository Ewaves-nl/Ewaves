# Roadmap

## SEO fase 3 — content (10 december 2026)
- [x] Antwoordblokken onder de H1 (home, e-crossers, kentekenpagina, vergelijken, werkplaats, 6 merkpagina's)
- [x] Intro's voor 8 modellen + 4 occasions (src/content/product-intros.ts)
- [x] Twee conceptartikelen in blog_posts (niet gepubliceerd): prijzen 2027, Falcon Pro vs Falcon GT
- [x] /vergelijken → "Beste elektrische crossmotor 2027" met keuze per situatie uit de data
- [x] Merkpagina's: titel, prijstabel, prijsvraag in FAQ, bloglinks
- [ ] TODO's eigenaar (eigen ervaring, staat/historie occasions, categorie Falcon GT, topsnelheid Falcon GT, kenteken Hyper Bee/Lynx/Sigma) — wacht op eigenaar
- [x] Niet zelf gepubliceerd

## SEO fase 2 — paginastructuur (10 december 2026)
- [x] Onderdelen/accessoires onder /e-crossers → 301 naar /onderdeel; sitemap en ItemList alleen modellen
- [x] Light Bee-artikelen samengevoegd, X-artikel offline + 301
- [x] Modelknoppen in blogs over verkochte modellen
- [x] 79Bike Falcon Lite blijft verborgen (keuze eigenaar)
- [ ] Eigen beschrijvingen voor 8 modellen met alleen specs — volgende stap
- [x] /occasions met één databasevraag
- [x] Niet zelf gepubliceerd

## Cookiebanner — 10 december 2026
- [x] Eén zwart-oranje banner, privacybeleid en permanente instellingen op alle pagina’s
- [x] Consent Mode en eigen statistieken verbonden; 19 tests geslaagd, 1440/390px, weigeren/accepteren, privacyroute, 404, GPC en andere tabbladen gecontroleerd
- [x] Niet zelf gepubliceerd

## Betaalreparaties en bestelmail controleren — 10 december 2026
- [x] Betaalketen nalopen, resterende fouten herstellen en gerichte tests uitvoeren; niet publiceren
- [x] Bestelmails per bestelling controleren en klaarzetten voor testen (59 tests geslaagd)
- [ ] Afzenderdomein afronden — wacht op DNS-verificatie van info.ewaves.nl
- [ ] Bankinstructies afronden — wacht op IBAN en tenaamstelling van eigenaar
- [x] Preview gecontroleerd: ingelogde adminfilters, betaalmethodes, formuliervalidatie, ongeldige link, mobiel zonder overflow; echte betaling/capture en aflevering mail wachten op eigenaarstest/domein

## SEO fase B1 — feiten, lokale SEO, interne links
- [x] 1. Dealerclaims consistent + geen "direct uit voorraad" voor modellen buiten de shop
- [x] 2. Ventus en Stark op aanvraag (/e-crossers, /over-ons, JSON-LD)
- [x] 3. Openingstijden → uitsluitend op afspraak (code + database)
- [x] 4. Motoren: geen gratis bezorging/retour in tekst en JSON-LD (onderdelen blijven gratis)
- [x] 5. NAP identiek + /contact en /over-ons uitbreiden (Maps-link)
- [x] 6. Interne links: footer Merken, chips /e-crossers, productpagina's, blogs
- [x] 7. llms.txt bijwerken
- [x] 8. Lynx: tekst laten staan
- [x] Altis-merkpagina (fase B2) — daarna /altis in footer en merklinks

## SEO fase A — technische fixes
- [x] robots.txt: AI-bots in dezelfde groep met alle Disallow-regels
- [x] Titles ≤60 (vergelijken, occasions, 17 blogs via seo_title) en descriptions ≤160 (13 stuks)
- [x] Keyword-H1's (slogan als ondertitel), H1 op /auth en /reset-password
- [x] Alt-teksten (categoriebanner, achtergronden aria-hidden)
- [x] Structured data: logo.png, occasions UsedCondition + "(occasion)", onderdelen NewCondition/priceValidUntil/seller-url, FAQ uit kentekendata, FAQPage alleen waar zichtbaar
- [ ] 79Bike Lynx: geen kentekentype ingevuld — wacht op eigenaar

## One style everywhere (e-crossers look)
- [x] Step 1: product detail pages (/e-crossers/$slug incl. occasions, /onderdeel/$slug) on shared ec-detail kit
- [x] Step 2: footer, reviews, trust row, mobile bar, callback pop-up, home, winkelwagen, checkout + bedankt, betaling (EcPageHero)
- [x] Step 4: imagery on brand pages, comparisons, service, contact, tuning (empty state), small pages backdrop + cart popular models, 404 title, tablet header single nav
- [x] Mobile header (<768px): hamburger only, second nav row removed everywhere; tested 390 + 768
- [x] Step 3: werkplaats, service, over ons, contact, privacy, blog, vergelijken (+6 pages), brand pages (5), auth + reset-password, 404/error pages, remove PageHeader

## Black-orange restyle of every page (done)
- [x] Shared site skin (`.ec-page`) + PageHeader in e-crossers hero style with breadcrumbs inside
- [x] Winkelwagen, checkout, bedankt, betaling
- [x] Werkplaats, service, over ons, contact, privacy
- [x] Blog overview + blog article
- [x] Brand pages (BrandHub) with e-crossers model cards; comparison pages (CompareHub) + vergelijken overview
- [x] Product pages: e-crosser detail, onderdeel detail, onderdelen categorie; related products use model cards
- [x] Auth / reset-password
- [x] Verify 1440 + 390: no overflow, 1 H1, no console/build errors

## Earlier
- [x] Add Apexx to brand lists, brand page, breadcrumbs, blog links and sitemap.
- [ ] Maverick product publicly visible: blocked, product is hidden (is_visible=false); left unchanged as requested.

## SEO fase B2 — landingspagina's, kannibalisatie, CRO, AEO
- [x] 1. /altis merkpagina (+ sitemap, footer, e-crossers links, productpagina's, llms.txt, Brand-lijst)
- [x] 2. /elektrische-crossmotor-met-kenteken (+ sitemap, llms.txt, home, e-crossers intro, footer)
- [x] 3. Kannibalisatie: kenteken-blogs, E-Ride Pro-blogs, Sur-Ron vs Talaria, 79Bike Falcon Pro
- [x] 4. Productpagina's: kernfeiten bij de prijs
- [x] 5. AEO: definitiealinea's, Organization brand-lijst, WebPage/AboutPage/ContactPage, VideoObject

## Rijbewijsregels
- [x] "A vanaf 24 jaar" → RDW-regel (A 21 jaar, code 80) in blogs + code; AM/A1/A2 consistent
- [ ] Altis Sigma L1e/L3e-omschrijving — wacht op bevestiging eigenaar

## Betaalketen waterdicht (dec 2026)
- [x] 1. Webhook: order via metadata, nooit downgraden, bedragcontrole, authorized, refunds, paid_at, idempotent, 200 bij onbekende order
- [x] 2. Mails gebouwd (klant + winkel, één keer per order per type) — [ ] wacht op eigenaar: e-maildomein info.ewaves.nl is niet geverifieerd, mails worden nu geweigerd; IBAN + tenaamstelling invullen in Admin → Instellingen
- [x] 3. Checkout: geen nep-order, winkelwagen blijft tot betaald, juiste methodes + limieten, idempotency handmatig
- [x] 4. Capture-knop + verloopwaarschuwing in admin — [ ] niet getest met een echte geautoriseerde betaling (live Mollie-sleutel)
- [x] 5. Opnieuw betalen: zelfde payload-helper, serverprijzen, open betaling hergebruiken/annuleren
- [x] 6. Betaalstatuspagina: polling 10×3 s + 15 s tot 5 min, live Mollie-check, authorized, nette ongeldige link
- [x] 7. Foutpagina's en klantmeldingen in het Nederlands
- [x] 8. Admin: kolommen, filters, testbestellingen, "Wacht op overboeking" — ingelogd in browser gecontroleerd op 10 december

## SEO-verbeterronde Search Console (18 dec 2026)
- [x] 1. Indexering: 301's en statussen gecontroleerd (143 onderdelen), dunne pagina's aangevuld (Hyper Bee, Komodo, /onderdelen/stuur, onderhoudsblog), korte descriptions verlengd, lastmod volgt tekstwijzigingen
- [x] 2. Daling 6–10 nov onderzocht (onderdelen onder /e-crossers sinds 5 nov; hersteld op 10 dec)
- [x] 3. Titels/descriptions/inhoud: homepage, /e-crossers, kentekenpagina, leeftijdsblog, MX5-blog, Light Bee-blog, Falcon Pro
- [ ] 4. Na publiceren (eigenaar): "Stuur naar zoekmachines" in Admin → SEO & meta en top-10 URL-inspecties in Search Console
- [ ] Wacht op eigenaar: MX4-specificaties voor een echte MX5/MX4-tabel; leeftijds-/lengteadvies Hyper Bee; rijbewijscategorie Komodo
