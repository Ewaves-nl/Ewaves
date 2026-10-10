import type { AssemblyReference, TorqueSpec } from "@/lib/assembly";
import { talariaMx5L1e } from "@/lib/assembly-talaria-mx5";

function erideSpecs(sourceId: string, latest: boolean): TorqueSpec[] {
  const values: TorqueSpec[] = [
    { component: "Stuurklem: vier klembouten", group: "Stuur", torque: latest ? "6–8" : "5,42–8,13", condition: latest ? "Vier bouten volgens ‘Install the Handlebars’, p. 20. Alleen de in deze editie afgebeelde stuurklem." : "Bron: 4–6 ft·lbf, omgerekend naar Nm (1 ft·lbf = 1,355817948 Nm). Alleen de afgebeelde vier stuurklembouten; sectie ‘Install the Handlebars’.", sourceId, section: latest ? "Install the Handlebars · p. 20" : "Install the Handlebars" },
    { component: "Bovenste kroonplaat: vorkklemschroeven", group: "Stuur", torque: "16–18", condition: "Aanbevolen waarde in ‘Installation Notes’ voor de daar beschreven voorvork. Controleer dat de gemonteerde vork overeenkomt; niet overnemen voor een andere vork.", sourceId, section: "Front Shock · Installation Notes" },
    { component: "Onderste kroonplaat: vorkklemschroeven", group: "Stuur", torque: "10–12", condition: "Aanbevolen waarde in ‘Installation Notes’ voor de daar beschreven voorvork. Controleer dat de gemonteerde vork overeenkomt; niet overnemen voor een andere vork.", sourceId, section: "Front Shock · Installation Notes" },
  ];
  if (latest) values.push(
    { component: "Asklembouten voorvork", group: "Wielen", torque: "4", condition: "Vier asklembouten, 4 mm inbus, pas nadat de doorsteekas volgens het voorschrift op de vork is aangehaald. De handleiding geeft géén numerieke waarde voor de as zelf.", sourceId, section: "Install Front Wheel · p. 24" },
    { component: "Voorspatbord: drie bouten", group: "Frame", torque: "3", condition: "De drie afgebeelde spatbordbouten, 4 mm inbus. Geen algemene waarde voor andere kappen of bevestigingen.", sourceId, section: "Install Front Fender · p. 25" },
  );
  return values;
}

const erideNote = "Controleer uitvoering en gemonteerde voorvork aan de hand van de handleiding. Alleen rechtstreeks gevonden boutwaarden staan hieronder; geen motorkoppel. De vooras zelf moet volgens het voorschrift op de vork worden aangehaald.";

export const assemblyReferences: AssemblyReference[] = [
  {
    brand: "79Bike", model: "79Bike Falcon Pro", specs: [],
    notes: ["De gevonden eigenaarshandleiding bevat geen geverifieerde aanhaalmomenten voor bevestigingen. Het opgegeven motorkoppel is geen aanhaalmoment voor bouten."],
    sources: [{ id: "79bike-pro", title: "79Bike · eigenaarshandleidingen", url: "https://79bikes.com/pages/79bike-bikes-owners-manuals", applicability: "Fabrikantoverzicht. Selecteer de Falcon Pro-handleiding en controleer de uitvoering; geen geverifieerde boutentabel in de gevonden hoofdstukken." }],
  },
  { brand: "79Bike", model: "79Bike Falcon GT", specs: [], sources: [], notes: ["Geen model-specifieke boutentabel geverifieerd. Falcon Pro-waarden mogen niet automatisch worden overgenomen."] },
  { brand: "79Bike", model: "79Bike Lynx", specs: [], sources: [], notes: [] },
  { brand: "79Bike", model: "79Bike Falcon Lite", specs: [], sources: [], notes: [] },
  {
    brand: "Altis", model: "Altis Sigma", specs: [],
    notes: ["De Altis-eigenaarshandleiding (september 2024) noemt Sigma, Sigma MX, L1e en L3e, maar bevat geen geverifieerde Nm-boutentabel. Vraag voor de gemonteerde uitvoering de werkplaatsspecificaties op."],
    sources: [{ id: "altis-sigma", title: "Altis Sigma · Owner’s Manual (2024)", url: "https://www.e-moto-x.de/wp-content/uploads/2025/11/Altis_Sigma_Owners_manual.pdf", applicability: "Fabrikantdocument via dealer e-moto-x. Sigma / Sigma MX / Sigma L1e / Sigma L3e. Hoofdstuk 7: onderhoud; controleer of editie en uitvoering bij jouw bike horen." }],
  },
  { brand: "Altis", model: "Altis Omega", specs: [], sources: [], notes: ["Geen exacte fabrikantdocumentatie geverifieerd; Sigma-specificaties zijn hier niet van toepassing."] },
  { brand: "Sur-Ron", model: "Sur-ron Hyper Bee", specs: [], sources: [{ id: "surron-hyper", title: "Sur-Ron · handleidingenportaal", url: "https://sur-ron.co.uk/manuals/", applicability: "Selecteer Hyper Bee en controleer bouwjaar, regio en uitvoering. Geen volledige boutentabel geverifieerd." }], notes: [] },
  { brand: "Sur-Ron", model: "Sur-ron Ultra Bee HP 2025", specs: [], sources: [{ id: "surron-hp", title: "Sur-Ron · handleidingenportaal", url: "https://sur-ron.co.nz/pages/manual", applicability: "Selecteer Ultra Bee HP, niet de gewone Ultra Bee; controleer regio en bouwjaar." }], notes: ["HP-uitvoering 2025: neem geen standaard Ultra Bee-waarden over zonder bevestiging van de fabrikant."] },
  { brand: "Sur-Ron", model: "Sur-Ron Light Bee", specs: [], sources: [{ id: "surron-lb", title: "Sur-Ron · handleidingenportaal", url: "https://sur-ron.co.uk/manuals/", applicability: "Bepaal eerst exacte Light Bee-uitvoering, bouwjaar en voorvork. Een gevonden oudere losse torque chart is niet voldoende om de toepasselijkheid op jouw bike vast te stellen." }], notes: ["Light Bee X, S en andere versies kunnen afwijken. Er worden zonder exacte uitvoeringsbevestiging geen waarden uit een oudere losse boutentabel toegepast."] },
  { brand: "Talaria", model: "Talaria Sting MX5", specs: [], sources: [{ id: "talaria-mx5", title: "Talaria · officiële downloads", url: "https://talaria.cn/scbox/", applicability: "Kies de Sting Pro / MX5-handleiding voor de juiste regio en uitvoering. Geen volledige geverifieerde Nm-tabel beschikbaar in dit overzicht." }], notes: ["De aangeleverde Duitse handleiding betreft specifiek L1e. Selecteer ‘Talaria Sting MX5 L1e’ voor de Nederlandse vertaling; deze waarden zijn niet automatisch geldig voor de MX/offroad-uitvoering."] },
  talariaMx5L1e,
  { brand: "Talaria", model: "Talaria Komodo", specs: [], sources: [{ id: "talaria-komodo", title: "Talaria · officiële downloads", url: "https://talaria.cn/scbox/", applicability: "Kies Komodo MX of L3e volgens de uitvoering op de bike. Nm-waarden van Sting/MX5 zijn niet overdraagbaar." }], notes: [] },
  { brand: "E-Ride Pro", model: "E-Ride Pro 2.0", specs: erideSpecs("eride-2", true), sources: [{ id: "eride-2", title: "E-Ride Pro S / SS 2.0 · Owner’s Manual", url: "https://cdn.shopify.com/s/files/1/0781/7524/0406/files/PRO-S-PRO-SS-2.0-OWNERS-MANUAL-FINAL.pdf?v=1768450355", applicability: "PDF gekoppeld vanuit eridepro.com/pages/user-manual. Voor de afgebeelde Pro S / Pro SS 2.0-configuratie. Controleer overeenkomst van stuurklem en voorvork." }], notes: [erideNote] },
  { brand: "E-Ride Pro", model: "E-Ride Pro 3.0", specs: erideSpecs("eride-3", false), sources: [{ id: "eride-3", title: "E-Ride Pro SS 3.0 · Owner’s Manual", url: "https://cdn.shopify.com/s/files/1/0781/7524/0406/files/SS-3.0-OWNERS-MANUAL-FINAL.pdf?v=1768450358", applicability: "PDF gekoppeld vanuit eridepro.com/pages/user-manual. SS 3.0, uitsluitend de afgebeelde onderdelen. De gedrukte paginanummers in deze editie zijn herhaald; zoek op sectienaam." }], notes: [erideNote] },
  { brand: "E-Ride Pro", model: "E-Ride Pro SR", specs: erideSpecs("eride-sr", true), sources: [{ id: "eride-sr", title: "E-Ride Pro SR · Owner’s Manual", url: "https://cdn.shopify.com/s/files/1/0781/7524/0406/files/SR_OWNER_S_MANUAL_FINAL_3.pdf?v=1768450358", applicability: "PDF gekoppeld vanuit eridepro.com/pages/user-manual. SR, uitsluitend de afgebeelde standaardconfiguratie; oudere edities kunnen andere eenheden of waarden noemen." }], notes: [erideNote] },
  { brand: "Ventus", model: "Ventus V1+", specs: [], sources: [], notes: ["Een dealerhandleiding werd gevonden, maar exacte uitvoerings- en bronbevestiging ontbreken nog. Er worden daarom geen boutwaarden overgenomen."] },
  { brand: "Stark", model: "Stark VARG Alpha — 80pk", specs: [], sources: [{ id: "stark", title: "Stark Future · officiële ondersteuning", url: "https://starkfuture.com/support", applicability: "Vraag de actuele VARG Alpha-handleiding op voor bouwjaar en uitvoering. Een oudere PDF op een externe website is nog niet tegen de actuele fabrikanteditie geverifieerd." }], notes: ["Geen VARG EX- of nieuwere modelwaarden overnemen voor de oorspronkelijke Alpha."] },
];