export type TorqueSpec = {
  component: string;
  group: string;
  torque: string;
  condition: string;
  sourceId: string;
  section: string;
};

export type AssemblySource = {
  id: string;
  title: string;
  url: string;
  applicability: string;
};

export type AssemblyReference = {
  brand: string;
  model: string;
  sources: AssemblySource[];
  specs: TorqueSpec[];
  notes: string[];
  instructions?: { title: string; steps: string[]; page: number; sourceId: string }[];
};

export const inspectionPoints = [
  { group: "Wielen", component: "Vooras / asmoer" },
  { group: "Wielen", component: "Achteras / asmoer" },
  { group: "Wielen", component: "Asklembouten voorvork" },
  { group: "Remmen", component: "Remklauw voor / achter" },
  { group: "Remmen", component: "Remschijfbouten" },
  { group: "Stuur", component: "Stuurklem / stuurpen" },
  { group: "Stuur", component: "Kroonplaat / balhoofd" },
  { group: "Vering", component: "Schokdemper boven / onder" },
  { group: "Vering", component: "Linkage / achterbrug" },
  { group: "Aandrijving", component: "Motorbevestiging" },
  { group: "Aandrijving", component: "Tandwiel / kettingspanners" },
  { group: "Frame", component: "Voetsteunen / subframe" },
  { group: "Frame", component: "Zadel / kappen / accubevestiging" },
];

export const assemblyChecks = [
  { title: "Uitvoering vaststellen", detail: "Controleer model, bouwjaar, VIN en de gemonteerde vork, remmen en wielen. Een L1e-, L3e-, HP- of andere uitvoering kan afwijken van de standaardversie." },
  { title: "Veilig voorbereiden", detail: "Schakel de bike uit en volg de fabrikantprocedure voor het veilig isoleren van de accu. Zet de bike stabiel op een geschikte steun. Werk niet aan ingeschakelde hoogspanningsdelen." },
  { title: "Onderdelen en gereedschap controleren", detail: "Controleer levering en beschadigingen. Gebruik passende bits en een gekalibreerde momentsleutel met een geschikt bereik. Vervang beschadigde bevestigingen en voorgeschreven eenmalige onderdelen." },
  { title: "Modelhandleiding volgen", detail: "Volg de montagevolgorde van de juiste fabrikantdocumentatie. Controleer per verbinding de bout, schroefdraad, smeertoestand, borgmiddel en eventuele vervangplicht. Gebruik geen algemene bouttabel als modelvoorschrift." },
  { title: "Wielen, stuur en vering controleren", detail: "Controleer correcte montage, uitlijning, vrije beweging en kabelgeleiding volgens de handleiding. Haal veiligheidskritische bevestigingen pas aan als het exacte voorschrift bekend is." },
  { title: "Remmen en aandrijving controleren", detail: "Controleer remwerking, eventuele lekkage en vrije wielrotatie. Stel ketting- of riemspanning uitsluitend af volgens het juiste modelvoorschrift; controleer ook de rem- en aandrijfonderdelen op beschadiging." },
  { title: "Eindcontrole vóór aflevering", detail: "Controleer dat alle voorgeschreven verbindingen zijn nagelopen, bandenspanning en instellingen kloppen en geen onderdeel los zit. Controleer vervolgens bediening en elektrische functies volgens de fabrikantprocedure." },
  { title: "Gecontroleerde functietest", detail: "Voer pas na een volledig geslaagde statische controle een veilige functietest uit. Bij speling, afwijkende geluiden of onduidelijke waarden: stop en vraag het juiste voorschrift op bij de fabrikant." },
];

export function matchReference(brand: string, model: string, references: AssemblyReference[]) {
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
  return references.find((entry) => normalize(entry.brand) === normalize(brand) && normalize(entry.model) === normalize(model));
}