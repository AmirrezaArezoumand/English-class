import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // A self-contained server for the Docker image. The certificate fonts are read
  // from disk at run time, so file tracing has to be told about them.
  output: "standalone",
  outputFileTracingIncludes: { "/certificates/\\[code\\]/pdf": ["./src/features/learning/fonts/**"] },
  // The floating badge covered the bottom navigation while testing on a phone size.
  devIndicators: false,
  images: { formats: ["image/webp"] },
};

export default nextConfig;
