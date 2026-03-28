'use client'
import { useState } from 'react'
import { Bell } from 'lucide-react'
import Link from 'next/link'
import { useStompNotifications }
  from '@/lib/websocket/useStompNotifications'
import { markNotificationRead,
  markAllNotificationsRead }
  from '@/lib/api/notificationApi'
import { formatRelativeTime } from '@/lib/utils'

const typeIcon = (t: string) =>
  ({BREAKING_NEWS:'🔴',NEW_ARTICLE:'📰',
    COMMENT_REPLY:'💬',SYSTEM:'🔔'}[t] || '🔔')

const typeColor = (t: string) =>
  ({BREAKING_NEWS:'bg-red-100 text-red-700',
    NEW_ARTICLE:'bg-blue-100 text-blue-700',
    COMMENT_REPLY:'bg-green-100 text-green-700',
    SYSTEM:'bg-gray-100 text-gray-600'}[t]
    || 'bg-gray-100 text-gray-600')

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const { notifications, unreadCount,
    markAsRead, markAllRead } =
    useStompNotifications()

  const handleRead = async (id: string) => {
    await markNotificationRead(id)
    markAsRead(id)
  }

  const handleReadAll = async () => {
    await markAllNotificationsRead()
    markAllRead()
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="relative w-9 h-9 rounded-full
          border border-gray-200 dark:border-white/20
          flex items-center justify-center
          hover:border-[#D9231B] transition-all">
        <Bell size={16} className="text-gray
          dark:text-white/70" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1
            bg-[#D9231B] text-white text-[9px]
            font-bold w-4 h-4 rounded-full
            flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40"
            onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12
            w-[340px] bg-white dark:bg-[#1C1C1C]
            border border-gray-100 dark:border-white/10
            rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="flex items-center
              justify-between px-4 py-3 border-b
              border-gray-100 dark:border-white/10">
              <span className="font-semibold
                text-[14px] dark:text-white">
                Notifications
              </span>
              {unreadCount > 0 && (
                <button onClick={handleReadAll}
                  className="text-[11px] text-[#D9231B]
                    font-medium hover:underline">
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-[380px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="text-center py-10
                  text-gray text-[13px]">
                  No notifications yet
                </div>
              ) : notifications.slice(0,15).map(n => (
                <div key={n.id}
                  onClick={() => handleRead(n.id)}
                  className={`flex gap-3 px-4 py-3
                    border-b border-gray-50
                    dark:border-white/5 cursor-pointer
                    hover:bg-gray-50
                    dark:hover:bg-white/5 transition
                    ${!n.read
                      ? 'bg-red-50/50 dark:bg-red-900/10'
                      : ''}`}>
                  <div className={`w-8 h-8 rounded-full
                    flex items-center justify-center
                    text-[14px] flex-shrink-0
                    ${typeColor(n.type)}`}>
                    {typeIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px]
                      font-semibold dark:text-white
                      leading-snug">{n.title}</div>
                    <div className="text-[11.5px]
                      text-gray dark:text-white/50
                      mt-0.5 line-clamp-2">
                      {n.message}
                    </div>
                    <div className="text-[10px]
                      text-gray-400 mt-1">
                      {formatRelativeTime(n.createdAt)}
                    </div>
                  </div>
                  {!n.read && (
                    <div className="w-2 h-2
                      bg-[#D9231B] rounded-full
                      flex-shrink-0 mt-1" />
                  )}
                </div>
              ))}
            </div>
            <div className="px-4 py-3 border-t
              border-gray-100 dark:border-white/10
              text-center">
              <Link href="/dashboard/notifications"
                onClick={() => setOpen(false)}
                className="text-[12px] text-[#D9231B]
                  font-semibold hover:underline">
                View All Notifications →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
