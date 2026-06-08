/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: "/notes",
  assetPrefix: "/notes",
  env: {
    NEXT_PUBLIC_BASE_PATH: "/notes",
  },
  serverExternalPackages: ["sql.js"],
};

export default nextConfig;
