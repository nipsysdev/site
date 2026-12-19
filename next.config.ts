import { execSync } from 'node:child_process';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

function getGitCommit(): string {
  try {
    return execSync('git rev-parse --short HEAD', { encoding: 'utf-8' }).trim();
  } catch {
    return 'unknown';
  }
}

// IPNS key the deployment is published under; stable across deploys, the
// name itself never rotates.
// The IPNS_NAME override is for local/special builds only; CI validates the baked default against the publish key.
const ipnsName = process.env.IPNS_NAME ?? 'k2k4r8ng8uzrtqb5ham8kao889m8qezu96z4w3lpinyqghum43veb6n3';

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: {
    globalNotFound: true,
  },
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  env: {
    BUILD_TIMESTAMP: new Date().toISOString(),
    BUILD_COMMIT: getGitCommit(),
    IPNS_NAME: ipnsName,
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Optimize for IPFS deployment
      config.output = {
        ...config.output,
        // Enable CORS for IPFS gateways - safe for public content
        crossOriginLoading: 'anonymous',
        // Custom chunk loading for retry logic
        chunkLoadingGlobal: 'webpackChunkRetry',
      };
    }

    return config;
  },
};

const withNextIntl = createNextIntlPlugin();
export default withBundleAnalyzer(withNextIntl(nextConfig));
