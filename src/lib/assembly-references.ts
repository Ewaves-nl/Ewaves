import type { AssemblyReference } from "@/lib/assembly";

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
  { brand: "Sur-Ron", model: "Sur-ron Hyper Bee", specs: [], sources: [], notes: [] },
  { brand: "Sur-Ron", model: "Sur-ron Ultra Bee HP 2025", specs: [], sources: [], notes: ["HP-uitvoering 2025: neem geen standaard Ultra Bee-waarden over zonder bevestiging van de fabrikant."] },
  { brand: "Sur-Ron", model: "Sur-Ron Light Bee", specs: [], sources: [], notes: [] },
  { brand: "Talaria", model: "Talaria Sting MX5", specs: [], sources: [], notes: [] },
  { brand: "Talaria", model: "Talaria Komodo", specs: [], sources: [], notes: [] },
  { brand: "E-Ride Pro", model: "E-Ride Pro 2.0", specs: [], sources: [], notes: [] },
  { brand: "E-Ride Pro", model: "E-Ride Pro 3.0", specs: [], sources: [], notes: [] },
  { brand: "E-Ride Pro", model: "E-Ride Pro SR", specs: [], sources: [], notes: [] },
  { brand: "Ventus", model: "Ventus V1+", specs: [], sources: [], notes: [] },
  { brand: "Stark", model: "Stark VARG Alpha — 80pk", specs: [], sources: [], notes: [] },
];