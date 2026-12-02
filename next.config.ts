import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: { serverActions: { bodySizeLimit: '9mb' } },
  poweredByHeader: false,
  // Phase 1 uses optimized, bundled WebP assets. Hosting integration to be
  // validated before enabling image optimization on Cloudflare.
};

export default nextConfig;
