/**
 * Stock specifications, rear sprocket sizes and tuning kits for the calculator on /tuning.
 * All figures are published ones (EWaves product page first, then the URLs in `sources`); nothing is estimated here.
 * Rules: `null` means nobody publishes the figure, never fill it with a guess; `teethOptions` only holds sizes that
 * are sold for that bike, so the page never offers a sprocket that does not exist.
 * Top speed is the unrestricted figure, not the L1e limit. BMS bypass figures are left out on purpose (fire risk).
 * `sources` is for maintenance only and is not rendered.
 */
export type TuningPart = "controller" | "battery" | "motor";
export type TuningKit = {
  id: string;
  name: string;
  /** Peak power with this kit, or null when no figure is published. */
  kw: number | null;
  parts: TuningPart[];
  text: string;
  torqueFactor?: number;
  voltageRatio?: number;
};
export type TuningBike = {
  id: string;
  brand: string;
  name: string;
  /** Product row under /e-crossers; also provides the photo. */
  slug: string;
  kw: number;
  topSpeed: number;
  /** Rear wheel torque in Nm, or null when not published. */
  torque: number | null;
  weight: number;
  chain: "420" | "428" | "520";
  /** Original rear sprocket, or null when not published. */
  stockTeeth: number | null;
  teethOptions: number[];
  frontOption?: { stock: number; option: number };
  note?: string;
  gearNote?: string;
  noKits?: string;
  kits: TuningKit[];
  sources: string[];
};

export const TUNING_BIKES: TuningBike[] = [
  {
    id: "ultra-bee-hp",
    brand: "Sur-Ron",
    name: "Ultra Bee HP 2025",
    slug: "surron-ultra-bee-hp-2025",
    kw: 21,
    topSpeed: 95,
    torque: 511,
    weight: 85,
    chain: "520",
    stockTeeth: 46,
    teethOptions: [40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60],
    note: "21 kW in Turbo, 18 kW in Sport.",
    kits: [
      {
        id: "tc1000",
        name: "Torp TC1000 2.0",
        kw: 27,
        parts: ["controller"],
        text: "Op de standaard motor en standaard accu van de 2025-versie.",
      },
      {
        id: "ebmx",
        name: "EBMX X-9000 V3",
        kw: null,
        parts: ["controller"],
        text: "Past op alle jaargangen. Er is geen vermogenscijfer gepubliceerd met de standaard accu.",
      },
      {
        id: "tc80",
        name: "Torp TC1000 2.0 en 80V-accu",
        kw: 32,
        parts: ["controller", "battery"],
        text: "Standaard motor met 80V-tuningaccu.",
        voltageRatio: 80 / 74,
      },
      {
        id: "tm50",
        name: "Torp TC1000, TM50-motor en 80V-accu",
        kw: 50,
        parts: ["controller", "battery", "motor"],
        text: "Opgave geldt voor de Ultra Bee. Passing op de HP 2025 eerst laten controleren.",
        voltageRatio: 80 / 74,
      },
    ],
    sources: [
      "https://sur-ron.co.uk/?p=618",
      "https://darwinev.com/products/torp-tc1000-2-controller-sur-ron-ultra-bee",
      "https://revrides.com/products/ebmx-x-9000-v3-controller-full-kit-sur-ron-talaria-e-ride-pro-altis-sigma",
      "https://surron-eu.com/product/ultra-bee-sprocket-46t/",
      "https://mojomotosport.com/products/warp-9-surron-ultra-bee-rear-sprocket-s-ulrear",
    ],
  },
  {
    id: "hyper-bee",
    brand: "Sur-Ron",
    name: "Hyper Bee",
    slug: "sur-ron-hyper-bee",
    kw: 5,
    topSpeed: 55,
    torque: 159,
    weight: 39,
    chain: "420",
    stockTeeth: 41,
    teethOptions: [41],
    gearNote:
      "Voor de Hyper Bee met 14/12-inch wielen bestaat alleen het originele 41T-tandwiel. De 37T hoort bij de uitvoering met 12/10-inch wielen.",
    noKits:
      "We vonden geen controller- of motorpakket dat aantoonbaar op de Hyper Bee past. Het tandwiel is hier de route.",
    kits: [],
    sources: [
      "https://www.bikebarnhobart.bikesales.com.au/new-machines/for-sale/surron/hyper-bee/2026/3788727/",
      "https://www.emotoer.com/sur-ron-hyper-bee-rear-sprocket-37t-41t-for-420-chain/",
      "https://lithiumpowersports.com/collections/surron-hyper-bee-wheels-tires",
    ],
  },
  {
    id: "sting-mx5",
    brand: "Talaria",
    name: "Sting MX5",
    slug: "talaria-sting-mx5",
    kw: 13.4,
    topSpeed: 90,
    torque: 500,
    weight: 76,
    chain: "428",
    stockTeeth: 48,
    teethOptions: [40, 44, 48, 50, 52, 54, 56, 58, 60],
    kits: [
      {
        id: "tc500",
        name: "Torp TC500",
        kw: 17,
        parts: ["controller"],
        text: "Standaard motor en accu. Een Torp-dealer noemt 30% meer koppel.",
        torqueFactor: 1.3,
      },
      {
        id: "tc1000",
        name: "Torp TC1000 2.0",
        kw: 17,
        parts: ["controller"],
        text: "Met de standaard accu evenveel vermogen als de TC500. Pas met een andere accu heb je er meer aan.",
      },
      {
        id: "ebmx",
        name: "EBMX X-9000 V3",
        kw: null,
        parts: ["controller"],
        text: "Geschikt voor de MX5. Er is geen vermogenscijfer gepubliceerd met de standaard accu.",
      },
      {
        id: "tc500b",
        name: "Torp TC500 en 72V-tuningaccu",
        kw: 20,
        parts: ["controller", "battery"],
        text: "Standaard motor, accu met hogere stroomafgifte.",
      },
      {
        id: "tc1000b",
        name: "Torp TC1000 2.0 en 80V-accu",
        kw: 23,
        parts: ["controller", "battery"],
        text: "Standaard motor. Het hoogste cijfer dat voor de MX5 wordt opgegeven.",
        voltageRatio: 80 / 72,
      },
    ],
    sources: [
      "https://talaria.us.com/?p=1233",
      "https://darwinev.com/products/torp-tc500-controller-kit-talaria",
      "https://darwinev.com/products/torp-tc1000-2-controller-talaria-mx3-mx4-mx5",
      "https://go-off-roadbarnsley.co.uk/products/torp-tc500-2-x-controller-kit-for-talaria-mx5-arriving-december",
      "https://revrides.com/products/ebmx-x-9000-v3-controller-full-kit-sur-ron-talaria-e-ride-pro-altis-sigma",
      "https://mxpartshop.com/products/rear-sprocket-40t-44t-48t-50t-54t-tooth-for-talaria-sting-mx5-pro",
      "https://warp9racing.com/products/talaria-sting-mx5-sprocket",
    ],
  },
  {
    id: "komodo",
    brand: "Talaria",
    name: "Komodo",
    slug: "talaria-komodo",
    kw: 32,
    topSpeed: 105,
    torque: 754,
    weight: 98,
    chain: "520",
    stockTeeth: 53,
    teethOptions: [46, 50, 53, 54, 58, 60],
    note: "EWaves geeft 105 tot 120 km/u op. We rekenen met 105.",
    gearNote: "Origineel is 53T achter en 14T voor. Talaria noemt ook 50T achter.",
    noKits: "Voor het 97V-systeem van de Komodo vonden we geen controller met bevestigde passing.",
    kits: [],
    sources: [
      "https://talaria.us.com/product/talaria-komodo",
      "https://www.cmpoparts.com/part/SPKRKT131",
      "https://creatureracing.com/shop/products/talaria-komodo-oem-rear-sprocket",
      "https://mxpartshop.com/products/rear-sprocket-520-chain-46-60-teeth-for-talaria-komodo",
    ],
  },
  {
    id: "mini-r",
    brand: "E-Ride Pro",
    name: "Mini R",
    slug: "e-ride-pro-mini-r",
    kw: 8,
    topSpeed: 80,
    torque: 270,
    weight: 53.5,
    chain: "420",
    stockTeeth: 41,
    teethOptions: [41],
    gearNote: "Voor de Mini R vonden we alleen het originele 41T-tandwiel.",
    noKits: "We vonden geen controller- of motorpakket met bevestigde passing voor de Mini R.",
    kits: [],
    sources: ["https://www.eridepros.co.uk/products/e-ride-pro-mini-r"],
  },
  {
    id: "eride-2-se",
    brand: "E-Ride Pro",
    name: "2.0 SE",
    slug: "e-ride-pro-2-0-se-road-legal",
    kw: 10,
    topSpeed: 97,
    torque: null,
    weight: 65,
    chain: "420",
    stockTeeth: 55,
    teethOptions: [40, 42, 48, 50, 52, 54, 55, 58, 60, 62, 64],
    note: "97 km/u is de opgave voor de onbegrensde SS 2.0. Met L1e-kenteken is hij begrensd op 45 km/u.",
    kits: [
      {
        id: "ebmx",
        name: "EBMX X-9000 V3",
        kw: 14,
        parts: ["controller"],
        text: "Met de standaard motor en accu is 14 kW het veilige maximum, volgens EBMX-dealer GritShift.",
      },
      {
        id: "vtb",
        name: "VTB-motor, V9600 en tuningaccu",
        kw: 28,
        parts: ["controller", "battery", "motor"],
        text: "Andere motor en een accu met hoge stroomafgifte. Koppel en topsnelheid stellen we op maat af.",
      },
    ],
    sources: [
      "https://riderguide.com/?p=34909",
      "https://revrides.com/products/ebmx-x-9000-v3-controller-full-kit-sur-ron-talaria-e-ride-pro-altis-sigma",
      "https://chargedcycleworks.com/products/ventus-28-kw-light-emoto-motor",
      "https://warp9racing.com/products/e-moto-sprocket",
      "https://go-off-roadbarnsley.co.uk/products/e-ride-pro-se-preorder",
      "https://gritshift.com/collections/e-ride-pro-ss/products/ebmx-e-ride-pro-v2-x9000-controller-w-skid-plate-mount-kit-copy",
    ],
  },
  {
    id: "eride-3",
    brand: "E-Ride Pro",
    name: "3.0",
    slug: "e-ride-pro-3-0-road-legal",
    kw: 15.8,
    topSpeed: 100,
    torque: 520,
    weight: 76,
    chain: "428",
    stockTeeth: 58,
    teethOptions: [40, 44, 45, 48, 50, 52, 54, 58],
    note: "100 km/u is de onbegrensde opgave. EWaves levert de L3e-versie met 90 km/u.",
    kits: [
      {
        id: "ebmx",
        name: "EBMX X-9000 V3",
        kw: 16,
        parts: ["controller"],
        text: "Met standaard motor en accu is 16 kW het veilige maximum. Je koopt hier vooral instelbaarheid, geen extra piekvermogen.",
      },
      {
        id: "vtb",
        name: "VTB-motor, V9600 en tuningaccu",
        kw: 28,
        parts: ["controller", "battery", "motor"],
        text: "Andere motor en een accu met hoge stroomafgifte. Koppel en topsnelheid stellen we op maat af.",
      },
    ],
    sources: [
      "https://gritshift.com/products/ebmx-e-ride-pro-v3-x9000-controller-w-skid-plate-mount-kit-copy/",
      "https://electriccyclerider.com/?p=20091",
      "https://chargedcycleworks.com/products/ventus-28-kw-light-emoto-motor",
      "https://www.eridepros.co.uk/products/e-ride-pro-ss-3-0",
      "https://www.eridepro.com/collections/parts-for-sr-ss3-0",
      "https://tbelectricmoto.com/collections/e-ride-pro",
      "https://warp9racing.com/products/e-ride-pro-3-0-sr-rear-sprocket",
    ],
  },
  {
    id: "eride-4",
    brand: "E-Ride Pro",
    name: "4.0",
    slug: "e-ride-pro-4-0-short-seat-road-legal",
    kw: 18,
    topSpeed: 97,
    torque: null,
    weight: 73,
    chain: "428",
    stockTeeth: 58,
    teethOptions: [40, 44, 45, 48, 50, 52, 54, 58],
    note: "97 km/u is de onbegrensde opgave.",
    gearNote:
      "Dit zijn de 428-maten voor de 3.0 en SR. We bevestigen de passing op de 4.0 bij je aanvraag.",
    noKits:
      "De 4.0 is een eigen generatie met eigen passing. Pakketten voor de 2.0 en 3.0 passen dus niet vanzelf.",
    kits: [],
    sources: [
      "https://chargedcycleworks.com/products/e-ride-pro-4-0-18kw-72v-electric-dirt-bike",
      "https://radmotousa.com/products/e-ride-pro-4-0",
      "https://highvoltagepev.com/products/e-ride-pro-ss-4-0-72v-18kw-electric-dirt-bike",
      "https://www.eridepro.com/collections/parts-for-sr-ss3-0",
      "https://tbelectricmoto.com/collections/e-ride-pro",
      "https://warp9racing.com/products/e-ride-pro-3-0-sr-rear-sprocket",
    ],
  },
  {
    id: "eride-sr",
    brand: "E-Ride Pro",
    name: "SR",
    slug: "e-ride-pro-sr",
    kw: 25,
    topSpeed: 110,
    torque: 630,
    weight: 83,
    chain: "428",
    stockTeeth: 58,
    teethOptions: [40, 44, 45, 48, 50, 52, 54, 58],
    note: "110 km/u is de onbegrensde opgave. Andere bronnen noemen 100 tot 113 km/u.",
    kits: [
      {
        id: "ebmx",
        name: "EBMX X-9000 V3",
        kw: null,
        parts: ["controller"],
        text: "Past op de SR met eigen kabelboom. Geen vermogenscijfer bekend boven de standaard 25 kW.",
      },
      {
        id: "v96",
        name: "VTB V9600 controller",
        kw: null,
        parts: ["controller"],
        text: "Past met eigen kabelboom. Geen vermogenscijfer bekend met standaard motor en accu.",
      },
    ],
    sources: [
      "https://elmox.de/en-pt/products/e-ride-pro-sr",
      "https://electriccyclerider.com/?p=19977",
      "https://revrides.com/products/ebmx-x-9000-v3-controller-full-kit-sur-ron-talaria-e-ride-pro-altis-sigma",
      "https://go-off-roadbarnsley.co.uk/products/v9600-gen2-aetos-pro-controller",
      "https://www.eridepro.com/collections/parts-for-sr-ss3-0",
      "https://tbelectricmoto.com/collections/e-ride-pro",
      "https://warp9racing.com/products/e-ride-pro-3-0-sr-rear-sprocket",
    ],
  },
  {
    id: "falcon-pro",
    brand: "79Bike",
    name: "Falcon Pro",
    slug: "79bike-falcon-pro",
    kw: 10,
    topSpeed: 95,
    torque: 410,
    weight: 59,
    chain: "420",
    stockTeeth: 48,
    teethOptions: [40, 42, 48, 50, 52, 54, 58, 60, 62, 64],
    note: "Andere dealers geven 90 km/u op.",
    kits: [
      {
        id: "ebmx",
        name: "EBMX X-9000 V3",
        kw: null,
        parts: ["controller"],
        text: "Past op de Falcon Pro. Geen vermogenscijfer bekend met standaard accu.",
      },
      {
        id: "v96",
        name: "VTB V9600 controller",
        kw: null,
        parts: ["controller"],
        text: "Past met eigen kabelboom. Geen vermogenscijfer bekend met standaard motor en accu.",
      },
      {
        id: "vtb",
        name: "VTB-motor, V9600 en tuningaccu",
        kw: 28,
        parts: ["controller", "battery", "motor"],
        text: "Andere motor en een accu met hoge stroomafgifte. Koppel en topsnelheid stellen we op maat af.",
      },
    ],
    sources: [
      "https://wheelyshop.se/en/products/79bike-falcon-pro",
      "https://revrides.com/products/ebmx-x-9000-v3-controller-full-kit-sur-ron-talaria-e-ride-pro-altis-sigma",
      "https://go-off-roadbarnsley.co.uk/products/v9600-gen2-aetos-pro-controller",
      "https://chargedcycleworks.com/products/ventus-28-kw-light-emoto-motor",
      "https://79bike-parts.com/products/79bike-rear-sprocket",
      "https://warp9racing.com/products/e-moto-sprocket",
      "https://gritshift.com/products/warp-9-e-bike-rear-sprocket",
    ],
  },
  {
    id: "falcon-gt",
    brand: "79Bike",
    name: "Falcon GT",
    slug: "79bike-falcon-gt",
    kw: 16,
    topSpeed: 100,
    torque: 610,
    weight: 69,
    chain: "420",
    stockTeeth: 58,
    teethOptions: [40, 42, 48, 50, 52, 54, 58, 60, 62, 64],
    note: "79Bike zelf geeft 95 km/u op.",
    kits: [
      {
        id: "v96",
        name: "VTB V9600 controller",
        kw: null,
        parts: ["controller"],
        text: "Past met eigen kabelboom. Geen vermogenscijfer bekend met standaard motor en accu.",
      },
      {
        id: "vtb",
        name: "VTB-motor, V9600 en tuningaccu",
        kw: 28,
        parts: ["controller", "battery", "motor"],
        text: "Andere motor en een accu met hoge stroomafgifte. Koppel en topsnelheid stellen we op maat af.",
      },
    ],
    sources: [
      "https://darwinev.com/products/79bike-falcon-gt-electric-dirt-bike",
      "https://79bike.com/products/gt",
      "https://go-off-roadbarnsley.co.uk/products/v9600-gen2-aetos-pro-controller",
      "https://chargedcycleworks.com/products/ventus-28-kw-light-emoto-motor",
      "https://79bike-parts.com/products/79bike-rear-sprocket",
      "https://gritshift.com/products/warp-9-e-bike-rear-sprocket",
    ],
  },
  {
    id: "lynx",
    brand: "79Bike",
    name: "Lynx",
    slug: "79bike-lynx",
    kw: 12,
    topSpeed: 90,
    torque: 410,
    weight: 66,
    chain: "428",
    stockTeeth: null,
    teethOptions: [],
    gearNote:
      "De Lynx heeft een 428-ketting. Het aantal tanden is nergens gepubliceerd, dus we rekenen hier niets voor. Vraag ons naar de maten.",
    noKits: "De Lynx staat nog niet op de passingslijsten van Torp, EBMX of VTB die we vonden.",
    kits: [],
    sources: ["https://tbelectricmoto.com/collections/79bike-lynx"],
  },
  {
    id: "sigma",
    brand: "Altis",
    name: "Sigma",
    slug: "altis-sigma",
    kw: 23,
    topSpeed: 112,
    torque: 601,
    weight: 84,
    chain: "428",
    stockTeeth: 44,
    teethOptions: [39, 40, 42, 44, 48, 54, 58],
    frontOption: {
      stock: 13,
      option: 14,
    },
    kits: [
      {
        id: "ebmx",
        name: "EBMX X-9000 V3",
        kw: null,
        parts: ["controller"],
        text: "De 97V-accu valt binnen het bereik van 120V. Geen vermogenscijfer bekend boven de standaard 23 kW.",
      },
    ],
    sources: [
      "https://altispowersports.com/products/altis-sigma",
      "https://r1industriesoffroad.com/collections/dirt-bike-drive/products/altis-sigma-front-sprocket-collective",
      "https://revrides.com/products/emoto-sprocket-by-warp-9-for-altis-sigma-and-rawrr",
      "https://revrides.com/products/ebmx-x-9000-v3-controller-full-kit-sur-ron-talaria-e-ride-pro-altis-sigma",
      "https://parts.electriccyclerider.com/products/altis-sigma-sprocket",
      "https://tbelectricmoto.com/products/warp-9-428-sprocket-e-ride-3-0-sr",
      "https://mxpartshop.com/products/rear-sprocket-42t-44t-for-altis-sigma-sigma-mx",
    ],
  },
  {
    id: "omega",
    brand: "Altis",
    name: "Omega",
    slug: "altis-omega",
    kw: 61,
    topSpeed: 128,
    torque: 1054,
    weight: 115,
    chain: "520",
    stockTeeth: 48,
    teethOptions: [48],
    note: "EWaves geeft 51 kW op, met 61 kW piek.",
    gearNote: "Voor de Omega vonden we alleen het originele 48T-tandwiel.",
    noKits:
      "De Omega draait op 144V. Dat is te hoog voor de EBMX X-9000 V3 (120V) en de Torp TC1000 HV (110V).",
    kits: [],
    sources: [
      "https://howlingmoto.com/products/altis-sigma-omega-electric-dirt-bike-144v-51kw-1080nm-pre-order-see-description-for-current-lead-times",
      "https://lithiumpowersports.com/products/ebmx-x-9000-electric-motor-controller",
      "https://darwinev.com/products/torp-tc1000-2-controller-sur-ron-ultra-bee",
      "https://www.altispowersports.com/products/altis-omega-sprocket-1",
      "https://radmotousa.com/products/altis-omega-114v-55kw",
    ],
  },
  {
    id: "maverick",
    brand: "Apexx",
    name: "Maverick 17/14",
    slug: "apexx-maverick-17-14",
    kw: 7.5,
    topSpeed: 90,
    torque: null,
    weight: 63,
    chain: "420",
    stockTeeth: null,
    teethOptions: [],
    gearNote:
      "De Maverick heeft een 420-ketting. Het aantal tanden is nergens gepubliceerd, dus we rekenen hier niets voor. Vraag ons naar de maten.",
    noKits:
      "Standaard zit er een 72V 100A-controller op. We vonden geen pakket met bevestigde passing.",
    kits: [],
    sources: ["https://www.rideandglide.co.uk/product/apexx-maverick-17-14-offroad-electric-bike/"],
  },
];

export const TUNING_BRANDS = Array.from(new Set(TUNING_BIKES.map((b) => b.brand)));
