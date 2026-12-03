# The Colombo Edit performance report

Lighthouse 13.6 measured the production-build homepage in headless Chromium on Codex Cloud on December 3, 2026. The server used the bundled demo catalogue. These are lab results for one route.

| Metric | Mobile preset | Desktop preset |
| --- | ---: | ---: |
| Performance | 95 | 100 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| Largest contentful paint | 2.81 s | 0.74 s |
| Cumulative layout shift | 0.0011 | 0.0018 |
| Total blocking time | 113 ms | 0 ms |
| Total transferred | 523 KiB | 631 KiB |

The scores and layout shift meet the project targets. Simulated mobile LCP exceeded the 2.5 s target by 0.31 s. Lighthouse identified the mobile campaign crop as the LCP element and confirmed early discovery, eager loading and high fetch priority. Real-user INP and LCP need measurements under live conditions with the approved catalogue photos.

The first mobile campaign image uses two pre-sized WebP sources served directly. Desktop uses the responsive optimizer. Later chapters load on selection. The three lookbook portraits load as the section approaches. The monogram uses CSS transforms and needs no additional graphics context. The header uses lossless WebP versions of the original wordmark at the display size. The Three.js scene loads after the fabric control is used and draws in response to interaction or viewport changes. Supabase product media use direct delivery.

The raw Lighthouse reports and browser captures are included in the Codex Cloud handoff.
