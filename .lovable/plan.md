
## Doel

Volledig dynamisch CMS voor de Onderdelen-sectie. Categorieën en producten worden vanuit de admin beheerd — geen hardcoded lijsten meer. Nieuwe categorieën verschijnen automatisch op `/onderdelen` en krijgen een eigen pagina `/onderdelen/[slug]`.

## Database (migratie)

**Nieuwe tabel `part_categories`**
- `id, slug (uniek), title, short_description`
- `banner_url, image_url, icon, bg_color, label` (Nieuw/Populair/…)
- `is_active, sort_order`
- `seo_title, meta_description, og_image`
- `created_at, updated_at`
- RLS: publiek leest actieve; admins beheren alles. GRANT + `has_role` policies.

**Uitbreiding `products`**
- `part_category_id uuid` → `part_categories(id)` (nullable, ON DELETE SET NULL)
- `sku, article_number, subcategory` (text)
- `vat_percent numeric` (default 21)
- `stock_status text` ('in_stock' | 'out_of_stock' | 'on_backorder')
- `delivery_time text`
- `compatible_models jsonb`, `color text`, `dimensions text`, `warranty text`
- `is_new bool, is_bestseller bool, is_sale bool` (is_featured bestaat al)
- `seo_title, meta_description text`
- Index op `part_category_id`.

Bestaande `category` (instap/gevorderd/high-end voor e-crossers) blijft ongewijzigd om huidige pagina's niet te breken.

## Admin — nieuwe route `/admin/onderdelen`

Twee-koloms layout:
- **Links**: lijst van alle categorieën met product-counts. Drag & drop sorteren. "+ Nieuwe categorie". Klik = open detail rechts.
- **Rechts**: 
  - Bovenaan: categorie-editor (alle velden hierboven, tabs Algemeen/SEO).
  - Daaronder: producten in deze categorie — tabel met foto, naam, SKU, merk, prijs, voorraad, status, laatst gewijzigd, acties (edit/dupliceer/verwijder). Zoeken, filters, sorteren, paginering (25/pagina), bulkacties (activeren/deactiveren/verwijderen), drag & drop volgorde.
  - Product-editor als grote dialog met tabs: Basis / Prijs & voorraad / Media / Eigenschappen / SEO. Gebruikt bestaande `ImagePicker`, `GalleryEditor`, `SpecsEditor`.

Automatische slug-generatie (aanpasbaar). Auto-set `product_type='onderdeel'` en `part_category_id` bij aanmaken binnen een categorie.

Sidebar-item "Onderdelen CMS" toegevoegd aan admin nav.

## Frontend

**`/onderdelen`** (vervangt huidige pagina):
- Toont alle actieve categorieën als kaartenraster (image/icon, titel, korte omschrijving, label-badge, aantal producten, "vanaf €X").
- Links naar `/onderdelen/[slug]`.

**Nieuwe route `/onderdelen/$slug`**:
- Optionele bannerafbeelding, titel, omschrijving.
- Grid van producten (image, naam, korte omschrijving, prijs, voorraadstatus, badges Nieuw/Sale/Bestseller, "Bekijk product").
- SEO head uit `seo_title`/`meta_description`/`og_image` van categorie.
- Breadcrumb JSON-LD.
- Lazy-loading images, semantische HTML, WCAG (alt-teksten, keyboard focus).

Losse productpagina (detail) valt buiten scope — knop "Bekijk product" gaat naar bestaande product-detail route indien slug bestaat, anders naar contact. (Kan later.)

## Technisch

- Server functions in `src/lib/parts.functions.ts` voor publieke reads (categorieën + producten per slug) via server publishable client — voor SSR/SEO op public routes.
- Admin gebruikt directe supabase-client (authenticated).
- Herbruikbare `PartCategoryCard` en `PartProductCard` in `src/components/site/`.
- Drag & drop via `@dnd-kit/core` + `@dnd-kit/sortable` (installeer indien nodig).

## Uit scope (nu)

- Eigen productdetail-pagina per onderdeel (huidige productdetail is voor e-crossers).
- Import/export CSV.
- Voorraadmutaties historie.

Laat weten als je akkoord bent, dan bouw ik het.
