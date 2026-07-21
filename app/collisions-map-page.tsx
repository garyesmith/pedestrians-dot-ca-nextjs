import CollisionsMapWrapper from "@/components/collisions-map-wrapper";
import { createClient } from "@/lib/supabase/server";
import { LocationRow } from "@/lib/locations-type";
import { MapSearchProps} from "@/lib/mapsearchprops-interface";
import { CitySearchSelect } from "@/components/city-search-select";

const locations: LocationRow[] = [];

export default async function CollisionsMapPage({ searchParams }: MapSearchProps) {
    
    const supabase = await createClient();
    
    const resolvedSearchParams = await searchParams;
    
    const cityRaw = resolvedSearchParams.city;
    var city: string = Array.isArray(cityRaw) 
    ? cityRaw[0] 
    : cityRaw || 'All'; 

    var earliestDate = resolvedSearchParams.earliest;
    var latestDate = resolvedSearchParams.latest;

    if (typeof earliestDate == "undefined") {
        earliestDate='2026-05-10';
    }
    if (typeof latestDate =="undefined") {
        latestDate=new Date().toLocaleDateString('en-CA');
    }

    //earliestDate=earliestDate.toString().replaceAll("/","-");
    //latestDate=latestDate.toString().replaceAll("/","-");

    let query = supabase
        .from("collisions")
        .select(`
            id,
            url,
            title,
            collision_date,
            collision_timeofday,
            latitude,
            longitude,
            location,
            category,
            collision_date,
            pedestrians_injured,
            pedestrians_fatal,
            occupants_injured,
            occupants_fatal,
            other_injured,
            other_fatal,
            hit_and_run,
            under_influence
        `)
        .eq("status", "approved")
        .eq("category", "collision")
        .not("latitude", "is", null)
        .not("longitude", "is", null)
        .order('collision_date', { ascending: false }
    );

    if (city!="All") {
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

    return (
        <CollisionsMapWrapper rows={locations} cityFilter={<CitySearchSelect />} />
    );
}