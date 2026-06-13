/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  basePath: '/counteroffer',
  trailingSlash: true,
};

module.exports = nextConfig;
