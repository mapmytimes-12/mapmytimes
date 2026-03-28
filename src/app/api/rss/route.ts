import { NextResponse } from 'next/server'
import { getPublishedArticles } from '@/lib/api/contentApi'
import type { Article, PageResponse } from '@/types'

const siteUrl = 'https://mapmytimes.com'

function escapeXml(input: string) {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

export async function GET() {
  let articles: Article[] = []
  try {
    const res = (await getPublishedArticles(0, 50, 'publishedAt,desc')) as PageResponse<Article>
    articles = (res?.content || []) as Article[]
  } catch {
    articles = []
  }

  const items = articles
    .map((a) => {
      const link = `${siteUrl}/article/${a.slug}`
      const pubDate = a.publishedAt || a.createdAt
      return `
        <item>
          <title>${escapeXml(a.title)}</title>
          <link>${link}</link>
          <guid isPermaLink="true">${link}</guid>
          <pubDate>${new Date(pubDate).toUTCString()}</pubDate>
          ${a.excerpt ? `<description><![CDATA[${a.excerpt}]]></description>` : ''}
        </item>
      `.trim()
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>MapMyTimes</title>
    <link>${siteUrl}</link>
    <description>India&apos;s Voice, Your Story</description>
    <language>en-IN</language>
    ${items}
  </channel>
</rss>`

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}
