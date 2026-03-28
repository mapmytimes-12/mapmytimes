"use client";

import { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Users, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  ChevronRight,
  Eye,
  Share2,
  Activity,
  Calendar
} from "lucide-react";
import { getDashboardStats, getTrendingArticles } from "@/lib/supabase/queries";
import { Article } from "@/types";
import clsx from "clsx";

export default function AnalyticsPage() {
  const [stats, setStats] = useState({
    totalArticles: 0,
    publishedToday: 0,
    totalViews: 0,
    breakingCount: 0
  });
  const [trending, setTrending] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<"today" | "7" | "30">("7");

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const [statsData, trendingData] = await Promise.all([
        getDashboardStats(),
        getTrendingArticles(10)
      ]);
      setStats(statsData);
      setTrending(trendingData);
      setLoading(false);
    }
    fetchData();
  }, [timeRange]);

  const statsCards = [
    { label: "Total Views", value: stats.totalViews.toLocaleString(), icon: Eye, trend: "+12.5%", isUp: true },
    { label: "Unique Visitors", value: "12,450", icon: Users, trend: "+5.2%", isUp: true },
    { label: "Avg Read Time", value: "3m 45s", icon: Clock, trend: "-2.1%", isUp: false },
    { label: "Bounce Rate", value: "42.8%", icon: Activity, trend: "-1.5%", isUp: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="font-playfair text-2xl font-black text-ink">Analytics & Insights</h1>
        
        <div className="flex bg-white border border-gray-lt/20 p-1 rounded-lg shadow-sm">
          {[
            { id: "today", label: "Today" },
            { id: "7", label: "7 Days" },
            { id: "30", label: "30 Days" }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTimeRange(t.id as any)}
              className={clsx(
                "px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all",
                timeRange === t.id ? "bg-ink text-white shadow-md" : "text-gray-lt hover:text-ink"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Real-time Strip */}
      <div className="bg-ink text-white rounded-2xl p-4 flex items-center gap-4 shadow-xl border border-white/10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-red/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:bg-red/20 transition-all duration-700" />
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full border border-white/5">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/90">Live Now</span>
        </div>
        <p className="text-sm font-medium flex-1">
          <span className="font-black text-white text-lg">32</span> people are reading MapMyTimes right now
        </p>
        <div className="hidden lg:flex items-center gap-4 text-[11px] font-bold text-white/60">
          <span className="uppercase tracking-widest">Active stories:</span>
          {trending.slice(0, 3).map((a, i) => (
            <div key={i} className="flex items-center gap-1.5 max-w-[150px] truncate hover:text-white transition-colors cursor-pointer">
              <span className="text-red">#{i+1}</span>
              <span className="truncate font-medium">{a.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statsCards.map((card, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-gray-lt/10 shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-paper flex items-center justify-center text-gray-lt group-hover:bg-red group-hover:text-white transition-all duration-300">
                <card.icon size={20} />
              </div>
              <div className={clsx(
                "flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border",
                card.isUp ? "bg-green-50 text-green-700 border-green-100" : "bg-red/5 text-red border-red/10"
              )}>
                {card.isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {card.trend}
              </div>
            </div>
            <p className="text-[11px] font-bold text-gray uppercase tracking-widest mb-1">{card.label}</p>
            <h3 className="text-2xl font-black text-ink">{card.value}</h3>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Line Chart: Views over 7 days */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-lt/10 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-black uppercase tracking-wider text-ink">Views Over Time</h3>
            <TrendingUp size={16} className="text-red" />
          </div>
          <div className="h-48 relative flex items-end justify-between px-2 gap-4">
            <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none">
              <path
                d="M 0 80 Q 50 20, 100 60 T 200 30 T 300 90 T 400 40 T 500 70"
                fill="none"
                stroke="#D9231B"
                strokeWidth="3"
                strokeLinecap="round"
                className="drop-shadow-[0_4px_10px_rgba(217,35,27,0.3)]"
              />
              <path
                d="M 0 80 Q 50 20, 100 60 T 200 30 T 300 90 T 400 40 T 500 70 V 200 H 0 Z"
                fill="url(#gradient)"
                className="opacity-10"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#D9231B" />
                  <stop offset="100%" stopColor="#D9231B" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <span key={day} className="text-[9px] font-black text-gray-lt uppercase tracking-widest z-10">{day}</span>
            ))}
          </div>
        </div>

        {/* Bar Chart: Top Categories */}
        <div className="bg-white rounded-2xl p-6 border border-gray-lt/10 shadow-sm">
          <h3 className="text-sm font-black uppercase tracking-wider text-ink mb-6">Top Categories</h3>
          <div className="space-y-4">
            {[
              { label: "Politics", val: 85 },
              { label: "Tech", val: 65 },
              { label: "Business", val: 45 },
              { label: "Sports", val: 30 },
              { label: "Health", val: 20 },
            ].map((cat, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-wider">
                  <span className="text-gray">{cat.label}</span>
                  <span className="text-ink">{cat.val}%</span>
                </div>
                <div className="h-1.5 bg-paper rounded-full overflow-hidden">
                  <div className="h-full bg-red rounded-full transition-all duration-1000" style={{ width: `${cat.val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Donut Chart: Lang Distribution */}
        <div className="bg-white rounded-2xl p-6 border border-gray-lt/10 shadow-sm">
          <h3 className="text-sm font-black uppercase tracking-wider text-ink mb-6">Language Split</h3>
          <div className="flex flex-col items-center gap-6">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="56" stroke="#F5F3EE" strokeWidth="12" fill="transparent" />
                <circle 
                  cx="64" cy="64" r="56" 
                  stroke="#D9231B" 
                  strokeWidth="12" 
                  fill="transparent" 
                  strokeDasharray="351.85" 
                  strokeDashoffset="87.96" 
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-ink">75%</span>
                <span className="text-[9px] font-bold text-gray-lt uppercase">English</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 w-full">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-red" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">EN (75%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-paper" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">HI (25%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Articles Table */}
      <div className="bg-white rounded-2xl border border-gray-lt/10 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-lt/10 flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-ink">Highest Performing Stories</h3>
          <button className="text-xs font-bold text-red hover:underline flex items-center gap-1 uppercase tracking-widest">
            View full report <ChevronRight size={14} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-paper text-[10px] text-gray font-black uppercase tracking-widest border-b border-gray-lt/10">
              <tr>
                <th className="px-6 py-4 text-left">Rank</th>
                <th className="px-6 py-4 text-left">Story Headline</th>
                <th className="px-6 py-4 text-left">Category</th>
                <th className="px-6 py-4 text-left">Views</th>
                <th className="px-6 py-4 text-left">Avg Time</th>
                <th className="px-6 py-4 text-right">Shares</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-lt/5">
              {trending.map((a, i) => (
                <tr key={a.id} className="hover:bg-paper transition-colors group">
                  <td className="px-6 py-4">
                    <span className="font-playfair text-xl text-gray-lt font-black group-hover:text-red transition-colors">0{i+1}</span>
                  </td>
                  <td className="px-6 py-4 min-w-[300px]">
                    <span className="text-xs font-bold text-ink hover:text-red cursor-pointer transition-colors block line-clamp-1">{a.title}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray bg-paper px-2 py-0.5 rounded-md">
                      {a.category?.name}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                      <Eye size={12} className="text-gray-lt" />
                      {a.views.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-medium text-gray">4m 12s</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5 text-xs font-bold text-ink">
                      <Share2 size={12} className="text-gray-lt" />
                      {(a.views / 120).toFixed(0)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
