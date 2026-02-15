# Smart Bookmark Manager 🔖

A modern, AI-powered bookmark manager built with **Next.js 14**, **Supabase**, and **Google Gemini AI**. Organization made effortless with automatic tagging, categorization, and a beautiful UI.

![Smart Bookmark Manager Dashboard](./public/dashboard-preview.png)


## 🚀 Features

*   **🔗 Smart Bookmarking**: Add any URL, and the app automatically scrapes the title, description, and favicon.
*   **🤖 AI Auto-Tagging**: Powered by **Google Gemini 1.5 Flash**. Automatically categorizes your bookmarks into tags like `Development`, `Design`, `AI/ML`, `Video`, etc.
*   **📂 Organization**:
    *   **Grid & List Views**: Toggle between visual cards or a compact list.
    *   **Filtering**: Filter by Type (Video, Social, Website) or by specific **AI Tags**.
    *   **Search**: Real-time search by title or URL.
*   **✨ Premium UI**: Built with **Aceternity UI** and **Tailwind CSS**. Features smooth animations, glassmorphism, and dark mode support.
*   **⚡ Real-time Sync**: Instant updates across devices using Supabase Realtime.
*   **🔒 Secure Auth**: Google OAuth authentication via Supabase.

---

## 🛠️ Tech Stack

*   **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion.
*   **Backend**: Supabase (PostgreSQL, Auth, Realtime).
*   **AI**: Google Generative AI SDK (`@google/generative-ai`) - Gemini 1.5 Flash.
*   **Utilities**: `cheerio` (Scraping), `zod` (Validation), `sonner` (Toasts), `lucide-react` (Icons).

---

## 🏗️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/your-username/smart-bookmark-manager.git
cd smart-bookmark-manager
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_google_gemini_api_key
```

### 4. Database Setup (Supabase)
Run the following SQL in your Supabase SQL Editor to create the table and enable Realtime:

```sql
create table bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  url text not null,
  title text,
  description text,
  image_url text,
  tags text[] default array[]::text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Realtime
alter publication supabase_realtime add table bookmarks;

-- RLS Policies
alter table bookmarks enable row level security;

create policy "Users can view their own bookmarks"
on bookmarks for select using (auth.uid() = user_id);

create policy "Users can insert their own bookmarks"
on bookmarks for insert with check (auth.uid() = user_id);

create policy "Users can update their own bookmarks"
on bookmarks for update using (auth.uid() = user_id);

create policy "Users can delete their own bookmarks"
on bookmarks for delete using (auth.uid() = user_id);
```

### 5. Run Locally
```bash
npm run dev
```

---

## 🐳 Docker Deployment

1.  **Build the Image**:
    ```bash
    docker build -t smart-bookmark-manager .
    ```
2.  **Run the Container**:
    ```bash
    docker run -p 3000:3000 -e NEXT_PUBLIC_SUPABASE_URL=... -e GEMINI_API_KEY=... smart-bookmark-manager
    ```
    I deployed to Vercel as requested, but I also containerized the app so it can be deployed to any cloud provider (AWS, DigitalOcean, Coolify) to avoid vendor lock-in.

---

## 💡 Challenges & Solutions

During the development of this project, I encountered several interesting technical challenges. Here is how I solved them:

### 1. Integration of Shades of AI (Google Gemini)
*   **Challenge**: The Google Generative AI Node.js SDK had confusing versioning. Initial attempts using `@google/genai` (the alpha/web SDK) caused module resolution errors in the Next.js server environment.
*   **Solution**: I switched to the stable `@google/generative-ai` package.
*   **Challenge**: I faced `404 Not Found` and `429 Quota Exceeded` errors when trying to use models like `gemini-1.5-flash` or `gemini-2.0-flash`. The model availability varied by API key region and billing tier.
*   **Solution**: I wrote a custom REST API script (`test-gemini-rest.js`) to query the exact list of models available to the active API key. This revealed that `gemini-flash-latest` was the reliable alias for my key, solving the connection issues immediately.

### 2. Reliable Metadata Scraping
*   **Challenge**: Fetching metadata from arbitrary URLs is unreliable. Some sites block bots, others act as Single Page Apps (SPAs) with empty initial HTML.
*   **Solution**: I implemented a robust scraping function using `cheerio`. I added error handling to gracefully fallback: if scraping fails, I simply use the URL as the title and proceed, ensuring the user flow is never blocked by external site failures.

### 3. Real-time UI Consistency
*   **Challenge**: When adding a bookmark, I wanted it to appear instantly, but waiting for the database round-trip (plus AI tagging) caused a slight delay.
*   **Solution**: I implemented **Optimistic UI** using React's `useOptimistic` hook. The bookmark appears immediately in the list while the background process handles the saving and AI tagging. I also leveraged **Supabase Realtime** subscriptions to ensure that if the AI updates the tags a few seconds later, the UI automatically reflects those changes without a refresh.

### 4. Advanced UI Components (Aceternity & Shadcn)
*   **Challenge**: Integrating premium Aceternity UI components (like `BackgroundBeams` and `MovingBorder`) with standard Shadcn components requires careful Tailwind configuration to avoid conflicts.
*   **Challenge**: Some Shadcn components (like `Select`) had issues with direct CLI installation in our environment.
*   **Solution**: We manually implemented/adjusted the complex UI components where necessary, ensuring they shared the same `tailwind-merge` and `clsx` utility structure for consistent styling. We tailored the `theme` configuration to support both the "Cyberpunk/Dark" aesthetic of Aceternity and the clean utility of Shadcn.

---

## 📜 License

MIT License.
