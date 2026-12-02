// eslint-disable-next-line @typescript-eslint/no-require-imports -- Reuse browser configuration
const config = require('./playwright.config.cjs');

module.exports = {
  ...config,
  testDir: 'tests/integration',
  use: { ...config.use, baseURL: 'http://127.0.0.1:3002' },
  webServer: [
    {
      command: 'node tests/fixtures/supabase-catalogue.mjs',
      url: 'http://127.0.0.1:54331/rest/v1/products?is_published=eq.true',
    },
    {
      command: 'npm run start -- --hostname 127.0.0.1 --port 3002',
      url: 'http://127.0.0.1:3002/',
      env: {
        NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54331',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'local-fixture-only',
        SUPABASE_SECRET_KEY: '',
        HW_CATALOG_SOURCE: 'supabase',
        HW_ENABLE_CHECKOUT: 'false',
        HW_ENABLE_PAYHERE: 'false',
        HW_ENABLE_INDEXING: 'false',
      },
    },
  ],
};
