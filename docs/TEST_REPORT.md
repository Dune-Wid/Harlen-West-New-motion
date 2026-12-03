# Test report

Run in Codex Cloud with Node 24.22.3, npm 11.19.1 and Chromium 156. The production build ran with the demo catalogue and checkout, PayHere and indexing disabled. The Supabase fixture suite used a separate loopback application and read-only PostgREST fixture.

| Check | Result |
| --- | --- |
| Clean-lockfile install | `npm ci` installed 395 packages in a fresh directory with the final lockfile. |
| RC3 and Motion Edition Node checks | 63 passed. The baseline also passed 63. Homepage assertions now target the replacement modules and styles. |
| Release verifier | 22 passed. |
| TypeScript and production build | Passed. |
| ESLint | Passed with seven warnings inherited from RC3. |
| Playwright storefront | 24 passed. Axe reported zero violations for the tested WCAG A and AA rules on the homepage, shop, product, checkout, fit guide, order confirmation, office collection, privacy, cookies and shirt care. |
| Supabase fixture | 2 passed. Catalogue mapping, colourway media, missing and sold-out size rejection, available variant purchase and unauthenticated admin redirect. |

The lookbook test verifies that all three photographs appear in one row at desktop and phone widths and that each card opens its own collection. The shop test follows the cover link to the catalogue. The browser storage test checks that optional lists are absent before consent, can be saved after consent, and are removed on revocation while the bag remains. Separate Chromium checks verified pointer and scroll movement on the campaign photograph as well as the prior monogram’s pointer response and its static reduced-motion state. The product test checks the selected colour’s studio and detail photo URLs. Browser automation covers the campaign timer and controls, mobile art direction, focus and Escape, reduced motion, WebGL startup and loss, real fixture and demo catalogue flows, URL-backed filters and sorting, gallery and size interactions, wishlist and comparison persistence, quantity updates, checkout gates, and order-return handling. The viewport sweep tests 320, 390, 430, 768, 1024, 1440 and 1920 CSS px across homepage, shop and product routes. It checks for horizontal overflow and unexpected browser runtime errors. Existing smoke tests cover storefront policy and information routes.

During the initial Motion Edition release the source-level Impeccable detector scanned 88 files and reported no source-pattern findings. Its rendered-browser command hit the Cloud Chromium SUID sandbox error. Playwright, axe and Lighthouse ran independently in Chromium.

Authenticated staff operations, merchant callbacks and production database roles require authorized staging access. Local tests made no writes to any live backend. With no Supabase configuration, the inherited protected admin pages fail closed and need configured project values to redirect to sign-in.
