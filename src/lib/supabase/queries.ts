"use server";

import { cookies as nextCookies } from "next/headers";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database, Show, Video } from "@/types";

const createClient = (_cookieStore?: any) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
  if (!url || !key) return null;
  return createSupabaseClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
};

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

const mapShow = (row: any): Show => ({
  id: row.id,
  name: row.name,
  nameHindi: row.name_hindi,
  time: row.time,
  imageUrl: row.image_url,
  isLive: row.is_live,
});

const mapVideo = (row: any): Video => ({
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
  show: row.shows ? mapShow(row.shows) : undefined,
});

export async function getShows(): Promise<Show[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("shows")
      .select("*")
      .order("name", { ascending: true }) as { data: any[] | null; error: any };

    if (error) throw error;
    return (data || []).map(mapShow);
  } catch (error) {
    console.error("Error fetching shows:", error);
    return [];
  }
}

export async function getLiveShow(): Promise<Show | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("shows")
      .select("*")
      .eq("is_live", true)
      .limit(1)
      .maybeSingle() as { data: any | null; error: any };

    if (error) throw error;
    return data ? mapShow(data) : null;
  } catch (error) {
    console.error("Error fetching live show:", error);
    return null;
  }
}

export async function getShowBySlug(slug: string): Promise<Show | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("shows")
      .select("*")
      .ilike("name", slug.replace(/-/g, " "))
      .maybeSingle() as { data: any | null; error: any };

    if (error) throw error;
    return data ? mapShow(data) : null;
  } catch (error) {
    console.error(`Error fetching show ${slug}:`, error);
    return null;
  }
}

export async function getVideosByShow(showId?: string): Promise<Video[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  if (!supabase) return [];

  try {
    let query = supabase.from("videos").select("*, shows(*)").order("published_at", { ascending: false });
    if (showId) query = query.eq("show_id", showId);
    const { data, error } = await query as { data: any[] | null; error: any };
    if (error) throw error;
    return (data || []).map(mapVideo);
  } catch (error) {
    console.error("Error fetching videos:", error);
    return [];
  }
}

export async function getVideoBySlug(slug: string): Promise<Video | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("videos")
      .select("*, shows(*)")
      .eq("slug", slug)
      .maybeSingle() as { data: any | null; error: any };

    if (error) throw error;
    return data ? mapVideo(data) : null;
  } catch (error) {
    console.error(`Error fetching video by slug ${slug}:`, error);
    return null;
  }
}

export async function getVideoById(id: string): Promise<Video | null> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("videos")
      .select("*, shows(*)")
      .eq("id", id)
      .maybeSingle() as { data: any | null; error: any };

    if (error) throw error;
    return data ? mapVideo(data) : null;
  } catch (error) {
    console.error(`Error fetching video by id ${id}:`, error);
    return null;
  }
}

export async function getVideoSlugs(limit = 200): Promise<{ slug: string }[]> {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("videos")
      .select("slug")
      .order("published_at", { ascending: false })
      .limit(limit) as { data: { slug: string }[] | null; error: any };

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching video slugs:", error);
    return [];
  }
}
