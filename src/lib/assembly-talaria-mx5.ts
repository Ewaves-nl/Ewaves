import type { AssemblyReference, TorqueSpec } from "@/lib/assembly";
import manual from "@/assets/talaria-mx5-l1e-montage-de-2026.pdf.asset.json";

const sourceId = "talaria-mx5-l1e-de-2026";
const torque = (component: string, group: string, value: string, page: number, condition: string): TorqueSpec => ({
  component, group, torque: value, condition, sourceId, section: `Duitse montagehandleiding · p. ${page}`,
});

export const talariaMx5L1e: AssemblyReference = {
  brand: "Talaria",
  model: "Talaria Sting MX5 L1e",
  sources: [{ id: sourceId, title: "Talaria EU · MX5 L1e montagehandleiding (Duits, aangeleverd bestand 2026)", url: manual.url, applicability: "De titelpagina noemt TALARIA MX5 L1E. Alleen voor de in deze handleiding afgebeelde L1e-configuratie; niet automatisch voor MX/offroad of een andere voorvork. De bestandsnaam noemt 2026; het document vermeldt geen afzonderlijk revisienummer." }],
  notes: [
    "Nederlandse vertaling van de aangeleverde Talaria EU-hermontagehandleiding (16 pagina’s). Controleer vóór montage uitvoering en onderdelen tegen de originele afbeeldingen.",
    "Dit is een hermontagehandleiding, geen volledige werkplaatshandleiding voor elke bout. Voor achteras, remklauwen, remschijven, motor en achtervering worden hier geen Nm-waarden gegeven.",
    "Waar de Duitse tekst een onduidelijke benaming of gereedschapsmaat gebruikt, blijft dit expliciet vermeld. Niet op basis van deze vertaling gokken; raadpleeg de originele afbeelding of de importeur.",
  ],
  specs: [
    torque("Vooras / asmoer", "Wielen", "10–15", 3, "Voorwielas van de afgebeelde voorvork; 8 mm inbus. Volg de aangegeven draairichting. Rechts afstandsbus 18 mm, links 19,5 mm."),
    torque("Asklembout aan vorkopname", "Wielen", "8–10", 3, "De op p. 3 genoemde schroef aan de vorkopname, 5 mm inbus; niet de vooras zelf."),
    torque("Linker vorkbeschermer en remslanggeleiding", "Frame", "1–3", 3, "M5×10. Leid de voorremslang door de kabelklemopening en bevestig de opening volgens de afbeelding."),
    torque("Rechter vorkbeschermer", "Frame", "1–3", 3, "M5×10; uitsluitend de op p. 3 beschreven rechter beschermkap."),
    torque("Stuurklem: afdekkap / klembouten", "Stuur", "8–10", 4, "Afdekkap zoals afgebeeld op p. 4, 5 mm inbus. Bron: spleet tussen houder en afdekkap mag minder dan 2 mm zijn; zie oorspronkelijke afbeelding. Niet bedoeld als balhoofdlager-voorspanning."),
    torque("Stuurpen: M8×23-bouten", "Stuur", "13–15", 4, "Stel eerst de stuuruitlijning af; vervolgens de genoemde M8×23-bouten aanhalen."),
    torque("Voorvorkvergrendeling: schroeven", "Stuur", "8–10", 4, "Bron noemt ‘Vorderradgabelverriegelung’. Identificeer deze bevestiging met de afbeelding op p. 4; niet als algemene kroonplaatwaarde gebruiken."),
    torque("Displayhouder", "Elektrisch", "2–4", 5, "Bron noemt M3×12 en inbus #3. Controleer de werkelijk geleverde boutkop; de broncombinatie is niet zelfstandig bevestigd. Eerst kijkhoek instellen."),
    torque("Voorste richtingaanwijzers", "Verlichting", "5–6", 6, "M5×10, 3 mm inbus; voorste richtingaanwijzers correct positioneren."),
    torque("Voorspatbord", "Frame", "8–10", 7, "M6×14 met Ø6-ringen, 5 mm inbus; montage aan de onderste kroonplaat."),
    torque("Voetsteunen: bevestigingsmoeren", "Frame", "45–55", 10, "Linker en rechter voetsteunassemblage; sleutel #15 volgens de bron. Niet overnemen voor de voetsteun-scharnierpen."),
    torque("Spiegels: bevestigingsschroeven", "Stuur", "8–10", 12, "Spiegels links en rechts, 6 mm inbus; eerst juiste kijkhoek instellen."),
  ],
  instructions: [
    { title: "Levering en bevestigingsmateriaal controleren", page: 2, sourceId, steps: [
      "Controleer: voorspatbord, voorwiel met band, lader, linker/rechter voetsteunassemblage, voorvorkvergrendeling, linker/rechter spiegel, 2 zijreflectoren en 2 kabelbinders.",
      "Afstandsbussen voorwiel: links Ø20×Ø25×19,5 mm; rechts Ø20×Ø25×18 mm. Verder: stuurpen en ring, display, gereedschapset en 2 sleutels.",
      "Controleer verlengd achterspatbord, kentekenplaatbeugel, 2 M5-moerclips, 3 Ø6-ringen en 2 M6-moeren. Bouten: M5×10 (8), M5×12 (2), M6×14 (5), M6×16 (2).",
      "Verder genoemd: transmissieolie, voorvorkbescherming, gebruikershandleiding, hermontagehandleiding, voorvorkhandleiding en 2 achterdemperhandleidingen. De stappen noemen ook M6×20, M8×23 en M3×12; controleer de levering omdat deze niet apart in de accessoireslijst staan.",
    ] },
    { title: "Voorwiel monteren", page: 3, sourceId, steps: [
      "Verwijder de voorwielas met een 8 mm inbussleutel. Plaats de afstandsbussen in de asopnamen van de naaf: rechts 18 mm, links 19,5 mm.",
      "Plaats het voorwiel in de voorvork en let op de juiste positie van de remklauw. Haal de vooras in de aangegeven draairichting aan tot 10–15 Nm met 8 mm inbus.",
      "Haal de schroef aan de vorkopname aan tot 8–10 Nm met 5 mm inbus.",
      "Monteer de linker vorkbeschermer met M5×10; leid de voorremslang door de kabelklemopening en bevestig deze met M5×10: 1–3 Nm. Monteer de rechter vorkbeschermer met M5×10: 1–3 Nm.",
    ] },
    { title: "Stuur monteren", page: 4, sourceId, steps: [
      "Monteer achtereenvolgens de stuurpenring, stuurpen en voorvorkvergrendeling op de stuurbuis. Draai de schroeven eerst handvast.",
      "Lijn het stuur uit op de stuurpen en bevestig met de genoemde M6×20-schroef. Monteer de afgebeelde afdekkap met 5 mm inbus: 8–10 Nm. De bron zegt dat de spleet tussen houder en afdekkap minder dan 2 mm mag zijn; controleer de afbeelding en bevestig bij twijfel het voorschrift.",
      "Stel de stuuruitlijning af en haal de M8×23-stuurpenbouten aan tot 13–15 Nm. Haal de schroeven van de voorvorkvergrendeling aan tot 8–10 Nm. Identificeer deze laatste verbinding eerst op de originele afbeelding; dit is geen algemeen voorschrift voor het balhoofdlager.",
    ] },
    { title: "Display monteren", page: 5, sourceId, steps: [
      "Klem het display op het stuur. Bevestig de houder met M3×12-schroeven, maar draai ze nog niet volledig vast. Stel de kijkhoek in en haal aan tot 2–4 Nm.",
      "De bron noemt een #3-inbussleutel bij M3×12. Controleer de feitelijke boutkop en forceer geen gereedschap bij een afwijkende maat.",
    ] },
    { title: "Voorste richtingaanwijzers monteren", page: 6, sourceId, steps: ["Positioneer de richtingaanwijzers correct. Bevestig met M5×10-schroeven en een 3 mm inbussleutel: 5–6 Nm."] },
    { title: "Voorspatbord, vorkbescherming en reflectoren", page: 7, sourceId, steps: [
      "Lijn het voorspatbord uit met de onderste kroonplaat. Plaats Ø6-ringen op M6×14-bouten; haal met 5 mm inbus aan tot 8–10 Nm.",
      "Monteer de vorkbeschermkappen met M5×10. Voor de op p. 3 beschreven beschermkappen staat daar 1–3 Nm. Bevestig de zijreflectoren aan de onderste kroonplaat; hiervoor vermeldt p. 7 geen apart aanhaalmoment.",
    ] },
    { title: "Achterste richtingaanwijzers monteren", page: 8, sourceId, steps: [
      "Positioneer de achterste richtingaanwijzers en bevestig met de moer en sleutel #15. De bron geeft hiervoor geen Nm-waarde.",
      "Bevestig 2 M5-moerclips aan het achterspatbord. De tekst ‘M5×2’ betreft hier de moerclips; zie ook de accessoireslijst en afbeelding.",
    ] },
    { title: "Verlengd achterspatbord en kentekenbeugel", page: 9, sourceId, steps: [
      "Verbind het achterspatbord met de verlenging met M5×12-schroeven en moerclips. Monteer daarnaast de M6×14-schroeven.",
      "Bevestig de kentekenplaatbeugel aan de verlenging met M6×16-schroeven en M6-moeren. Deze pagina geeft geen aanhaalmomenten; niet afleiden uit de boutmaat.",
    ] },
    { title: "Voetsteunen monteren", page: 10, sourceId, steps: ["Plaats de linker en rechter voetsteunassemblage op hun montagepositie. Haal de bevestigingsmoeren met sleutel #15 aan tot 45–55 Nm."] },
    { title: "Kabels aansluiten", page: 11, sourceId, steps: [
      "Rechts: sluit de remonderbreker aan (2-polig, rood) en de gashendel (5-polig, groen).",
      "Links: sluit de remonderbreker (2-polig, rood), claxon (2-polig, rood) en het display (4-polig, lichtblauw) aan.",
      "Fixeer alle kabels met rubberbanden zoals in de handleiding. Identificeer stekkers op functie en originele afbeelding, niet alleen op kleur: meerdere aansluitingen zijn rood en 2-polig.",
    ] },
    { title: "Spiegels monteren", page: 12, sourceId, steps: ["Monteer de linker en rechter spiegel op het stuur. Stel de kijkhoek in en haal de schroeven met 6 mm inbus aan tot 8–10 Nm."] },
    { title: "Bandenspanning controleren", page: 13, sourceId, steps: ["Pomp voor- en achterband op tot de door deze L1e-handleiding aanbevolen druk: 225 ± 25 kPa per band. Dit is 2,25 ± 0,25 bar (2,0–2,5 bar); geen Nm-waarde."] },
    { title: "Accustekker aansluiten", page: 14, sourceId, steps: ["Druk de vergrendeling van de ontlaadstekker in en verbind de stekker met de accu. Controleer dat de stekker volledig en veilig vergrendeld is. Volg daarnaast de veiligheidsprocedure uit de gebruikershandleiding."] },
    { title: "Gemonteerde bike vergelijken", page: 15, sourceId, steps: ["Pagina 15 toont de volledig gemonteerde bike. Vergelijk de montage met de originele afbeelding en voer daarna de algemene eindcontrole uit. Pagina 1 is de titelpagina; pagina 16 bevat Talaria EU-contactverwijzingen (talariaeu.com)."] },
  ],
};