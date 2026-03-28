'use client'
import { useEffect, useState, useCallback } from 'react'
import { connectStomp, publishMessage }
  from './stompClient'

export interface LiveComment {
  id: string
  content: string
  authorId: string
  authorName: string
  authorAvatar?: string
  articleId: string
  createdAt: string
}

export function useArticleRealtime(articleId: string) {
  const [liveComments, setLiveComments] =
    useState<LiveComment[]>([])
  const [viewerCount, setViewerCount] = useState(0)

  useEffect(() => {
    if (!articleId) return
    const token =
      localStorage.getItem('mmt_access_token') || ''

    const c = connectStomp(token, () => {
      c.subscribe(
        `/topic/article/${articleId}/comments`,
        (msg) => {
          try {
            setLiveComments(p =>
              [...p, JSON.parse(msg.body)])
          } catch {}
        }
      )
      c.subscribe(
        `/topic/article/${articleId}/viewers`,
        (msg) => {
          try {
            const d = JSON.parse(msg.body)
            setViewerCount(
              typeof d==='number' ? d : d.count||0)
          } catch {}
        }
      )
      publishMessage('/app/article.view', {articleId})
    })
  }, [articleId])

  const sendLiveComment = useCallback(
    (content: string) => {
      publishMessage('/app/comment.send',
        {articleId, content})
    }, [articleId]
  )

  return { liveComments, viewerCount, sendLiveComment }
}
