'use client'
import { useArticleRealtime }
  from '@/lib/websocket/useArticleRealtime'
import CommentSection
  from '@/components/ui/CommentSection'

export default function ArticleClient({
  articleId, slug
}: { articleId: string; slug: string }) {
  const { liveComments, viewerCount } =
    useArticleRealtime(articleId)

  return (
    <>
      {viewerCount > 1 && (
        <div className="flex items-center gap-2
          text-[12px] text-gray my-4">
          <span className="w-2 h-2 bg-green-500
            rounded-full animate-pulse" />
          {viewerCount} people reading this now
        </div>
      )}
      <CommentSection
        articleId={articleId}
        slug={slug}
        liveComments={liveComments}
      />
    </>
  )
}
