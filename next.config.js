/** @type {import('next').NextConfig} */

module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'static.wattpad.com'
      },
      {
        protocol: 'https',
        hostname: 'assets-global.website-files.com'
      },
      {
        protocol: 'https',
        hostname: 'static.cegal.es'
      }
    ],
  },
  reactStrictMode: false,
}
