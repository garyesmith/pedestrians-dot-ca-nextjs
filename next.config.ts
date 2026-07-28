import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co', // Matches all Supabase project domains
        port: '',
        pathname: '/storage/v1/**', // Targets the storage API endpoints
      },
    ],
  },
};

export default nextConfig;
