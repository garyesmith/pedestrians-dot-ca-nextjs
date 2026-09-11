import PageHeader from "@/components/page-header";
import PageFooter from "@/components/page-footer";
import CollisionsMap from "@/components/collisions-map";
import CollisionsMapFilter from "@/components/collisions-map-filter";
import CollisionsList from "@/components/collisions-list";
import { MapSearchProps} from "@/lib/types/map-search-props";
import DownloadDataSelect from "@/components/download-data-select";
import type { SourceRecord } from "@/lib/types/sources";
import getSources from "@/lib/models/sources"
import type { CollisionRecord } from "@/lib/types/collisions";
import { getCollisions, getUniqueCollisionCities } from "@/lib/models/collisions"
import { Suspense } from "react";

export const metadata = {
  title: "Pedestrians.ca | Ontario Pedestrian Collision Map",
  description:
    "Tracking, mapping, and analysing breaking news about pedestrian-involved collisions in Ontario, Canada.",
}

export default async function Home({ searchParams }: MapSearchProps) {
    
    const cities:string[] = await getUniqueCollisionCities();
    
    // get filter params
    const resolvedSearchParams = await searchParams;
    const cityRaw = resolvedSearchParams.city;
    const city: string = Array.isArray(cityRaw)
    ? cityRaw[0]
    : cityRaw || "all";

    const selectedCollisionIdRaw = resolvedSearchParams.selectedCollisionId;
    const selectedCollisionId: string | undefined = Array.isArray(selectedCollisionIdRaw)
    ? selectedCollisionIdRaw[0]
    : selectedCollisionIdRaw;

    // filter by city and date range picker values
    var earliestDate = resolvedSearchParams.earliest;
    var latestDate = resolvedSearchParams.latest;

    // set some default date values
    if (typeof earliestDate == "undefined" || !earliestDate.length) {
        earliestDate='2026-05-01';
    }
    if (typeof latestDate == "undefined" || !latestDate.length) {
        latestDate=new Date().toLocaleDateString('en-CA');
    }

    const collisions:CollisionRecord[] = await getCollisions(city, earliestDate as string, latestDate as string);

    const sources: SourceRecord[] = await getSources();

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
                        <Suspense key="supabase-collisions-suspense" fallback={<div className="w-full"><h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Pedestrian Collision Map</h1><div className="w-full h-[340px] md:h-[500px] bg-gray-200 rounded-lg flex justify-center items-center"><img src="/loading.gif" alt="Loading..." className="w-[32px] h-auto center" /></div></div>}>
                        <div className="relative">
                            <h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Pedestrian Collision Map</h1>
                            <DownloadDataSelect />
                            <CollisionsMap collisions={collisions} selectedCollisionId={selectedCollisionId} sources={sources} />
                            <CollisionsMapFilter cities={cities} />
                            <CollisionsList rows={collisions} selectedCollisionId={selectedCollisionId} sources={sources} />
                        </div>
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