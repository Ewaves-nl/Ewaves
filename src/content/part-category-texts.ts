/**
 * Written copy per parts category (/onderdelen/<slug>), shown under the product grid together with a table
 * of the parts in that category. Facts only from the part rows; no fitting or delivery promises beyond the site's own.
 */
export type PartCategoryText = { heading: string; paragraphs: string[]; faqs: { q: string; a: string }[] };

export const PART_CATEGORY_TEXTS: Record<string, PartCategoryText> = {
  stuur: {
    heading: "Stuur, handvatten en stuurklemmen voor je e-crosser",
    paragraphs: [
      "In deze categorie vind je de onderdelen rond het stuur van je elektrische crossmotor: het stuur zelf, de stuurklem waarmee het stuur op de voorvork vastzit, handvatten en een telefoonhouder voor op het stuur. Het zijn originele 79Bike-onderdelen; bij elk onderdeel staat voor welke modellen het bedoeld is.",
      "Een nieuw stuur of nieuwe handvatten zijn nodig na een val, bij een verbogen stuur of wanneer de handvatten glad of gescheurd zijn. Vervang een verbogen stuur altijd: rechtbuigen verzwakt het materiaal. Controleer na montage dat het stuur recht staat, dat gashendel en remhendels vrij bewegen en dat de kabels bij volledig insturen nergens klem zitten.",
      "Twijfel je of een onderdeel op jouw model past, of wil je het laten monteren? Onze werkplaats in Heemstede monteert de onderdelen ook; uitsluitend op afspraak.",
    ],
    faqs: [
      { q: "Past een 79Bike-stuur op mijn e-crosser?", a: "Bij elk onderdeel staat voor welke modellen het bedoeld is, bijvoorbeeld de 79Bike Falcon Pro en Falcon GT. Heb je een ander model, neem dan contact op; dan zoeken we het juiste onderdeel." },
      { q: "Kan ik een stuur of handvatten zelf vervangen?", a: "Handvatten vervangen kan je meestal zelf. Bij een stuur of stuurklem gebruik je een momentsleutel en de aanhaalmomenten uit de handleiding van de fabrikant. Liever laten doen? Onze werkplaats in Heemstede monteert het op afspraak." },
      { q: "Mijn stuur is verbogen na een val, kan ik doorrijden?", a: "Vervang een verbogen stuur. Terugbuigen verzwakt het materiaal, waardoor het stuur later kan breken." },
    ],
  },
  spatborden: {
    heading: "Spatborden voor en achter voor je e-crosser",
    paragraphs: [
      "Hier vind je de spatborden voor je elektrische crossmotor: het voorspatbord, het achterspatbord en het spatbord onder het zadel. Het zijn originele 79Bike-onderdelen; bij elk onderdeel staat voor welke modellen het bedoeld is.",
      "Spatborden breken of scheuren vaak bij een val. Een gescheurd spatbord kan tegen de band komen of losraken; vervang het daarom op tijd. Controleer na montage dat het spatbord vrij loopt van de band, ook bij een volledig ingeveerde vering.",
      "Twijfel je welk spatbord je nodig hebt, of wil je het laten monteren? Dat kan in onze werkplaats in Heemstede, uitsluitend op afspraak.",
    ],
    faqs: [
      { q: "Welke spatborden passen op de 79Bike Falcon Pro?", a: "Bij elk spatbord staat voor welke modellen het bedoeld is. De spatborden in deze categorie zijn originele 79Bike-onderdelen voor de Falcon Pro en Falcon GT." },
      { q: "Kan ik een spatbord zelf vervangen?", a: "Ja, een spatbord zit met enkele bouten vast. Liever laten doen? Onze werkplaats in Heemstede monteert het op afspraak." },
    ],
  },
};
