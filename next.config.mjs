/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['images.unsplash.com', 'xbgtsdmgmgabtvwqkdra.supabase.co'],
    formats: ['image/avif', 'image/webp'],
  },
  i18n: {
    locales: ['en', 'hi'],
    defaultLocale: 'en',
  },
  experimental: {
    optimizeCss: true,
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
};

export default nextConfig;
