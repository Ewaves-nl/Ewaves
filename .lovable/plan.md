
# Admin/CMS voor EWAVES

Een beveiligd admin-paneel waar jij alles op de site kunt beheren zonder code aan te raken. Bestaande design blijft 1-op-1.

## Wat je krijgt

Login op `/admin` (alleen voor admins). Daarbinnen:

1. **Dashboard** — overzicht bestellingen, contactberichten, omzet
2. **Bestellingen** — alle bestellingen + status (nieuw / verwerkt / verzonden)
3. **Producten** (e-crossers, accessoires, onderdelen, occasions)
   - Naam, beschrijving, prijs, voorraad, categorie, zichtbaarheid
   - Hoofdafbeelding + extra afbeeldingen uploaden
   - Sale-prijs + sale-badge aan/uit
4. **Sales / acties** — sitebrede actiebanner aan/uit met tekst en kortingscode
5. **Blogs** — posts toevoegen/bewerken/verwijderen met titel, cover, inhoud (rich text), publicatiedatum
6. **Contactberichten** — inbox van het contactformulier

## Aanpak

**Stap 1 — Backend (deze beurt):**
- Tabellen: `profiles`, `user_roles` (admin/user), `products`, `blog_posts`, `site_settings`
- Bestaande `orders` + `contact_messages` blijven; admin krijgt leesrechten via RLS
- Storage bucket `product-images` + `blog-images` (publiek leesbaar, alleen admin upload)
- Eerste admin maken: jij maakt een account aan, ik geef je daarna admin-rol

**Stap 2 — Admin UI (deze beurt):**
- `/auth` loginpagina (e-mail + wachtwoord)
- `/admin` route beschermd voor admin-rol
- Subpagina's voor elk onderdeel hierboven

**Stap 3 — Publieke site koppelen:**
- E-crossers, accessoires, onderdelen, occasions, blog → lezen uit database i.p.v. hardcoded
- Huidige producten worden 1x geïmporteerd zodat er niets verdwijnt
- Sale-badge en actiebanner verschijnen automatisch als je ze aanzet

## Technisch

- Auth: Lovable Cloud (e-mail/wachtwoord, geen anonieme signup)
- Rollen via aparte `user_roles` tabel + `has_role()` security definer functie
- RLS: publiek leest alleen zichtbare/gepubliceerde rijen; admin volledig CRUD
- Afbeeldingen via Supabase Storage met admin-only upload policy
- Rich text editor voor blogs (TipTap, lichtgewicht)

## Wat NIET in deze ronde

- Klantaccounts / bestelgeschiedenis voor klanten
- Reviews
- Voorraad-automatisch-afboeken bij bestelling (kan in volgende ronde, simpel toe te voegen)
- E-mailnotificaties bij nieuwe bestelling (kan ook nog volgen)

Akkoord? Dan begin ik met de database + auth, en bouw daarna het admin-paneel.
