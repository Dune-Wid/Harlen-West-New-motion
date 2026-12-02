# Frontend feature parity

| Area | RC3 contract | Motion Edition and verification |
| --- | --- | --- |
| Home, navigation and occasion browsing | Three chapters and three occasion slugs | New campaign, manual/auto controls, reduced-motion pause, mobile navigation and editorial collection covers. Browser checks exercise chapter and collection links. |
| Search, shop and filters | Published product data, named families and colours, price sort | Same endpoint, multi-term matching, loading/error feedback, URL-backed filters and sorting. Browser tests exercise demo results, no matches and a service failure. |
| Product pages and gallery | Slug route, uploaded media priority, genuine variants | Accessible image navigation, enlarged view, colour-linked route, size reset and stock-aware purchase. Local Supabase fixture verifies uploaded media and unavailable sizes. |
| Wishlist, comparison and shopping bag | Local persistence and at most three compared shirts | Same saved ID and line schema, semantic comparison table, updated cart totals and removal. Chromium checks reload persistence and quantity changes. |
| Checkout and order confirmation/status | Actual district data, COD and PayHere gates, server-verified pricing, token-scoped order lookup | Existing forms and APIs with storefront presentation and status announcements. Browser and Node checks cover disabled requests and return without a valid order. Live checkout requires staging approval. |
| Fit guide, story and contact | Existing fit guidance, brand statement and configured support channels | Refined typography and layout. Home/about preserve RC3 brand information and the fit guide preserves sizing caveats. Informational routes are included in smoke checks. |
| Shipping, returns, privacy and terms | Owner-configured content and explicit pending states | Same settings reads and controlled pending states with updated storefront styles. |
| Admin login, catalogue, media, inventory, orders, team, settings | Supabase Auth, role checks, RLS, existing staff controls | Original files, proxy, routes and SQL kept. Verify unauthenticated denial and existing source-level contracts. Authenticated operations require authorized staging. |
| Supabase, inventory and PayHere | Original schema, public catalogue/availability mapping, private orders and signed payment callback | Original server modules and SQL retained. Catalogue tested against localhost fixtures. Live database and merchant verification remain outstanding. |
