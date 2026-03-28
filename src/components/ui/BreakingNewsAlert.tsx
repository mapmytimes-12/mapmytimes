'use client'
import Link from 'next/link'
import { X } from 'lucide-react'
import { useBreakingNews }
  from '@/lib/websocket/useBreakingNews'

export default function BreakingNewsAlert() {
  const { alert, dismiss } = useBreakingNews()
  if (!alert) return null

  return (
    <div className="fixed top-24 right-4 z-[200]
      max-w-[300px] bg-[#D9231B] text-white
      rounded-xl shadow-2xl p-4
      animate-[fadeUp_0.3s_ease]">
      <div className="flex items-center
        justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-white
            rounded-full animate-pulse"/>
          <span className="text-[9px] font-bold
            tracking-[0.12em] uppercase">
            Breaking News
          </span>
        </div>
        <button onClick={dismiss}
          className="opacity-70 hover:opacity-100">
          <X size={14} />
        </button>
      </div>
      <p className="text-[13px] font-semibold
        leading-snug mb-3">{alert.title}</p>
      <Link href={`/article/${alert.slug}`}
        className="text-[11px] font-bold
          underline underline-offset-2">
        Read Now →
      </Link>
    </div>
  )
}
