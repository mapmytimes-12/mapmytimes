export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Role =
  | 'INTERN'
  | 'REPORTER'
  | 'SR_REPORTER'
  | 'EDITOR'
  | 'EDITOR_IN_CHIEF'
  | 'ADMIN'
  | 'SUPER_ADMIN'

export type Permission =
  | 'article:create'
  | 'article:edit_own'
  | 'article:edit_own_published'
  | 'article:edit_any'
  | 'article:submit_review'
  | 'article:approve'
  | 'article:reject'
  | 'article:request_revision'
  | 'article:final_approve'
  | 'article:override'
  | 'article:publish'
  | 'article:delete'
  | 'story:assign'
  | 'user:view'
  | 'user:manage'
  | 'user:assign_role'
  | 'system:settings'

export type ArticleStatus =
  | 'draft'
  | 'review'
  | 'approved'
  | 'published'
  | 'rejected'
  | 'revision_requested'
  | 'scheduled'

export interface Database {
  public: {
    Tables: {
      articles: {
        Row: {
          id: string
          slug: string
          title: string
          title_hindi: string | null
          excerpt: string | null
          content: string | null
          category_id: string | null
          author_id: string | null
          published_at: string | null
          image_url: string | null
          tags: string[] | null
          lang: 'en' | 'hi' | null
          is_breaking: boolean
          is_featured: boolean
          read_time: number | null
          views: number
          status: ArticleStatus | null
          status_history: Json | null
          review_notes: string | null
          reviewed_by: string | null
          reviewed_at: string | null
          assigned_to: string | null
          assigned_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          title_hindi?: string | null
          excerpt?: string | null
          content?: string | null
          category_id?: string | null
          author_id?: string | null
          published_at?: string | null
          image_url?: string | null
          tags?: string[] | null
          lang?: 'en' | 'hi' | null
          is_breaking?: boolean
          is_featured?: boolean
          read_time?: number | null
          views?: number
          status?: ArticleStatus | null
          status_history?: Json | null
          review_notes?: string | null
          reviewed_by?: string | null
          reviewed_at?: string | null
          assigned_to?: string | null
          assigned_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          title_hindi?: string | null
          excerpt?: string | null
          content?: string | null
          category_id?: string | null
          author_id?: string | null
          published_at?: string | null
          image_url?: string | null
          tags?: string[] | null
          lang?: 'en' | 'hi' | null
          is_breaking?: boolean
          is_featured?: boolean
          read_time?: number | null
          views?: number
          status?: ArticleStatus | null
          status_history?: Json | null
          review_notes?: string | null
          reviewed_by?: string | null
          reviewed_at?: string | null
          assigned_to?: string | null
          assigned_by?: string | null
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          slug: string
          name: string
          name_hindi: string | null
          color: string | null
        }
        Insert: {
          id?: string
          slug: string
          name: string
          name_hindi?: string | null
          color?: string | null
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          name_hindi?: string | null
          color?: string | null
        }
      }
      authors: {
        Row: {
          id: string
          name: string
          name_hindi: string | null
          role: string | null
          avatar_url: string | null
          bio: string | null
          user_id: string | null
        }
        Insert: {
          id?: string
          name: string
          name_hindi?: string | null
          role?: string | null
          avatar_url?: string | null
          bio?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          name?: string
          name_hindi?: string | null
          role?: string | null
          avatar_url?: string | null
          bio?: string | null
          user_id?: string | null
        }
      }
      users: {
        Row: {
          id: string
          name: string | null
          email: string | null
          role: Role | null
          avatar_url: string | null
          bio: string | null
          social_links: Json | null
          notifications_pref: Json | null
          created_at: string
        }
        Insert: {
          id: string
          name?: string | null
          email?: string | null
          role?: Role | null
          avatar_url?: string | null
          bio?: string | null
          social_links?: Json | null
          notifications_pref?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string | null
          email?: string | null
          role?: Role | null
          avatar_url?: string | null
          bio?: string | null
          social_links?: Json | null
          notifications_pref?: Json | null
          created_at?: string
        }
      }
      site_settings: {
        Row: {
          key: string
          value: Json
          updated_at: string
        }
        Insert: {
          key: string
          value: Json
          updated_at?: string
        }
        Update: {
          key?: string
          value?: Json
          updated_at?: string
        }
      }
      shows: {
        Row: {
          id: string
          name: string
          name_hindi: string | null
          time: string | null
          image_url: string | null
          is_live: boolean
        }
        Insert: {
          id?: string
          name: string
          name_hindi?: string | null
          time?: string | null
          image_url?: string | null
          is_live?: boolean
        }
        Update: {
          id?: string
          name?: string
          name_hindi?: string | null
          time?: string | null
          image_url?: string | null
          is_live?: boolean
        }
      }
      videos: {
        Row: {
          id: string
          title: string
          slug: string
          thumbnail_url: string | null
          duration: string | null
          show_id: string | null
          published_at: string
          description?: string | null
          tags?: string[] | null
          views?: number | null
          type?: string | null
          episode_number?: number | null
          season_number?: number | null
        }
        Insert: {
          id?: string
          title: string
          slug: string
          thumbnail_url?: string | null
          duration?: string | null
          show_id?: string | null
          published_at?: string
          description?: string | null
          tags?: string[] | null
          views?: number | null
          type?: string | null
          episode_number?: number | null
          season_number?: number | null
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          thumbnail_url?: string | null
          duration?: string | null
          show_id?: string | null
          published_at?: string
          description?: string | null
          tags?: string[] | null
          views?: number | null
          type?: string | null
          episode_number?: number | null
          season_number?: number | null
        }
      }
      saved_articles: {
        Row: {
          id: string
          user_id: string
          article_id: string
          saved_at: string
        }
        Insert: {
          id?: string
          user_id: string
          article_id: string
          saved_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          article_id?: string
          saved_at?: string
        }
      }
      reading_history: {
        Row: {
          id: string
          user_id: string
          article_id: string
          read_at: string
          read_percentage: number
        }
        Insert: {
          id?: string
          user_id: string
          article_id: string
          read_at?: string
          read_percentage?: number
        }
        Update: {
          id?: string
          user_id?: string
          article_id?: string
          read_at?: string
          read_percentage?: number
        }
      }
      comments: {
        Row: {
          id: string
          article_slug: string
          user_id: string
          user_name: string
          user_avatar: string | null
          content: string
          created_at: string
          is_approved: boolean
        }
        Insert: {
          id?: string
          article_slug: string
          user_id: string
          user_name: string
          user_avatar?: string | null
          content: string
          created_at?: string
          is_approved?: boolean
        }
        Update: {
          id?: string
          article_slug?: string
          user_id?: string
          user_name?: string
          user_avatar?: string | null
          content?: string
          created_at?: string
          is_approved?: boolean
        }
      }
      newsletter_subscribers: {
        Row: {
          id: string
          email: string
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          created_at?: string
        }
      }
      story_assignments: {
        Row: {
          id: string
          title: string
          description: string | null
          category_id: string | null
          assigned_to: string | null
          assigned_by: string | null
          deadline: string | null
          priority: 'low' | 'medium' | 'high' | 'breaking' | null
          status: 'assigned' | 'in_progress' | 'submitted' | 'completed' | 'cancelled' | null
          article_id: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          category_id?: string | null
          assigned_to?: string | null
          assigned_by?: string | null
          deadline?: string | null
          priority?: 'low' | 'medium' | 'high' | 'breaking' | null
          status?: 'assigned' | 'in_progress' | 'submitted' | 'completed' | 'cancelled' | null
          article_id?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          category_id?: string | null
          assigned_to?: string | null
          assigned_by?: string | null
          deadline?: string | null
          priority?: 'low' | 'medium' | 'high' | 'breaking' | null
          status?: 'assigned' | 'in_progress' | 'submitted' | 'completed' | 'cancelled' | null
          article_id?: string | null
          notes?: string | null
          created_at?: string
        }
      }
      article_comments: {
        Row: {
          id: string
          article_id: string
          user_id: string
          content: string
          type: 'revision' | 'note'
          created_at: string
          is_resolved: boolean
        }
        Insert: {
          id?: string
          article_id: string
          user_id: string
          content: string
          type: 'revision' | 'note'
          created_at?: string
          is_resolved?: boolean
        }
        Update: {
          id?: string
          article_id?: string
          user_id?: string
          content?: string
          type?: 'revision' | 'note'
          created_at?: string
          is_resolved?: boolean
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          message: string
          type:
            | 'article_submitted'
            | 'article_approved'
            | 'article_rejected'
            | 'revision_requested'
            | 'story_assigned'
            | 'article_published'
            | 'role_changed'
          article_id: string | null
          read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          message: string
          type:
            | 'article_submitted'
            | 'article_approved'
            | 'article_rejected'
            | 'revision_requested'
            | 'story_assigned'
            | 'article_published'
            | 'role_changed'
          article_id?: string | null
          read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          message?: string
          type?:
            | 'article_submitted'
            | 'article_approved'
            | 'article_rejected'
            | 'revision_requested'
            | 'story_assigned'
            | 'article_published'
            | 'role_changed'
          article_id?: string | null
          read?: boolean
          created_at?: string
        }
      }
      audit_log: {
        Row: {
          id: string
          user_id: string
          action: string
          target_type: string
          target_id: string | null
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          action: string
          target_type: string
          target_id?: string | null
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          action?: string
          target_type?: string
          target_id?: string | null
          metadata?: Json | null
          created_at?: string
        }
      }
      role_requests: {
        Row: {
          id: string
          user_id: string
          current_role: Role
          requested_role: Role
          reason: string
          status: 'pending' | 'approved' | 'rejected'
          reviewed_by: string | null
          reviewed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          current_role: Role
          requested_role: Role
          reason: string
          status?: 'pending' | 'approved' | 'rejected'
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          current_role?: Role
          requested_role?: Role
          reason?: string
          status?: 'pending' | 'approved' | 'rejected'
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
        }
      }
    }
  }
}

// CamelCase Interfaces
export interface Article {
  id: string
  slug: string
  title: string
  titleHindi?: string | null
  excerpt?: string | null
  content?: string | null
  categoryId?: string | null
  authorId?: string | null
  publishedAt?: string | null
  imageUrl?: string | null
  tags?: string[] | null
  lang?: 'en' | 'hi' | null
  isBreaking: boolean
  isFeatured: boolean
  verdict?: 'TRUE' | 'FALSE' | 'MISLEADING' | 'UNVERIFIED'
  readTime?: number | null
  views: number
  status?: ArticleStatus | null
  statusHistory?: any[] | null
  reviewNotes?: string | null
  reviewedBy?: string | null
  reviewedAt?: string | null
  assignedTo?: string | null
  assignedBy?: string | null
  createdAt: string
  category?: Category
  author?: Author
}

export interface Category {
  id: string
  slug: string
  name: string
  nameHindi?: string | null
  color?: string | null
}

export interface Author {
  id: string
  name: string
  nameHindi?: string | null
  role?: string | null
  avatarUrl?: string | null
  bio?: string | null
  userId?: string | null
}

export interface User {
  id: string
  name?: string | null
  email?: string | null
  role?: Role | null
  avatarUrl?: string | null
  bio?: string | null
  socialLinks?: {
    twitter?: string
    instagram?: string
    linkedin?: string
  } | null
  notificationsPref?: {
    newComment: boolean
    articlePublished: boolean
    breakingNews: boolean
    teamMention: boolean
    analyticsDigest: boolean
  } | null
  createdAt: string
}

export interface Show {
  id: string
  name: string
  nameHindi?: string | null
  time?: string | null
  imageUrl?: string | null
  isLive: boolean
}

export interface Video {
  id: string
  title: string
  slug: string
  thumbnailUrl?: string | null
  duration?: string | null
  showId?: string | null
  publishedAt: string
  description?: string | null
  tags?: string[] | null
  views?: number | null
  type?: string | null
  episodeNumber?: number | null
  seasonNumber?: number | null
  show?: Show
}

export interface SavedArticle {
  id: string
  userId: string
  articleId: string
  savedAt: string
  article?: Article
}

export interface ReadingHistory {
  id: string
  userId: string
  articleId: string
  readAt: string
  readPercentage: number
  article?: Article
}

export interface ArticleComment {
  id: string
  articleSlug: string
  userId: string
  userName: string
  userAvatar?: string | null
  content: string
  createdAt: string
  isApproved: boolean
}
