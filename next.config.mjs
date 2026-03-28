/** @type {import('next').NextConfig} */
const isNetlify = process.env.NETLIFY === 'true'
const nextConfig = {
  ...(isNetlify ? {} : { output: 'standalone' }),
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
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE,OPTIONS' },
        ],
      },
    ];
  },
};

export default nextConfig;
