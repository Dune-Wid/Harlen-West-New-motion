# Performance report

Lighthouse 13.6 measured the production-build homepage in headless Chromium 156 on Codex Cloud. The server used the local demo catalogue. These are lab measurements for one route.

| Metric | Mobile preset | Desktop preset |
| --- | ---: | ---: |
| Performance | 99 | 100 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| Largest contentful paint | 0.9 s | 0.3 s |
| Cumulative layout shift | 0.001 | 0.001 |
| Total blocking time | 140 ms | 0 ms |
| Total transferred | 578 KiB | 629 KiB |

The results meet the homepage lab score, LCP and CLS targets. INP requires real interaction measurements and remains unverified. Live Supabase reads, approved product photography, low-end devices, and production network conditions can change the result.

The first campaign image uses a media-specific responsive source and high fetch priority. Alternate chapters load on selection, product imagery has fixed aspect ratios, and the approved fonts are self-hosted. The optional Three.js chunk loads after the fabric control is used and draws only on demand. Remote Supabase media retain RC3’s direct image delivery path.

The raw mobile and desktop Lighthouse JSON reports and browser captures are included with the Codex Cloud handoff.
