import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The floating badge covered the bottom navigation while testing on a phone size.
  devIndicators: false,
};

export default nextConfig;
