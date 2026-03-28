import { getArticlesByAuthor } from "@/lib/api/contentApi";
import { notFound } from "next/navigation";
import Image from "next/image";
import NewsCard from "@/components/ui/NewsCard";
import { Twitter, Mail, Globe, MapPin, Calendar, FileText, Eye } from "lucide-react";
import { format } from "date-fns";
import type { Article, Author, PageResponse } from "@/types";

interface JournalistPageProps {
  params: {
    id: string;
  };
}

export default async function JournalistPage({ params }: JournalistPageProps) {
  const res = (await getArticlesByAuthor(params.id, 0, 9)) as PageResponse<Article>;
  const articles = (res?.content || []) as Article[];
  const author = (articles[0]?.author || null) as Author | null;
  if (!author) notFound();
  const totalViews = articles.reduce((acc, curr) => acc + (curr.viewCount || 0), 0);

  return (
    <main className="space-y-0">
      {/* Hero Section */}
      <div className="bg-paper-warm border-b border-gray-lt/10">
        <div className="max-w-[1280px] mx-auto px-6 py-16 md:py-24">
          <div className="flex flex-col md:flex-row gap-12 items-start">
            <div className="relative w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-paper shadow-2xl shrink-0">
              {author.avatarUrl ? (
                <Image src={author.avatarUrl} alt={author.name} fill className="object-cover" />
              ) : (
                <div className="w-full h-full bg-paper-warm flex items-center justify-center text-gray-lt">
                  <span className="text-4xl font-black">{author.name.charAt(0)}</span>
                </div>
              )}
            </div>
            
            <div className="space-y-6 flex-1">
              <div className="space-y-2">
                <span className="text-red font-black uppercase tracking-[0.2em] text-[11px]">{author.role || 'Staff Journalist'}</span>
                <h1 className="font-playfair text-4xl md:text-6xl font-black text-ink leading-none">{author.name}</h1>
                {author.nameHindi && <p className="font-deva text-2xl text-gray">{author.nameHindi}</p>}
              </div>

              <p className="text-gray text-lg md:text-xl leading-relaxed max-w-3xl font-dm">
                {author.bio || `${author.name} is a dedicated journalist at MapMyTimes covering essential stories from Tier 2 India.`}
              </p>

              <div className="flex flex-wrap gap-6 text-xs font-black uppercase tracking-widest text-gray">
                <span className="flex items-center gap-2"><MapPin size={14} className="text-red" /> Chhindwara, MP</span>
                <span className="flex items-center gap-2"><Calendar size={14} className="text-red" /> Joined {format(new Date(), "MMMM yyyy")}</span>
                <div className="flex gap-4 border-l border-gray-lt/20 pl-6">
                  <Twitter size={16} className="hover:text-red cursor-pointer transition-colors" />
                  <Mail size={16} className="hover:text-red cursor-pointer transition-colors" />
                  <Globe size={16} className="hover:text-red cursor-pointer transition-colors" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="border-b border-gray-lt/10 bg-paper">
        <div className="max-w-[1280px] mx-auto px-6 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-1">
              <span className="text-[10px] font-black text-gray uppercase tracking-widest block">Articles Published</span>
              <div className="flex items-center gap-3">
                <FileText size={20} className="text-red" />
                <span className="text-2xl font-black text-ink">{articles.length}</span>
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-black text-gray uppercase tracking-widest block">Total Engagement</span>
              <div className="flex items-center gap-3">
                <Eye size={20} className="text-red" />
                <span className="text-2xl font-black text-ink">{totalViews.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stories Grid */}
      <div className="max-w-[1280px] mx-auto px-6 py-16 space-y-12">
        <h2 className="font-playfair text-3xl font-black text-ink italic border-b-2 border-ink pb-4 inline-block">Latest Stories</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.length > 0 ? (
            articles.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))
          ) : (
            <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-lt/20 rounded-3xl">
              <p className="text-gray font-medium">No stories published yet.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
