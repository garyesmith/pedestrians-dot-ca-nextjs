import { createClient } from '@/lib/supabase/server';
import { ThemeSwitcher } from "@/components/theme-switcher";
import { NavLinks } from "@/components/nav-links";
import Link from "next/link";
import { Suspense } from "react";
import CollisionsMapPage from "./collisions-map-page";

const year = new Date().getFullYear();

export default async function Home() {
  
 

  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="flex-1 w-full flex flex-col gap-10 items-center">
        <nav className="w-full flex justify-center border-b border-b-foreground/10 h-16">
          <div className="w-full max-w-7xl flex justify-between items-center p-3 px-5 text-md">
            <div className="w-1/4 font-heading font-bold">
              <Link href={"/"}>Ontario Pedestrian Collision Tracker</Link>
            </div>
            <NavLinks currPage="collisions" />
          </div>
        </nav>
        <div className="flex-1 flex flex-col gap-20 w-full max-w-7xl p-0">
          <main className="flex-1 flex flex-col gap-6 mx-4">
            <div className="flex-1 w-full flex flex-col gap-12">
              <div className="w-full">
                <Suspense key="supabase-view-collisions-stream" fallback={<p>Loading data...</p>}>
                  <CollisionsMapPage />
                </Suspense>
              </div>
            </div>
          </main>
        </div>

        <footer className="w-full flex items-center justify-center border-t mx-auto text-center text-xs gap-8 py-16">
          <p>
            &copy; {year} Gary Smith. Powered by{" "}
            <a
              href="https://supabase.com/?utm_source=create-next-app&utm_medium=template&utm_term=nextjs"
              target="_blank"
              className="font-bold hover:underline"
              rel="noreferrer"
            >
              Supabase
            </a>
          </p>
          <ThemeSwitcher />
        </footer>
      </div>
    </main>
  );
}
