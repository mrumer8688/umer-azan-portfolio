import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a static preview (no contact API, unoptimized images).
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(isStatic
    ? { output: "export", trailingSlash: true, images: { unoptimized: true }, assetPrefix: process.env.ASSET_PREFIX || undefined }
    : {}),
};

export default nextConfig;
