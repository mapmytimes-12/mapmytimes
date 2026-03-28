/*
  Supabase Table Definitions for mapmytimes
  
  -- Articles Table
  CREATE TABLE public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    title_hindi TEXT,
    excerpt TEXT,
    content TEXT,
    category_id UUID REFERENCES public.categories(id),
    author_id UUID REFERENCES public.authors(id),
    published_at TIMESTAMPTZ,
    image_url TEXT,
    tags TEXT[],
    lang TEXT CHECK (lang IN ('en', 'hi')),
    is_breaking BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    read_time INTEGER,
    views INTEGER DEFAULT 0,
    status TEXT CHECK (status IN ('draft', 'review', 'approved', 'published', 'rejected', 'revision_requested', 'scheduled')),
    status_history JSONB DEFAULT '[]'::jsonb,
    review_notes TEXT,
    reviewed_by UUID REFERENCES public.users(id),
    reviewed_at TIMESTAMPTZ,
    assigned_to UUID REFERENCES public.users(id),
    assigned_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT now()
  );

  -- Categories Table
  CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    name_hindi TEXT,
    color TEXT
  );

  -- Authors Table
  CREATE TABLE public.authors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    name_hindi TEXT,
    role TEXT,
    avatar_url TEXT,
    bio TEXT,
    user_id UUID REFERENCES auth.users(id)
  );

  -- Users Table (Extends Supabase Auth Users)
  CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT,
    email TEXT UNIQUE,
    role TEXT CHECK (role IN ('INTERN','REPORTER','SR_REPORTER','EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN')),
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
  );

  -- Shows Table
  CREATE TABLE public.shows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    name_hindi TEXT,
    time TEXT,
    image_url TEXT,
    is_live BOOLEAN DEFAULT false
  );

  -- Videos Table
  CREATE TABLE public.videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    thumbnail_url TEXT,
    duration TEXT,
    show_id UUID REFERENCES public.shows(id),
    published_at TIMESTAMPTZ DEFAULT now()
  );

  -- Newsletter Subscribers Table
  CREATE TABLE public.newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
  );

  -- Story Assignments Table
  CREATE TABLE public.story_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    category_id UUID REFERENCES public.categories(id),
    assigned_to UUID REFERENCES public.users(id),
    assigned_by UUID REFERENCES public.users(id),
    deadline TIMESTAMPTZ,
    priority TEXT CHECK (priority IN ('low','medium','high','breaking')) DEFAULT 'medium',
    status TEXT CHECK (status IN ('assigned','in_progress','submitted','completed','cancelled')) DEFAULT 'assigned',
    article_id UUID REFERENCES public.articles(id),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
  );

  -- Article Comments (Revision Notes Thread)
  CREATE TABLE public.article_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id UUID REFERENCES public.articles(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    type TEXT CHECK (type IN ('revision','note')) NOT NULL DEFAULT 'note',
    is_resolved BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
  );

  -- Notifications Table
  CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT CHECK (type IN (
      'article_submitted',
      'article_approved',
      'article_rejected',
      'revision_requested',
      'story_assigned',
      'article_published',
      'role_changed'
    )) NOT NULL,
    article_id UUID REFERENCES public.articles(id),
    read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
  );

  -- Audit Log Table
  CREATE TABLE public.audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id UUID,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now()
  );

  -- Role Requests Table
  CREATE TABLE public.role_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    current_role TEXT NOT NULL,
    requested_role TEXT NOT NULL,
    reason TEXT NOT NULL,
    status TEXT CHECK (status IN ('pending','approved','rejected')) DEFAULT 'pending',
    reviewed_by UUID REFERENCES public.users(id),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
  );
*/
