import { MetadataRoute } from 'next'
import { getCategories, getPublishedArticles } from '@/lib/api/contentApi'
import type { Article, Category, PageResponse } from '@/types'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mapmytimes.netlify.app'
  let articles: Article[] = []
  let categories: Category[] = []
  try {
    const [articlesRes, categoriesRes] = await Promise.all([
      getPublishedArticles(0, 200, 'publishedAt,desc'),
      getCategories(),
    ])
    articles = ((articlesRes as PageResponse<Article>)?.content || []) as Article[]
    categories = (categoriesRes || []) as Category[]
  } catch {
    articles = []
    categories = []
  }

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${baseUrl}/article/${article.slug}`,
    lastModified: new Date(article.updatedAt || article.publishedAt || article.createdAt),
  }))

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${baseUrl}/category/${category.slug}`,
    lastModified: new Date(),
  }))

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, lastModified: new Date() },
    { url: `${baseUrl}/hindi`, lastModified: new Date() },
    { url: `${baseUrl}/videos`, lastModified: new Date() },
    { url: `${baseUrl}/opinion`, lastModified: new Date() },
    { url: `${baseUrl}/privacy-policy`, lastModified: new Date() },
    { url: `${baseUrl}/terms-of-use`, lastModified: new Date() },
    { url: `${baseUrl}/disclaimer`, lastModified: new Date() },
    { url: `${baseUrl}/advertise`, lastModified: new Date() },
    { url: `${baseUrl}/contact`, lastModified: new Date() },
  ]

  return [...staticRoutes, ...categoryEntries, ...articleEntries]
}
