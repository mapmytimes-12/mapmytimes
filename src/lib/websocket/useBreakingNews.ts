'use client'
import { useEffect, useState } from 'react'
import { connectStomp } from './stompClient'

export interface BreakingAlert {
  title: string
  slug: string
  image?: string
  category?: string
}

export function useBreakingNews() {
  const [alert, setAlert] =
    useState<BreakingAlert|null>(null)

  useEffect(() => {
    const c = connectStomp(undefined, () => {
      c.subscribe('/topic/breaking-news', (msg) => {
        try {
          setAlert(JSON.parse(msg.body))
          setTimeout(() => setAlert(null), 8000)
        } catch {}
      })
    })
  }, [])

  return { alert, dismiss: () => setAlert(null) }
}
