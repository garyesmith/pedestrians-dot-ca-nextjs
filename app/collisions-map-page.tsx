import CollisionsMapWrapper from "@/components/collisions-map-wrapper";
import CollisionsMapFilter from "@/components/collisions-map-filter";
import CollisionsList from "@/components/collisions-list";
import { createClient } from "@/lib/supabase/server";
import { MapSearchProps} from "@/lib/mapsearchprops-interface";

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
    var city: string = Array.isArray(cityRaw) 
    ? cityRaw[0] 
    : cityRaw || 'All'; 

    // filter by city and date range picker values
    var earliestDate = resolvedSearchParams.earliest;
    var latestDate = resolvedSearchParams.latest;

    if (typeof earliestDate == "undefined" || !earliestDate.length) {
        earliestDate='2026-05-10';
    }
    if (typeof latestDate =="undefined" || !latestDate.length) {
        latestDate=new Date().toLocaleDateString('en-CA');
    }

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
            under_influence,
            city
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
        <>
            <CollisionsMapWrapper rows={locations} />
            <CollisionsMapFilter cities={cities} />
            <CollisionsList rows={locations} />
        </>
    );
}