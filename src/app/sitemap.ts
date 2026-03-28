import { MetadataRoute } from 'next'
import { getArticleSlugs, getCategories } from '@/lib/supabase/queries'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticleSlugs()
  const categories = await getCategories()

  const articleEntries: MetadataRoute.Sitemap = articles.map((article: any) => ({
    url: `https://mapmytimes.com/article/${article.slug}`,
    lastModified: new Date(article.published_at),
  }))

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category: any) => ({
    url: `https://mapmytimes.com/category/${category.slug}`,
    lastModified: new Date(),
  }))

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: 'https://mapmytimes.com', lastModified: new Date() },
    { url: 'https://mapmytimes.com/hindi', lastModified: new Date() },
    { url: 'https://mapmytimes.com/videos', lastModified: new Date() },
    { url: 'https://mapmytimes.com/opinion', lastModified: new Date() },
    { url: 'https://mapmytimes.com/privacy-policy', lastModified: new Date() },
    { url: 'https://mapmytimes.com/terms-of-use', lastModified: new Date() },
    { url: 'https://mapmytimes.com/disclaimer', lastModified: new Date() },
    { url: 'https://mapmytimes.com/advertise', lastModified: new Date() },
    { url: 'https://mapmytimes.com/contact', lastModified: new Date() },
  ]

  return [...staticRoutes, ...categoryEntries, ...articleEntries]
}
