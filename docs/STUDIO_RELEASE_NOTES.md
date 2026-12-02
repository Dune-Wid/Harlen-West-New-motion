# HARLEN WEST / Studio Release notes

## Scope of the consolidated release

This **clean project folder** incorporates the first storefront foundation, responsive/gallery fixes, navigation and motion updates, and the restrained brand introduction. The homepage is newly redesigned as an editorial campaign. Do **not** apply the old v2/v3/v4 incremental update folders to this release.

### Changes in this release

- 3-chapter hero with manual chapter controls, optional timed rotation and a pause/play button. Manual selection pauses rotation. System reduced-motion setting disables timed rotation.
- Full-height photographic composition, carefully staged typography and responsive viewport framing.
- Office: composed, darker corporate palette; Smart Casual: light, architectural, airy caption panel; Weekend: warmer, relaxed photographic colour treatment.
- Statement interlude, curated essentials, fabric close-up, brand point-of-view with signature device and provisional monogram, two-frame lookbook and campaign finale.
- New campaign WebP imagery, generated from the existing approved concept source photographs with web-oriented sizing/compression. New files are larger than the previous occasion sources but they are not final product photographs.
- Existing desktop occasion dropdown, Shop / Fit Guide / Our Story navigation, mobile drawer, search, wishlist and bag remain intact.
- Existing product pages retain the compact thumbnail gallery.

### Validation performed

- Eight Node tests passed for the catalogue and release configuration.
- TypeScript source syntax transpilation passed for 24 TS/TSX files.
- CSS parser reported no syntax errors.
- Responsive static-CSS HTML visual checks rendered at **1600×1000**, **1440×900**, **390×844** and **360×780** without horizontal page overflow.
- Static browser preview uses the same photographic assets and styles but is NOT a Next.js production build. Full `npm run build`, browser interaction tests, and accessibility testing require npm dependencies and should be performed on a machine with npm registry access.

### What remains a prototype

The catalogue, stock, prices, descriptions, fabric claims, payment options and product imagery are examples. The application intentionally does not create live orders or process payments. Production readiness requires real merchandise data and merchant integration.
