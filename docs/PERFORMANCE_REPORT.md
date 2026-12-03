# The Colombo edit performance report

Lighthouse 13.6 measured the production-build homepage in headless Chromium on Codex Cloud on December 3, 2026. The server used the bundled demo catalogue. These are lab results for one route.

| Metric | Mobile preset | Desktop preset |
| --- | ---: | ---: |
| Performance | 96 | 100 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| Largest contentful paint | 2.74 s | 0.65 s |
| Cumulative layout shift | 0.0011 | 0.0011 |
| Total blocking time | 56 ms | 0 ms |
| Total transferred | 559 KiB | 625 KiB |

The scores and layout shift meet the project targets. Simulated mobile LCP exceeded the 2.5 s target by 0.24 s. Lighthouse identified the mobile campaign crop as the LCP element and confirmed early discovery, eager loading and high fetch priority. Real-user INP and LCP need measurements under live conditions with the approved catalogue photos.

The first campaign image uses a responsive WebP source and alternate chapters load on selection. The header uses lossless WebP versions of the original wordmark at the display size. The Three.js scene loads after the fabric control is used and draws in response to interaction or viewport changes. Supabase product media use direct delivery.

The raw Lighthouse reports and browser captures are included in the Codex Cloud handoff.
