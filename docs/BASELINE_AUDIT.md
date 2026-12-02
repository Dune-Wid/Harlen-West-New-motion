# RC3 baseline audit

Source is `Dune-Wid/HARLEN_WEST_Launch_Configuration_RC3@4e44c19a06b36ae419a1f38cec35822bd102e0ae`, imported with independent destination history. The snapshot excludes the legacy generated preview and temporary install metadata. RC3 pins Next.js 16.4.6, uses React 19, TypeScript, Tailwind 4 and Supabase, and contains a tracked npm lockfile. Its 63 Node tests passed before edits.

Storefront routes use App Router. The server catalogue maps public Supabase rows to the existing product model, including colourway media and SKU availability. The explicit demo mode serves bundled catalogue fixtures. Browser state persists bag, wishlist and up to three comparisons. Collection membership and related results come from catalogue models. RC3 uses bundled campaign WebP images with concept labels and the approved navy and ivory wordmark PNGs.

Supabase SSR protects staff routes through the proxy and secured layout. SQL RLS and role checks constrain staff actions. Storage holds product imagery. Guest checkout validates stock and prices through a server-authoritative reservation RPC. PayHere settlement depends on signed server callbacks. The checkout, PayHere and indexing flags remain off for demo and CI. Source launch documents record pending photography, policies, delivery fees, and payment reconciliation.

Motion Edition changes customer UI and presentation. Preserve the catalogue models, APIs, SQL, admin routes and permission checks, payment verification and launch settings.
