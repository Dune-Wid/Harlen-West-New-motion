# Launch safety

Motion Edition keeps the RC3 checkout path, staff boundaries, order lookup, inventory reservation RPC and signed PayHere callback. Checkout, PayHere and indexing default to false in the example configuration and CI. A redirect or browser query cannot settle an order.

Development verification uses the bundled demo data and a local read-only Supabase fixture. Staging write tests, staff account checks and merchant callbacks require an authorized staging configuration and remain outstanding.

Before public commerce, the owner must confirm real product inventory, approved photography, delivery fee and coverage, published policies, support details, merchant approval and public HTTPS. RC3 also documents the need for reservation expiry, payment reconciliation, abuse protection, backups and an independent production review. See [launch readiness](LAUNCH_READINESS.md) and [security architecture](SECURITY_ARCHITECTURE.md).
