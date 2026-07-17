import CollisionsMapWrapper from "@/components/collisions-map-wrapper";
import { createClient } from "@/lib/supabase/server";
import { LocationRow } from "@/lib/locations-type";

const locations: LocationRow[] = [];

export default async function CollisionsMapPage() {
    const supabase = await createClient();

    const { data: locations, error } = await supabase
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
        collision_date
    `)
    .eq("status", "approved")
    .eq("category", "collision")
    .not("latitude", "is", null)
    .not("longitude", "is", null);

    if (error) {
    console.error(error);
    return <div>Error loading locations.</div>;
    }

    return (
        <CollisionsMapWrapper rows={locations} />
    );
}