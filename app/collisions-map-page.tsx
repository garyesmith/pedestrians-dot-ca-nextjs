import CollisionsMapWrapper from "@/components/collisions-map-wrapper";
import { createClient } from "@/lib/supabase/server";
import { MapSearchProps} from "@/lib/types/map-search-props";
import DownloadDataSelect from "@/components/download-data-select";
import type { SourceRecord } from "@/lib/types/sources";
import getSources from "@/lib/models/sources"

export const metadata = {
  title: "Pedestrians.ca | Ontario Pedestrian Collision Map",
  description:
    "Tracking, mapping, and analysing breaking news about pedestrian-involved collisions in Ontario, Canada.",
}

export default async function CollisionsMapPage({ searchParams }: MapSearchProps) {
    
    const supabase = await createClient();

    // get data to later populate cities select 
    const { data, error: citiesError } = await supabase
    .from("collisions")
    .select('city')
    .eq("status", "approved")
    .eq("category", "collision")
    .order('city', { ascending: true });

    if (citiesError) {
        throw new Error(`Failed to fetch cities: ${citiesError.message}`);
    }

    const cities = [...new Set(
        data
        .map(row => row.city)
        .filter(Boolean)
    )];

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

    if (typeof earliestDate == "undefined" || !earliestDate.length) {
        earliestDate='2026-05-01';
    }
    if (typeof latestDate == "undefined" || !latestDate.length) {
        latestDate=new Date().toLocaleDateString('en-CA');
    }

    let query = supabase
        .from("collisions")
        .select(`
            id,
            url,
            title,
            status,
            collision_date,
            collision_timeofday,
            image_url,
            latitude,
            longitude,
            location,
            category,
            collision_date,
            pedestrians_injured,
            pedestrians_fatal,
            hit_and_run_reported,
            under_influence_reported,
            vehicle_type,
            road_type,
            city,
            census_CDUID,
            updated_at
        `)
        .eq("status", "approved")
        .eq("category", "collision")
        .not("latitude", "is", null)
        .not("longitude", "is", null)
        .order('collision_date', { ascending: false })
        .order('created_at', { ascending: false });
    );

    if (city!="all") {
        query = query.eq("city", city);
    }
    if (typeof earliestDate != "undefined") {
        query = query.gte('collision_date', earliestDate);
    }
    if (typeof latestDate != "undefined") {
        query = query.lte('collision_date', latestDate);
    }

    const { data: locations, error } = await query;

    if (error) {
        console.error(error);
        return <div>Error loading locations.</div>;
    }

    const sources: SourceRecord[] = await getSources();

    return (
        <div className="relative">
            <h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Pedestrian Collision Map</h1>
            <DownloadDataSelect />
            <CollisionsMapWrapper rows={locations} cities={cities} sources={sources} selectedCollisionId={selectedCollisionId} />
        </div>
    );
}