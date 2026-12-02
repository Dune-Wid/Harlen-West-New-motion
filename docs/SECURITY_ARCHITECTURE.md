# HARLEN WEST Commerce — Security and Data Flow

- Browser: Public catalog, bag and checkout UI. Holds no PayHere or Supabase server secrets.
- Next.js server: Validates checkout JSON, same-origin request, business settings and invokes privileged commerce RPC using a **server-only** Supabase secret key.
- Supabase PostgreSQL: Locks SKU inventory rows, checks publication and price in the database, creates an order and reserves quantities in one transaction. Duplicate request IDs are idempotent after commit. Guest clients have no direct table write privileges.
- Staff: Supabase SSR session + server `requireStaff` + RLS. Staff order transitions use role-checking SQL RPC. Staff cannot directly edit inventory balances.
- Payment: Hosted PayHere checkout requires merchant credentials, approved domain and callback. Signed server callback, matching order amount/currency/merchant, and database order updates; customer return URL is not a proof of payment.
- Media: Public read bucket, staff-only upload; file size and MIME signature checked by server action.
- Order confirmation: A random UUID token is required to retrieve a particular guest order's non-PII status. Keep the URL private.
- Team: Owner-only invitation and database RPC with serialized last-owner protection.
- Optional email: Provider integration with idempotency key; order persistence is never rolled back due to email delivery.

## Infrastructure still required before public launch
Bot/rate limits, independent penetration testing, production logging & monitoring, incident response, backup restore drills, abandoned-payment stock reservation expiry/reconciliation, PayHere merchant sandbox/live tests, courier operations, legal and tax review.

## No unconditional claims of completed security certification
Source-level checks cannot establish production security. Test the real deployed architecture and actual Supabase policies before enabling checkout.
