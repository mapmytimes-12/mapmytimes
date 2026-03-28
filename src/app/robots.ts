import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: [
        '/',
        '/article/*',
        '/category/*',
        '/videos',
        '/videos/*',
        '/hindi',
        '/search',
        '/opinion',
        '/opinion/*',
        '/shows/*',
        '/live',
        '/live/archive',
        '/privacy-policy',
        '/terms-of-use',
        '/disclaimer',
        '/advertise',
        '/contact',
      ],
      disallow: ['/dashboard/*', '/api/*'],
    },
    sitemap: 'https://mapmytimes.com/sitemap.xml',
  }
}
