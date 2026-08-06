
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Suspense } from "react";
import CollisionsMapPage from "./collisions-map-page";
import { MapSearchProps} from "@/lib/mapsearchprops-interface";
import PageHeader from "@/components/page-header";
import PageFooter from "@/components/page-footer";

export default async function Home({ searchParams }: MapSearchProps) {

  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="flex-1 w-full flex flex-col gap-10 items-center">
        <nav className="z-[1001] w-full flex justify-center">
          <PageHeader currPage="collisions" />
        </nav>
        <div className="flex-1 flex flex-col gap-20 w-full max-w-7xl p-0">
          <main className="flex-1 flex flex-col gap-6 mx-4">
            <div className="flex-1 w-full flex flex-col gap-12">
              <div className="w-full">
                <Suspense key="supabase-collisions-suspense" fallback={<div className="w-full"><h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Pedestrian Collision Tracker</h1><div className="w-full h-[340px] md:h-[500px] bg-gray-200 rounded-lg flex justify-center items-center"><img src="/loading.gif" alt="Loading..." className="w-[32px] h-auto center" /></div></div>}>
                  <CollisionsMapPage searchParams={searchParams} />
                </Suspense>
              </div>
            </div>
          </main>
        </div>
        <PageFooter />
      </div>
    </main>
  );
}
