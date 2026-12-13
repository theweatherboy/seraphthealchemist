# Reference redesign: homepage, testimonies, services, and administration

The December references now drive the page compositions, with real HTML content and controls over text-free artwork.

- **Homepage:** a single continuous sanctuary scene, light sans-serif hero heading, five small stone offering niches within the opening composition, fine sacred linework, and a transparent navigation header until scrolling. Mobile presents the artwork above the copy, followed by two-column niches.
- **Testimonies:** existing approved reviews appear in three glass quote cards, with the active review emphasized. Previous/next controls wrap through every review. Long reviews include an expandable full-text view. Mobile shows the active card. The existing guest review form sits below the gallery in an expandable section; submission/error feedback opens it automatically. Approval filtering, server action, form validation, and consent copy are retained.
- **Services:** inward-facing seraphs frame a shorter introduction. The chakra strip leads into illustrated crystal, lotus, and orb arches for the three main categories. A featured journey uses an available catalog service. All available categories and individual service links remain accessible below.
- **Administration:** charcoal and lavender sidebar, five summary cards, clear status badges, readable session/task panels, and a matching sanctuary header. `admin-sanctuary` opts out of the old champagne glass rules. Authentication, database queries, and administrative actions are unchanged.

The requested new testimony reference was not present in `for AI design dev work/redesign-2` during the initial search. The supplied attachment was used and a copy saved there as `testimonies_ref_6.png`.

## Artwork

Generated with the built-in imagegen tool using the supplied references, then encoded to WebP with Sharp. Original generated PNGs remain in the generated-images directory. Assets referenced by the app are stored in the repository:

| Asset | Size | Purpose |
| --- | --- | --- |
| `public/images/sanctuary-home-v2.webp` | 1774 × 887, 272 KB | Continuous homepage background |
| `public/images/sanctuary-testimonies-v2.webp` | 1586 × 992, 222 KB | Testimony scene and admin header |
| `public/images/sanctuary-services-v2.webp` | 1774 × 887, 230 KB | Services opening scene |
| `public/images/sanctuary-niches-v2.webp` | 2172 × 724, 374 KB | Three illustrated service niches |

### Final generation prompts

**Homepage**

Use case: precise-object-edit. Prepare a text-free website background from this exact reference, landscape 2:1 composition. Preserve the charcoal stone sanctuary, large white marble male seraph with many eyed feather wings on the LEFT, delicate gold halo, large arched lavender moonlit ocean window on the RIGHT, crystal cluster and incense bowl, fine lavender flowing light ribbons, textured stone and reflective floor. Keep the reference composition and sculpture face closely. REMOVE all text, logos, navigation, buttons, icons, symbols used as UI, and the five small offering niches across the bottom; replace niches with uninterrupted charcoal stone wall and floor. The center 40 percent should be quiet charcoal stone for real HTML text overlay. Seraph face at x24% y30%, arch at x78%, space for UI in center and bottom. No new objects. No typography anywhere. Rich detailed luminous image, not washed out. No flowers. This is the actual scene artwork, not a screenshot of a website.

**Testimonies**

Use case: precise-object-edit. Turn this exact testimony webpage reference into a clean high resolution landscape 16:10 background asset. Preserve the white marble male seraph facing upward on far LEFT with eye-bearing wings and fine golden halo, charcoal grey stone chamber, arched lavender moonlit clouds portal at far RIGHT, three hanging moon phases in arch, lavender silk light threads sweeping across bottom and reflecting on floor. REMOVE EVERY text, logo, navigation, buttons, arrows, dots, quote marks and ALL three glass testimonial panels completely. Reconstruct clean charcoal stone behind them. Keep middle 55% dark quiet open stone for real HTML headings and translucent quote cards. Preserve composition: face high at left around y25%, arch right, floor at bottom. No text or interface. Elegant muted charcoal and lavender with warm gold fine accents, detailed sculpture, no flowers.

**Services**

Use case: precise-object-edit. Extract the architectural background of this reference as a clean landscape 2:1 website asset. Preserve the upper two white marble male seraphs facing inward, one on each side, with eye-bearing feather wings and fine gold celestial halos, charcoal stone temple and large central arch. Place their faces high near x19% and x81%, y24%, as in reference, NOT near bottom. Preserve flowing fine lavender light threads. Remove ALL text, logos, navigation bar, menus, pill strips, cards, buttons, symbols used as interface, lower category panels and bottom banner; fill lower area with quietly textured charcoal stone and subtle reflective stone floor. Leave central 45 percent clear dark charcoal negative space. No flowers. No lettering. High fidelity detailed fine marble feathers, graceful cinematic subdued lavender and warm gold lighting. Actual background scene, no website interface.

**Service niches**

Use case: stylized-concept. Create a single wide landscape 3:1 triptych image asset of THREE evenly sized vertical arched stone sanctuary niches, each filling exactly one third of the total image width. Match the uploaded reference's charcoal stone, fine gold celestial filigree and luminous lavender aesthetic. Left niche: luminous lavender quartz crystal cluster on a stone plinth, fine concentric golden geometry halo overhead. Middle niche: a luminous sculptural lavender lotus flower resting on a shallow gold dish, fine gold sacred circles overhead. Right niche: a floating luminous lavender glass orb over a shallow bronze bowl, fine gold alchemical triangle overhead. All arches have rounded stone lintels, dark purple interior, soft gold rim, subtle flowing lavender light ribbon. Symmetric front-on view, three separate niches equal width and full height, no figures, no text, no letters, no buttons, no cards, no interface. This asset will be displayed as three cropped decorative panels using CSS; keep each object centered in its own third and all objects fully inside their niche. Rich detailed textured stone, photoreal crystal and bronze, premium ethereal visual style.

## Verification

- Production build, including TypeScript compilation.
- ESLint on the changed page and component files.
- Public page browser checks at 320, 390, 768, 1440, and 1896 pixels: page rendering, visible images, overflow, carousel controls, review form disclosure, and service anchors.
- Dashboard layout checks at 320, 390, 768, and 1440 pixels using the real dashboard/sidebar components rendered locally with clearly labeled synthetic records. The temporary static preview is removed after checks. This is a visual check, not a test of authenticated administrative actions.
- Anonymous `/admin` requests still redirect to login. No authentication bypass or public dashboard preview route was added.

Local inspection scripts and screenshots live in `tmp/`. The existing backend warning about unavailable `public_review_services` remains unrelated to these visual changes; approved guest testimonies still render.
