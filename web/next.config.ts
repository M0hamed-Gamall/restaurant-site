import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Produces a self-contained server bundle, which is what the Dockerfile runs.
  output: 'standalone',
};

export default nextConfig;
