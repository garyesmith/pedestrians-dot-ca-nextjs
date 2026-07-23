
import { ThemeSwitcher } from "@/components/theme-switcher";
import { NavLinks } from "@/components/nav-links";
import Link from "next/link";
import { Suspense } from "react";
import CollisionsMapPage from "./collisions-map-page";
import { MapSearchProps} from "@/lib/mapsearchprops-interface";

const year = new Date().getFullYear();

export default async function Home({ searchParams }: MapSearchProps) {

  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="flex-1 w-full flex flex-col gap-10 items-center">
        <nav className="z-[1001] w-full flex justify-center border-b border-b-foreground/10 h-16">
          <div className="w-full max-w-7xl flex justify-between items-center p-3 px-5 text-sm md:text-md">
            <div className="w-1/3 font-heading font-bold">
              <Link href={"/"}>Ontario Pedestrian <br className="block md:hidden" /><span className="whitespace-nowrap">Collision Tracker</span></Link>
            </div>
            <NavLinks currPage="collisions" />
          </div>
        </nav>
        <div className="flex-1 flex flex-col gap-20 w-full max-w-7xl p-0">
          <main className="flex-1 flex flex-col gap-6 mx-4">
            <div className="flex-1 w-full flex flex-col gap-12">
              <div className="w-full">
                <Suspense key="supabase-view-collisions-stream" fallback={<p className="w-full h-[500px] bg-gray-200 rounded-lg flex justify-center items-center"><img src="/loading.gif" alt="Loading..." className="w-[32px] h-auto center" /></p>}>
                  <CollisionsMapPage searchParams={searchParams} />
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
