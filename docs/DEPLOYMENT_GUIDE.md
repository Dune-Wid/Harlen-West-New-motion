# Development and preview deployment

Use Node.js 22 or later with `npm ci`. Run `npm run build` then `npm run start -- --hostname 0.0.0.0 --port 3000` for a production-build preview. Use the host’s private HTTPS preview if sharing access. Keep the preview separate from the existing storefront’s domain.

Safe preview values:

```dotenv
HW_CATALOG_SOURCE=demo
HW_ENABLE_CHECKOUT=false
HW_ENABLE_PAYHERE=false
HW_ENABLE_INDEXING=false
```

| Variables | Use |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Authorized project URL and public key for catalogue and staff sign-in. Set `HW_CATALOG_SOURCE=supabase` explicitly to use the live data source. |
| `SUPABASE_SECRET_KEY` | Server-only storefront settings and commerce integration. Use hosting secret storage. |
| `NEXT_PUBLIC_SITE_URL` | Canonical HTTPS origin when configured. |
| `PAYHERE_MERCHANT_ID`, `PAYHERE_MERCHANT_SECRET`, `PAYHERE_SANDBOX` | Merchant integration, subject to approved staging configuration. |
| `RESEND_API_KEY`, `HW_EMAIL_FROM` | Optional transactional emails and verified sender. |

Use a Node-capable host with Next.js image optimization support for the bundled media. Existing remote Supabase product media retain RC3’s direct delivery path. After deploying a private preview, rerun the quality gates using that host and verify login with authorized test users. Never put real credentials in local documentation or CI. The redesign introduces no database migration.
