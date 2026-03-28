# MapMyTimes — Next.js 14 + Tailwind CSS + Supabase

MapMyTimes is India's trusted bilingual news platform, delivering high-performance news experiences in English and Hindi. This platform is built for modern audiences, covering politics, business, sports, and local stories from Tier 2 India with a high-SEO, dual-nature architecture.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database & Auth**: Supabase (SSR)
- **Content Management**: Editorial Dashboard with Markdown Editor
- **Infrastructure**: Vercel / Netlify

## Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create a `.env.local` file in the root directory and add the following:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_API_URL=https://api.mapmytimes.com
   ```

3. **Database Schema**:
   Run the contents of `src/lib/supabase/schema.sql` in your Supabase SQL Editor to set up the necessary tables and policies.

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

## Project Structure

- `/src/app`: App Router pages and layouts.
- `/src/components/layout`: Global layout components like Navbar, Footer, and Ticker.
- `/src/components/ui`: Reusable UI components and design tokens.
- `/src/components/dashboard`: Editorial tools and content management views.
- `/src/lib/supabase`: Database queries and schema definitions.
- `/src/types`: TypeScript interfaces and database types.

## Brand Identity

- **Colors**:
  - Red: `#D9231B` (Primary brand color)
  - Ink: `#0E0E0E` (Deep contrast text/bg)
  - Paper: `#F5F3EE` (Newspaper texture background)
  - Gold: `#C9A84C` (Featured accents)
- **Fonts**:
  - `font-playfair`: Playfair Display (Headlines)
  - `font-dm`: DM Sans (Body copy)
  - `font-deva`: Noto Sans Devanagari (Hindi content)

## Features

- **Multi-lingual Support**: Seamless switching between English and Hindi.
- **Dynamic Sitemap**: Automatically generated sitemap including all published articles.
- **Editorial Dashboard**: Comprehensive tools for journalists to create, edit, and manage stories.
- **SEO Optimized**: Advanced metadata, structured data, and high Core Web Vitals performance.
- **Analytics**: Real-time insights into article performance and audience engagement.

## Deployment

Deploy directly to **Vercel** for the best Next.js experience. Ensure all environment variables are added to the Vercel project settings.

---

Built with ❤️ for India's Voice, Your Story.
