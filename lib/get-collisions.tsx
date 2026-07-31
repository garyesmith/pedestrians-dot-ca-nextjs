
import { createClient } from "@/lib/supabase/server";
import { LocationRow } from "@/lib/locations-type";

export default async function getCollisions(): Promise<LocationRow[]> {

    console.log("getCollisions started");

    const supabase = await createClient();

    console.log("supabase client created");

    const { data, error: collisionsError } = await supabase
    .from("collisions")
    .select("id, collision_date, collision_timeofday, title, url, latitude, longitude, location, city, pedestrians_injured, pedestrians_fatal, occupants_injured, occupants_fatal, other_injured, other_fatal, hit_and_run_reported, under_influence_reported")
    .eq("status", "approved")
    .eq("category", "collision")
    .order('collision_date', { ascending: false });

    if (collisionsError) {
        throw new Error(`Failed to fetch collisions: ${collisionsError.message}`);
    }

        return data as LocationRow[];

}