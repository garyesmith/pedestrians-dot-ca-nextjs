import CollisionsMapWrapper from "@/components/collisions-map-wrapper";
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
        <div className="relative">
            <h1 className="font-heading font-semibold text-3xl mt-0 mb-4">Pedestrian Collisions</h1>
            <select id="download" key={Date.now()} name={`category-${Date.now()}`} defaultValue="" autoComplete="off" className="font-body hidden sm:block sm:absolute top-1 right-0 text-sm text-sky-700 bg-gray-100 rounded px-5 py-1">
                <option value="" disabled>Download data as...</option>
                <option value="geojson">Download as GeoJSON</option>
                <option value="shapefile">Download as Shapefile</option>
                <option value="csv">Download as CSV</option>
            </select>
            <CollisionsMapWrapper rows={locations} cities={cities} />
        </div>
    );
}