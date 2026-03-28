'use client'
import { useEffect, useState, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import { connectStomp } from './stompClient'
import { useAuth } from '@/lib/auth/useAuth'
import { getNotifications, getUnreadCount }
  from '@/lib/api/notificationApi'

export interface NotificationItem {
  id: string
  type: 'BREAKING_NEWS'|'NEW_ARTICLE'|
        'COMMENT_REPLY'|'SYSTEM'
  title: string
  message: string
  link?: string
  read: boolean
  createdAt: string
}

export function useStompNotifications() {
  const { user, isAuthenticated } = useAuth()
  const [notifications, setNotifications] =
    useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const clientRef = useRef<Client|null>(null)

  useEffect(() => {
    if (!isAuthenticated) return
    getNotifications(0,20).then(d =>
      setNotifications(d.content||[]))
    getUnreadCount().then(d =>
      setUnreadCount(d.count||0))
  }, [isAuthenticated])

  useEffect(() => {
    if (!user) return
    const token =
      localStorage.getItem('mmt_access_token')
    if (!token) return
    const c = connectStomp(token, () => {
      c.subscribe(
        `/queue/notifications/${user.id}`,
        (msg) => {
          try {
            const n: NotificationItem =
              JSON.parse(msg.body)
            setNotifications(p => [n,...p])
            setUnreadCount(p => p+1)
          } catch {}
        }
      )
    })
    clientRef.current = c
  }, [user])

  return {
    notifications, unreadCount,
    setNotifications, setUnreadCount,
    markAsRead: (id: string) => {
      setNotifications(p =>
        p.map(n => n.id===id?{...n,read:true}:n))
      setUnreadCount(p => Math.max(0,p-1))
    },
    markAllRead: () => {
      setNotifications(p =>
        p.map(n => ({...n,read:true})))
      setUnreadCount(0)
    }
  }
}
