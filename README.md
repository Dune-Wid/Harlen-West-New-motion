# HARLEN WEST — Motion Edition

Motion Edition is the customer-facing storefront for HARLEN WEST. It starts from [Release Candidate 3](https://github.com/Dune-Wid/HARLEN_WEST_Launch_Configuration_RC3/tree/4e44c19a06b36ae419a1f38cec35822bd102e0ae) in an independent repository and preserves its administration, catalogue, inventory, order and payment contracts.

Next.js App Router, React 19, TypeScript, Tailwind CSS 4 and Supabase remain the application stack. Motion uses CSS and native browser APIs. A single deferred Three.js scene renders an illustrative fabric study. Cormorant Garamond and DM Sans are bundled locally through Fontsource. Browser checks use Playwright and axe.

## Run with the demo catalogue

Requires Node.js 22 or later and npm. From the repository root:

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The example configuration uses the bundled demo catalogue and disables checkout, PayHere and indexing. Campaign and concept product imagery are labelled in the storefront.

## Verify the release

```sh
npm test
npm run verify:release
npm run typecheck
npm run lint
npm run build
npx playwright install chromium
```

Start the demo configuration in a separate terminal with `npm run start`. Then run `npm run test:e2e` and `npm run test:fixtures`. The fixture suite starts its own Next.js and mock PostgREST servers on loopback. See [test coverage and results](docs/TEST_REPORT.md).

## Connect the existing backend

Set `HW_CATALOG_SOURCE=supabase` with the authorized `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Use an approved staging instance for interactive checks. Admin sign-in is at `/admin/login` and requires a valid Supabase staff account. Keep `SUPABASE_SECRET_KEY`, `PAYHERE_MERCHANT_SECRET` and `RESEND_API_KEY` server-side. See [environment variables and preview instructions](docs/DEPLOYMENT_GUIDE.md).

Keep all three launch flags false on previews. [Launch gates](docs/LAUNCH_SAFETY.md) describe the requirements for a commercial release.

## Project handoff

- [Design](docs/MOTION_EDITION_DESIGN.md) and [motion system](docs/MOTION_SYSTEM.md)
- [RC3 audit](docs/BASELINE_AUDIT.md) and [feature parity](docs/FRONTEND_FEATURE_PARITY.md)
- [Architecture](docs/ARCHITECTURE.md), [performance](docs/PERFORMANCE_REPORT.md) and [completion report](docs/COMPLETION_REPORT.md)
