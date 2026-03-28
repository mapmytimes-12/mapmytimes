"use server";

import { cookies as nextCookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { Article, Category, Author, Show, Video, Database, ArticleComment } from "@/types";

const mapArticle = (row: any): Article => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  titleHindi: row.title_hindi,
  excerpt: row.excerpt,
  content: row.content,
  categoryId: row.category_id,
  authorId: row.author_id,
  publishedAt: row.published_at,
  imageUrl: row.image_url,
  tags: row.tags,
  lang: row.lang,
  isBreaking: row.is_breaking || false,
  isFeatured: row.is_featured || false,
  readTime: row.read_time,
  verdict: row.verdict,
  views: row.views || 0,
  status: row.status,
  statusHistory: row.status_history,
  reviewNotes: row.review_notes,
  reviewedBy: row.reviewed_by,
  reviewedAt: row.reviewed_at,
  assignedTo: row.assigned_to,
  assignedBy: row.assigned_by,
  createdAt: row.created_at,
  category: row.categories ? {
    id: row.categories.id,
    slug: row.categories.slug,
    name: row.categories.name,
    nameHindi: row.categories.name_hindi,
    color: row.categories.color,
  } : undefined,
  author: row.authors ? {
    id: row.authors.id,
    name: row.authors.name,
    nameHindi: row.authors.name_hindi,
    role: row.authors.role,
    avatarUrl: row.authors.avatar_url,
    bio: row.authors.bio,
    userId: row.authors.user_id,
  } : undefined,
});

const cookies = () => {
  try {
    return nextCookies();
  } catch {
    return {
      getAll() {
        return [];
      },
      set() {
        return;
      },
    } as any;
  }
};

export async function getBreakingNews(): Promise<string[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data } = await supabase
      .from('articles')
      .select('title')
      .eq('is_breaking', true)
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(8) as { data: { title: string }[] | null };

    if (data) {
      return data.map(a => a.title);
    }
  } catch (error) {
    console.error('Error fetching breaking news titles:', error);
  }

  // Fallback headlines
  return [
    "Parliament Session: Opposition walkout over economic data",
    "RBI cuts repo rate by 25bps — EMIs set to fall",
    "India GDP growth at 7.2% — IMF Report FY26",
    "Madhya Pradesh announces new industrial policy 2026",
    "T20 World Cup squad announced; Gill named captain"
  ];
}

export async function getArticles(limit: number, category?: string, lang?: 'en' | 'hi') {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    let query = supabase
      .from('articles')
      .select('*, categories(*), authors(*)')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(limit);

    if (category) query = query.eq('categories.slug', category);
    if (lang) query = query.eq('lang', lang);

    const { data, error } = await query as { data: any[] | null; error: any };
    if (error) throw error;
    return (data || []).map(mapArticle);
  } catch (error) {
    console.error('Error fetching articles:', error);
    return [];
  }
}

export async function getBreakingArticles(limit: number = 10) {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*, categories(*), authors(*)')
      .eq('status', 'published')
      .eq('is_breaking', true)
      .order('published_at', { ascending: false })
      .limit(limit) as { data: any[] | null; error: any };

    if (error) throw error;
    return (data || []).map(mapArticle);
  } catch (error) {
    console.error('Error fetching breaking articles:', error);
    return [];
  }
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*, categories(*), authors(*)')
      .eq('slug', slug)
      .single() as { data: any | null; error: any };

    if (error) throw error;
    return data ? mapArticle(data) : null;
  } catch (error) {
    console.error(`Error fetching article by slug ${slug}:`, error);
    return null;
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .maybeSingle() as { data: Database['public']['Tables']['categories']['Row'] | null; error: any };

    if (error) throw error;
    if (!data) return null;
    
    return {
      id: data.id,
      slug: data.slug,
      name: data.name,
      nameHindi: data.name_hindi,
      color: data.color,
    };
  } catch (error) {
    console.error(`Error fetching category by slug ${slug}:`, error);
    return null;
  }
}

export async function getAuthors(): Promise<Author[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('authors')
      .select('*')
      .order('name', { ascending: true }) as { data: Database['public']['Tables']['authors']['Row'][] | null; error: any };

    if (error) throw error;
    return (data || []).map(row => ({
      id: row.id,
      name: row.name,
      nameHindi: row.name_hindi,
      role: row.role,
      avatarUrl: row.avatar_url,
      bio: row.bio,
      userId: row.user_id,
    }));
  } catch (error) {
    console.error('Error fetching authors:', error);
    return [];
  }
}

export async function getFeaturedArticle(): Promise<Article | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*, categories(*), authors(*)')
      .eq('is_featured', true)
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(1)
      .single() as { data: any | null; error: any };

    if (error) throw error;
    return data ? mapArticle(data) : null;
  } catch (error) {
    console.error('Error fetching article:', error);
    return null;
  }
}

export async function getArticleSlugs() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('slug, published_at')
      .eq('status', 'published') as { data: { slug: string; published_at: string }[] | null; error: any };

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching article slugs:', error);
    return [];
  }
}

export async function getCategories(): Promise<Category[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true }) as { data: Database['public']['Tables']['categories']['Row'][] | null; error: any };

    if (error) throw error;
    return (data || []).map(row => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      nameHindi: row.name_hindi,
      color: row.color,
    }));
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export async function getShows(): Promise<Show[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('shows')
      .select('*')
      .order('name', { ascending: true }) as { data: Database['public']['Tables']['shows']['Row'][] | null; error: any };

    if (error) throw error;
    return (data || []).map(row => ({
      id: row.id,
      name: row.name,
      nameHindi: row.name_hindi,
      time: row.time,
      imageUrl: row.image_url,
      isLive: row.is_live,
    }));
  } catch (error) {
    console.error('Error fetching shows:', error);
    return [];
  }
}

export async function getTrendingArticles(limit: number): Promise<Article[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*, categories(*), authors(*)')
      .eq('status', 'published')
      .order('views', { ascending: false })
      .limit(limit) as { data: any[] | null; error: any };

    if (error) throw error;
    return (data || []).map(mapArticle);
  } catch (error) {
    console.error('Error fetching trending articles:', error);
    return [];
  }
}

export async function getLiveShow(): Promise<Show | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('shows')
      .select('*')
      .eq('is_live', true)
      .limit(1)
      .maybeSingle() as { data: Database['public']['Tables']['shows']['Row'] | null; error: any };

    if (error) throw error;
    if (!data) return null;
    
    return {
      id: data.id,
      name: data.name,
      nameHindi: data.name_hindi,
      time: data.time,
      imageUrl: data.image_url,
      isLive: data.is_live,
    };
  } catch (error) {
    console.error('Error fetching live show:', error);
    return null;
  }
}

export async function getShowBySlug(slug: string): Promise<Show | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    // Note: Assuming shows table has a slug column. If not, we might need to filter by name.
    // For now, let's try to filter by a slugified name or add slug to schema.
    const { data, error } = await supabase
      .from('shows')
      .select('*')
      .ilike('name', slug.replace(/-/g, ' '))
      .maybeSingle() as { data: Database['public']['Tables']['shows']['Row'] | null; error: any };

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      name: data.name,
      nameHindi: data.name_hindi,
      time: data.time,
      imageUrl: data.image_url,
      isLive: data.is_live,
    };
  } catch (error) {
    console.error(`Error fetching show ${slug}:`, error);
    return null;
  }
}

export async function getArticlesByTag(tag: string, limit: number = 20): Promise<Article[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*, categories(*), authors(*)')
      .contains('tags', [tag])
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(limit) as { data: any[] | null; error: any };

    if (error) throw error;
    return (data || []).map(mapArticle);
  } catch (error) {
    console.error(`Error fetching articles for tag ${tag}:`, error);
    return [];
  }
}

export async function getAuthorById(id: string): Promise<Author | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('authors')
      .select('*')
      .eq('id', id)
      .maybeSingle() as { data: Database['public']['Tables']['authors']['Row'] | null; error: any };

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      name: data.name,
      nameHindi: data.name_hindi,
      role: data.role,
      avatarUrl: data.avatar_url,
      bio: data.bio,
      userId: data.user_id,
    };
  } catch (error) {
    console.error(`Error fetching author ${id}:`, error);
    return null;
  }
}

export async function getArticlesByAuthor(authorId: string, limit: number = 20): Promise<Article[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*, categories(*), authors(*)')
      .eq('author_id', authorId)
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(limit) as { data: any[] | null; error: any };

    if (error) throw error;
    return (data || []).map(mapArticle);
  } catch (error) {
    console.error(`Error fetching articles for author ${authorId}:`, error);
    return [];
  }
}

export async function getVideosByShow(showId?: string): Promise<Video[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    let query = supabase
      .from('videos')
      .select('*, shows(*)')
      .order('published_at', { ascending: false });

    if (showId) query = query.eq('show_id', showId);

    const { data, error } = await query as { data: any[] | null; error: any };
    if (error) throw error;
    return (data || []).map(row => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      thumbnailUrl: row.thumbnail_url,
      duration: row.duration,
      showId: row.show_id,
      publishedAt: row.published_at,
      description: row.description,
      tags: row.tags,
      views: row.views,
      type: row.type,
      episodeNumber: row.episode_number,
      seasonNumber: row.season_number,
      show: row.shows ? {
        id: row.shows.id,
        name: row.shows.name,
        nameHindi: row.shows.name_hindi,
        time: row.shows.time,
        imageUrl: row.shows.image_url,
        isLive: row.shows.is_live,
      } : undefined,
    }));
  } catch (error) {
    console.error('Error fetching videos:', error);
    return [];
  }
}

export async function getVideoBySlug(slug: string): Promise<Video | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('videos')
      .select('*, shows(*)')
      .eq('slug', slug)
      .maybeSingle() as { data: any | null; error: any };

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      title: data.title,
      slug: data.slug,
      thumbnailUrl: data.thumbnail_url,
      duration: data.duration,
      showId: data.show_id,
      publishedAt: data.published_at,
      description: data.description,
      tags: data.tags,
      views: data.views || 0,
      type: data.type,
      episodeNumber: data.episode_number,
      seasonNumber: data.season_number,
      show: data.shows ? {
        id: data.shows.id,
        name: data.shows.name,
        nameHindi: data.shows.name_hindi,
        time: data.shows.time,
        imageUrl: data.shows.image_url,
        isLive: data.shows.is_live,
      } : undefined,
    };
  } catch (error) {
    console.error(`Error fetching video by slug ${slug}:`, error);
    return null;
  }
}

export async function getVideoById(id: string): Promise<Video | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('videos')
      .select('*, shows(*)')
      .eq('id', id)
      .maybeSingle() as { data: any | null; error: any };

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      title: data.title,
      slug: data.slug,
      thumbnailUrl: data.thumbnail_url,
      duration: data.duration,
      showId: data.show_id,
      publishedAt: data.published_at,
      description: data.description,
      tags: data.tags,
      views: data.views || 0,
      type: data.type,
      episodeNumber: data.episode_number,
      seasonNumber: data.season_number,
      show: data.shows ? {
        id: data.shows.id,
        name: data.shows.name,
        nameHindi: data.shows.name_hindi,
        time: data.shows.time,
        imageUrl: data.shows.image_url,
        isLive: data.shows.is_live,
      } : undefined,
    };
  } catch (error) {
    console.error(`Error fetching video by id ${id}:`, error);
    return null;
  }
}

export async function getVideoSlugs(limit: number = 200): Promise<{ slug: string }[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('videos')
      .select('slug')
      .order('published_at', { ascending: false })
      .limit(limit) as { data: { slug: string }[] | null; error: any };

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching video slugs:', error);
    return [];
  }
}

export async function searchArticles(query: string, filters?: { category?: string; lang?: 'en' | 'hi' }): Promise<Article[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    let sqlQuery = supabase
      .from('articles')
      .select('*, categories(*), authors(*)')
      .eq('status', 'published')
      .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
      .order('published_at', { ascending: false });

    if (filters?.category) sqlQuery = sqlQuery.eq('categories.slug', filters.category);
    if (filters?.lang) sqlQuery = sqlQuery.eq('lang', filters.lang);

    const { data, error } = await sqlQuery as { data: any[] | null; error: any };
    if (error) throw error;
    return (data || []).map(mapArticle);
  } catch (error) {
    console.error('Error searching articles:', error);
    return [];
  }
}

export async function incrementViews(slug: string): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data: article, error: fetchError } = await supabase
      .from('articles')
      .select('id, views')
      .eq('slug', slug)
      .maybeSingle() as { data: { id: string; views: number } | null; error: any };

    if (fetchError) throw fetchError;
    if (article) {
      const { error: updateError } = await (supabase.from('articles') as any)
        .update({ views: (article.views || 0) + 1 })
        .eq('id', article.id);
      
      if (updateError) throw updateError;
    }
  } catch (error) {
    console.error(`Error incrementing views for ${slug}:`, error);
  }
}

export async function getDashboardStats() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      { count: totalArticles },
      { count: publishedToday },
      { data: viewsData },
      { count: breakingCount }
    ] = await Promise.all([
      supabase.from('articles').select('*', { count: 'exact', head: true }),
      supabase.from('articles').select('*', { count: 'exact', head: true }).gte('published_at', today.toISOString()),
      supabase.from('articles').select('views'),
      supabase.from('articles').select('*', { count: 'exact', head: true }).eq('is_breaking', true)
    ]) as any[];

    const totalViews = (viewsData || []).reduce((acc: number, curr: any) => acc + (curr.views || 0), 0);

    return {
      totalArticles: totalArticles || 0,
      publishedToday: publishedToday || 0,
      totalViews,
      breakingCount: breakingCount || 0
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return { totalArticles: 0, publishedToday: 0, totalViews: 0, breakingCount: 0 };
  }
}

export async function getArticlesForDashboard(filters?: { status?: string; category?: string }): Promise<Article[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    let query = supabase
      .from('articles')
      .select('*, categories(*), authors(*)')
      .order('created_at', { ascending: false });

    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.category) query = query.eq('categories.slug', filters.category);

    const { data, error } = await query as { data: any[] | null; error: any };
    if (error) throw error;
    return (data || []).map(mapArticle);
  } catch (error) {
    console.error('Error fetching dashboard articles:', error);
    return [];
  }
}

export async function createArticle(data: Partial<Article>): Promise<Article | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const insertData: Database['public']['Tables']['articles']['Insert'] = {
    slug: data.slug!,
    title: data.title!,
    title_hindi: data.titleHindi,
    excerpt: data.excerpt,
    content: data.content,
    category_id: data.categoryId,
    author_id: data.authorId,
    published_at: data.publishedAt,
    image_url: data.imageUrl,
    tags: data.tags,
    lang: data.lang,
    is_breaking: data.isBreaking || false,
    is_featured: data.isFeatured || false,
    read_time: data.readTime,
    status: data.status,
    status_history: data.statusHistory as any,
    review_notes: data.reviewNotes,
    reviewed_by: data.reviewedBy,
    reviewed_at: data.reviewedAt,
    assigned_to: data.assignedTo,
    assigned_by: data.assignedBy,
  };

  try {
    const { data: result, error } = await (supabase.from('articles') as any)
      .insert(insertData)
      .select('*, categories(*), authors(*)')
      .single() as { data: any | null; error: any };

    if (error) throw error;
    return result ? mapArticle(result) : null;
  } catch (error) {
    console.error('Error creating article:', error);
    return null;
  }
}

export async function updateArticle(id: string, data: Partial<Article>): Promise<Article | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const updateData: Database['public']['Tables']['articles']['Update'] = {};
  if (data.slug !== undefined) updateData.slug = data.slug;
  if (data.title !== undefined) updateData.title = data.title;
  if (data.titleHindi !== undefined) updateData.title_hindi = data.titleHindi;
  if (data.excerpt !== undefined) updateData.excerpt = data.excerpt;
  if (data.content !== undefined) updateData.content = data.content;
  if (data.categoryId !== undefined) updateData.category_id = data.categoryId;
  if (data.authorId !== undefined) updateData.author_id = data.authorId;
  if (data.publishedAt !== undefined) updateData.published_at = data.publishedAt;
  if (data.imageUrl !== undefined) updateData.image_url = data.imageUrl;
  if (data.tags !== undefined) updateData.tags = data.tags;
  if (data.lang !== undefined) updateData.lang = data.lang;
  if (data.isBreaking !== undefined) updateData.is_breaking = data.isBreaking;
  if (data.isFeatured !== undefined) updateData.is_featured = data.isFeatured;
  if (data.readTime !== undefined) updateData.read_time = data.readTime;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.statusHistory !== undefined) updateData.status_history = data.statusHistory as any;
  if (data.reviewNotes !== undefined) updateData.review_notes = data.reviewNotes;
  if (data.reviewedBy !== undefined) updateData.reviewed_by = data.reviewedBy;
  if (data.reviewedAt !== undefined) updateData.reviewed_at = data.reviewedAt;
  if (data.assignedTo !== undefined) updateData.assigned_to = data.assignedTo;
  if (data.assignedBy !== undefined) updateData.assigned_by = data.assignedBy;

  try {
    const { data: result, error } = await (supabase.from('articles') as any)
      .update(updateData)
      .eq('id', id)
      .select('*, categories(*), authors(*)')
      .maybeSingle() as { data: any | null; error: any };

    if (error) throw error;
    return result ? mapArticle(result) : null;
  } catch (error) {
    console.error(`Error updating article ${id}:`, error);
    return null;
  }
}

export async function deleteArticle(id: string): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { error } = await supabase
      .from('articles')
      .delete()
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error(`Error deleting article ${id}:`, error);
  }
}

// USER FEATURES QUERIES

export async function saveArticle(userId: string, articleId: string): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { error } = await (supabase.from('saved_articles') as any)
      .insert({ user_id: userId, article_id: articleId });

    if (error) throw error;
  } catch (error) {
    console.error('Error saving article:', error);
  }
}

export async function unsaveArticle(userId: string, articleId: string): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { error } = await supabase
      .from('saved_articles')
      .delete()
      .eq('user_id', userId)
      .eq('article_id', articleId);

    if (error) throw error;
  } catch (error) {
    console.error('Error unsaving article:', error);
  }
}

export async function getSavedArticles(userId: string): Promise<Article[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('saved_articles')
      .select('*, articles(*, categories(*), authors(*))')
      .eq('user_id', userId)
      .order('saved_at', { ascending: false }) as { data: any[] | null; error: any };

    if (error) throw error;
    return (data || []).map(row => mapArticle(row.articles));
  } catch (error) {
    console.error('Error fetching saved articles:', error);
    return [];
  }
}

export async function addToHistory(userId: string, articleId: string, readPercentage: number = 100): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    // Upsert to history
    const { error } = await (supabase.from('reading_history') as any)
      .upsert({ 
        user_id: userId, 
        article_id: articleId, 
        read_at: new Date().toISOString(),
        read_percentage: readPercentage
      }, { onConflict: 'user_id,article_id' });

    if (error) throw error;
  } catch (error) {
    console.error('Error adding to history:', error);
  }
}

export async function getReadingHistory(userId: string): Promise<Article[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('reading_history')
      .select('*, articles(*, categories(*), authors(*))')
      .eq('user_id', userId)
      .order('read_at', { ascending: false })
      .limit(20) as { data: any[] | null; error: any };

    if (error) throw error;
    return (data || []).map(row => mapArticle(row.articles));
  } catch (error) {
    console.error('Error fetching reading history:', error);
    return [];
  }
}

export async function getComments(articleSlug: string): Promise<ArticleComment[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('article_slug', articleSlug)
      .eq('is_approved', true)
      .order('created_at', { ascending: false }) as { data: Database['public']['Tables']['comments']['Row'][] | null; error: any };

    if (error) throw error;
    return (data || []).map(row => ({
      id: row.id,
      articleSlug: row.article_slug,
      userId: row.user_id,
      userName: row.user_name,
      userAvatar: row.user_avatar,
      content: row.content,
      createdAt: row.created_at,
      isApproved: row.is_approved,
    }));
  } catch (error) {
    console.error('Error fetching comments:', error);
    return [];
  }
}

export async function addComment(comment: Partial<ArticleComment>): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { error } = await (supabase.from('comments') as any)
      .insert({
        article_slug: comment.articleSlug!,
        user_id: comment.userId!,
        user_name: comment.userName!,
        user_avatar: comment.userAvatar,
        content: comment.content!,
        is_approved: true // Auto-approving for now as per simple requirements
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error adding comment:', error);
  }
}

export async function isArticleSaved(userId: string, articleId: string): Promise<boolean> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('saved_articles')
      .select('id')
      .eq('user_id', userId)
      .eq('article_id', articleId)
      .maybeSingle();

    if (error) throw error;
    return !!data;
  } catch (error) {
    console.error('Error checking if article is saved:', error);
    return false;
  }
}

export async function getUserProfile(userId: string) {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single() as { data: any | null; error: any };

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

export async function updateUserProfile(userId: string, data: any) {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { error } = await (supabase.from('users') as any)
      .update(data)
      .eq('id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}

// DASHBOARD QUERIES

export async function getCommentsForModeration(status: 'pending' | 'approved' | 'spam', search?: string): Promise<any[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    let query = supabase
      .from('comments')
      .select('*, articles(title)');

    if (status === 'pending') {
      query = query.is('is_approved', null);
    } else if (status === 'approved') {
      query = query.eq('is_approved', true);
    } else if (status === 'spam') {
      query = query.eq('is_approved', false);
    }

    if (search) {
      query = query.ilike('content', `%${search}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false }) as { data: any[] | null; error: any };
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching comments for moderation:', error);
    return [];
  }
}

export async function updateCommentStatus(id: string, isApproved: boolean | null): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { error } = await (supabase.from('comments') as any)
      .update({ is_approved: isApproved })
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating comment status:', error);
    throw error;
  }
}

export async function deleteComment(id: string): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting comment:', error);
    throw error;
  }
}

export async function getTeamMembers(): Promise<any[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('users')
      .select('*, authors(id)')
      .in('role', ['admin', 'editor', 'journalist'])
      .order('name', { ascending: true }) as { data: any[] | null; error: any };

    if (error) throw error;

    // Get article counts for each member
    const teamWithCounts = await Promise.all((data || []).map(async (member) => {
      const authorId = member.authors?.[0]?.id;
      let articleCount = 0;
      if (authorId) {
        const { count } = await supabase
          .from('articles')
          .select('*', { count: 'exact', head: true })
          .eq('author_id', authorId);
        articleCount = count || 0;
      }
      return { ...member, articleCount };
    }));

    return teamWithCounts;
  } catch (error) {
    console.error('Error fetching team members:', error);
    return [];
  }
}

export async function getSiteSettings(): Promise<Record<string, any>> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*') as { data: any[] | null; error: any };

    if (error) throw error;
    
    const settings: Record<string, any> = {};
    (data || []).forEach(item => {
      settings[item.key] = item.value;
    });
    return settings;
  } catch (error) {
    console.error('Error fetching site settings:', error);
    return {};
  }
}

export async function updateSiteSettings(settings: Record<string, any>): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const updates = Object.entries(settings).map(([key, value]) => ({
      key,
      value,
      updated_at: new Date().toISOString()
    }));

    const { error } = await (supabase.from('site_settings') as any)
      .upsert(updates, { onConflict: 'key' });

    if (error) throw error;
  } catch (error) {
    console.error('Error updating site settings:', error);
    throw error;
  }
}

export async function updateUserNotifications(userId: string, pref: any): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { error } = await (supabase.from('users') as any)
      .update({ notifications_pref: pref })
      .eq('id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating user notifications:', error);
    throw error;
  }
}

export async function updateUserRole(userId: string, role: string): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { error } = await (supabase.from('users') as any)
      .update({ role })
      .eq('id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
}

export async function deleteUser(userId: string): Promise<void> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}
