'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Check, Trash2 } from 'lucide-react'
import { getNotifications, markNotificationRead,
  markAllNotificationsRead, deleteNotification }
  from '@/lib/api/notificationApi'
import { useStompNotifications }
  from '@/lib/websocket/useStompNotifications'
import { formatRelativeTime } from '@/lib/utils'

const FILTERS = [
  'ALL',
  'UNREAD',
  'BREAKING_NEWS',
  'NEW_ARTICLE',
  'COMMENT_REPLY',
  'SYSTEM',
] as const

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState<any[]>([])
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState('ALL')
  const { notifications: live } =
    useStompNotifications()

  useEffect(() => {
    getNotifications(page, 20).then(d => {
      setNotifs(d.content || [])
      setTotal(d.totalElements || 0)
    }).catch(() => {})
  }, [page])

  const all = [
    ...live.filter(l =>
      !notifs.find(n => n.id === l.id)),
    ...notifs
  ]

  const filtered = filter === 'ALL' ? all
    : filter === 'UNREAD' ? all.filter(n => !n.read)
    : all.filter(n => n.type === filter)

  const typeColor = (t: string) => ({
    BREAKING_NEWS: 'bg-red-100 text-red-700',
    NEW_ARTICLE:   'bg-blue-100 text-blue-700',
    COMMENT_REPLY: 'bg-green-100 text-green-700',
    SYSTEM:        'bg-gray-100 text-gray-600'
  }[t] || 'bg-gray-100 text-gray-600')

  const typeIcon = (t: string) => ({
    BREAKING_NEWS:'🔴', NEW_ARTICLE:'📰',
    COMMENT_REPLY:'💬', SYSTEM:'🔔'
  }[t] || '🔔')

  const markRead = async (id: string) => {
    await markNotificationRead(id)
    setNotifs(p => p.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const markAll = async () => {
    await markAllNotificationsRead()
    setNotifs(p => p.map(n => ({ ...n, read: true })))
  }

  const remove = async (id: string) => {
    await deleteNotification(id)
    setNotifs(p => p.filter(n => n.id !== id))
  }

  const canPrev = page > 0
  const canNext = (page + 1) * 20 < total

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-widest border transition-all
              ${filter === t ? 'bg-ink text-white border-ink' : 'bg-white dark:bg-[#1C1C1C] text-gray dark:text-gray-lt border-gray-lt/20 dark:border-white/10'}`}
          >
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] rounded-xl border border-gray-lt/10 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-paper-warm/50 dark:bg-black/20">
              <tr className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-lt/10 dark:divide-white/10">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray dark:text-gray-lt">
                    No notifications.
                  </td>
                </tr>
              ) : (
                filtered.map((n: any) => (
                  <tr key={n.id} className="text-[13px] text-ink dark:text-white/90">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-[14px] ${typeColor(n.type)}`}>
                          {typeIcon(n.type)}
                        </span>
                        <span className="text-[11px] font-bold text-gray dark:text-gray-lt">{n.type}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {n.link ? (
                        <Link href={n.link} className="hover:underline">
                          {n.title}
                        </Link>
                      ) : (
                        n.title
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray dark:text-gray-lt">
                      <div className="line-clamp-2">{n.message}</div>
                    </td>
                    <td className="px-4 py-3 text-gray dark:text-gray-lt">
                      {formatRelativeTime(n.createdAt || n.created_at || '')}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block w-2 h-2 rounded-full ${n.read ? 'bg-gray-300' : 'bg-red'}`} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {!n.read && (
                          <button
                            onClick={() => void markRead(n.id)}
                            className="w-8 h-8 rounded-lg border border-gray-lt/20 dark:border-white/10 hover:border-ink dark:hover:border-white flex items-center justify-center"
                            aria-label="Mark read"
                          >
                            <Check size={14} />
                          </button>
                        )}
                        <button
                          onClick={() => void remove(n.id)}
                          className="w-8 h-8 rounded-lg border border-gray-lt/20 dark:border-white/10 hover:border-red flex items-center justify-center"
                          aria-label="Delete"
                        >
                          <Trash2 size={14} className="text-red" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="text-[12px] text-gray dark:text-gray-lt">
          Showing {notifs.length} of {total}
        </div>
        <div className="flex items-center gap-2">
          <button
            disabled={!canPrev}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className={`px-4 h-9 rounded-lg border text-[12px] font-bold
              ${canPrev ? 'bg-white dark:bg-[#1C1C1C] border-gray-lt/20 dark:border-white/10' : 'opacity-40 pointer-events-none bg-white dark:bg-[#1C1C1C] border-gray-lt/20 dark:border-white/10'}`}
          >
            Prev
          </button>
          <button
            disabled={!canNext}
            onClick={() => setPage((p) => p + 1)}
            className={`px-4 h-9 rounded-lg border text-[12px] font-bold
              ${canNext ? 'bg-white dark:bg-[#1C1C1C] border-gray-lt/20 dark:border-white/10' : 'opacity-40 pointer-events-none bg-white dark:bg-[#1C1C1C] border-gray-lt/20 dark:border-white/10'}`}
          >
            Next
          </button>
          <button
            onClick={() => void markAll()}
            className="px-4 h-9 rounded-lg bg-ink text-white text-[12px] font-bold"
          >
            Mark all read
          </button>
        </div>
      </div>
    </div>
  )
}
