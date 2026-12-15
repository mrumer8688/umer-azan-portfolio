// STATIC_EXPORT=1 builds a static preview (no contact API, unoptimized images).
const isStatic = process.env.STATIC_EXPORT === "1";

/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(isStatic
    ? { output: "export", trailingSlash: true, images: { unoptimized: true }, assetPrefix: process.env.ASSET_PREFIX || undefined }
    : {}),
};

export default nextConfig;
