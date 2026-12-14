import blogFaqs from "@/content/blog-faqs.json";
/**
 * Extra schema.org nodes per blog slug.
 * Merged into the Article/BreadcrumbList @graph on the blog detail route.
 * Keep steps concrete and matched to what the actual article covers.
 */
const BASE_SCHEMA: Record<string, unknown[]> = {
  "79bike-falcon-pro-tuning-upgrades": [
    {
      "@type": "HowTo",
      name: "79Bike Falcon Pro tunen: 8 upgrades die het meeste opleveren",
      description:
        "Stap-voor-stap gids voor het upgraden van je 79Bike Falcon Pro: banden, vering, remmen, controller en meer.",
      totalTime: "PT6H",
      estimatedCost: { "@type": "MonetaryAmount", currency: "EUR", value: "800" },
      tool: [
        { "@type": "HowToTool", name: "Momentsleutel" },
        { "@type": "HowToTool", name: "Inbussleutel-set" },
        { "@type": "HowToTool", name: "Motorlift of paddockstand" },
      ],
      step: [
        { "@type": "HowToStep", name: "Betere offroad-banden", text: "Vervang de standaardbanden door Michelin Enduro of Maxxis Minion voor betere grip in modder en zand." },
        { "@type": "HowToStep", name: "Vering-upgrade", text: "Upgrade de Fast ACE-voorvork met stevigere veren of vervang door een DNM USD-vork voor zwaardere rijders." },
        { "@type": "HowToStep", name: "Remupgrade", text: "Monteer sintered remblokken en een grotere 220mm voorremschijf voor betere stopkracht bij hogere snelheden." },
        { "@type": "HowToStep", name: "Controller-tuning", text: "Herprogrammeer de controller (of upgrade naar een sterkere) voor meer piekvermogen; alleen voor offroad-gebruik." },
        { "@type": "HowToStep", name: "Sterkere ketting & tandwielen", text: "Installeer een 520-pitch ketting met verstevigde tandwielen, bestand tegen het hogere koppel na tuning." },
        { "@type": "HowToStep", name: "Zadel & voetsteunen", text: "Ergonomische upgrade: een hoger race-zadel en brede offroad-voetsteunen verbeteren houding en controle." },
        { "@type": "HowToStep", name: "Handbescherming & LED", text: "Handkappen en een sterkere LED-koplamp voor nachtritten en offroad-veiligheid." },
        { "@type": "HowToStep", name: "Accu-onderhoud", text: "Balanceer de LG-cellen jaarlijks en bewaar de accu tussen 40-60% wanneer je hem niet gebruikt om levensduur te maximaliseren." },
      ],
    },
  ],
  "e-crosser-laden-tips": [
    {
      "@type": "HowTo",
      name: "E-crosser accu correct laden",
      description: "Zo verleng je de levensduur van je e-crosser accu (Sur-Ron, Talaria, 79Bike).",
      totalTime: "PT4H",
      step: [
        { "@type": "HowToStep", name: "Gebruik de originele lader", text: "Laad altijd met de meegeleverde lader, een andere spanning of stroom beschadigt de cellen." },
        { "@type": "HowToStep", name: "Laad in een droge, koele ruimte", text: "Laad op 10-25°C, nooit direct na een zware rit als de accu heet is (min. 30 min laten afkoelen)." },
        { "@type": "HowToStep", name: "Vermijd 0% en 100% opslag", text: "Voor dagelijks gebruik laden tot 90-95%. Voor langere opslag houd je de accu op 40-60%." },
        { "@type": "HowToStep", name: "Balanceer periodiek", text: "Eens per 1-2 maanden volledig laden tot 100% om de BMS de cellen te laten balanceren." },
        { "@type": "HowToStep", name: "Winter", text: "Bij vorst: laad binnen, en gebruik de accu niet onder -5°C, dat veroorzaakt permanente capaciteitsverlies." },
      ],
    },
  ],
  "actieradius-e-crosser-verlengen": [
    {
      "@type": "HowTo",
      name: "Actieradius van je e-crosser verlengen",
      description: "9 praktische tips om meer km per lading uit je Sur-Ron, Talaria of 79Bike te halen.",
      step: [
        { "@type": "HowToStep", name: "Rijd in eco-stand", text: "Eco-stand levert 20-40% meer bereik dan sport-stand bij dezelfde rit." },
        { "@type": "HowToStep", name: "Rustige acceleratie", text: "Vloeiend gas geven kost minder dan volgas wegtrekken bij elk stoplicht." },
        { "@type": "HowToStep", name: "Bandenspanning", text: "Rijd op de maximaal aanbevolen bandenspanning voor de laagste rolweerstand." },
        { "@type": "HowToStep", name: "Ketting smeren & spannen", text: "Een droge of losse ketting kost 5-10% energie." },
        { "@type": "HowToStep", name: "Beperk topsnelheid", text: "Boven 60 km/u loopt luchtweerstand exponentieel op, houd 40-50 km/u aan voor maximaal bereik." },
        { "@type": "HowToStep", name: "Minder gewicht", text: "Elke kilo bagage kost bereik, laat overbodige spullen thuis." },
        { "@type": "HowToStep", name: "Regenereer bij afdalingen", text: "Gebruik motor-braking (regen mode) i.p.v. de remmen op afdalingen." },
        { "@type": "HowToStep", name: "Accu warm houden", text: "In koude weer een isolerende cover gebruiken, een koude accu levert 20-30% minder." },
        { "@type": "HowToStep", name: "Overweeg extra accu", text: "Voor Sur-Ron en 79Bike zijn extended-range accupacks beschikbaar via de aftermarket." },
      ],
    },
  ],
  "e-crosser-onderhoud-zelf": [
    {
      "@type": "HowTo",
      name: "E-crosser zelf onderhouden",
      description: "Basisonderhoud dat je zelf thuis kunt doen aan je elektrische crossmotor.",
      totalTime: "PT1H",
      step: [
        { "@type": "HowToStep", name: "Ketting reinigen & smeren", text: "Elke 200-300 km: ketting ontvetten, drogen, smeren met kettingspray." },
        { "@type": "HowToStep", name: "Bandenspanning controleren", text: "Wekelijks controleren, juiste spanning verlengt bandenleven en verhoogt bereik." },
        { "@type": "HowToStep", name: "Remblokken inspecteren", text: "Kijk maandelijks of er nog minimaal 3mm materiaal op zit." },
        { "@type": "HowToStep", name: "Bouten natrekken", text: "Na elke 1000 km alle zichtbare bouten controleren met een momentsleutel." },
        { "@type": "HowToStep", name: "Connectors droog houden", text: "Na een natte rit: motor-connectors drogen en beschermen met dielectric grease." },
      ],
    },
  ],
};

/** FAQPage for articles whose content shows the same questions (src/content/blog-faqs.json mirrors the article's FAQ block). */
const FAQ_SCHEMA: Record<string, unknown[]> = Object.fromEntries(
  Object.entries(blogFaqs as Record<string, { q: string; a: string }[]>).map(([slug, faqs]) => [
    slug,
    [{ "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }],
  ]),
);

export const BLOG_EXTRA_SCHEMA: Record<string, unknown[]> = Object.fromEntries(
  Array.from(new Set([...Object.keys(BASE_SCHEMA), ...Object.keys(FAQ_SCHEMA)])).map((slug) => [slug, [...(BASE_SCHEMA[slug] ?? []), ...(FAQ_SCHEMA[slug] ?? [])]]),
);
