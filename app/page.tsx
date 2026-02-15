import { createClient } from "@/lib/supabase/server";
import { AuthButton } from "@/components/auth-button";
import { Dashboard } from "@/components/dashboard";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { ButtonMove } from "@/components/ui/moving-border";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="h-screen w-full rounded-md bg-neutral-950 relative flex flex-col items-center justify-center antialiased overflow-hidden">
        <div className="max-w-2xl mx-auto p-4 relative z-20 text-center">
          <h1 className="relative z-20 text-4xl md:text-7xl bg-clip-text text-transparent bg-gradient-to-b from-neutral-200 to-neutral-600 text-center font-sans font-bold">
            Smart Bookmark Manager
          </h1>
          <div className="my-6">
            <TextGenerateEffect words="Organize, track, and access your favorite websites with ease. Secure, fast, and always in sync." />
          </div>
          <div className="mt-8 flex justify-center relative z-20">
            <ButtonMove
              borderRadius="1.75rem"
              className="bg-white dark:bg-slate-900 text-black dark:text-white border-neutral-200 dark:border-slate-800"
            >
              <div className="w-full h-full flex items-center justify-center">
                <AuthButton />
              </div>
            </ButtonMove>
          </div>
        </div>
        <BackgroundBeams />
      </div>
    );
  }

  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <Dashboard initialBookmarks={bookmarks || []} user={user} />
  );
}
