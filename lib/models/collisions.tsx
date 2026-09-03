
import { createClient } from "@/lib/supabase/server";
import { CollisionRecord } from "@/lib/types/collisions";

export default async function getCollisions(): Promise<CollisionRecord[]> {

    const supabase = await createClient();

    const { data, error: collisionsError } = await supabase
        .from("collisions")
        .select("id, collision_date, collision_timeofday, title, url, latitude, longitude, location, city, census_CDUID, pedestrians_injured, pedestrians_fatal, vehicle_type, road_type, hit_and_run_reported, under_influence_reported")
        .eq("status", "approved")
        .eq("category", "collision")
        .order('collision_date', { ascending: false })
        .order('created_at', { ascending: false });

    if (collisionsError) {
        throw new Error(`Failed to fetch collisions: ${collisionsError.message}`);
    }

    return data as CollisionRecord[];

}

export async function addCollision(url:string, title: string): Promise<boolean> {

    const supabase = await createClient();

    const { data, error } = await supabase
        .from("collisions")
        .insert({
            url: url,
            title: title,
            status: 'draft'
        })

    if (error) {
        console.error("Insertion failed:", error);
        throw error;
    }

    return true;
}

export async function hideCollision(articleId:string): Promise<boolean> {

    const supabase = await createClient();

    const { data: updatedRow, error } = await supabase
    .from('collisions')
    .update({ 
      status: "hidden", 
      updated_at: new Date().toISOString()

    })
    .eq('id', articleId)
 
  if (error) {
    console.log("Collisions hide failed:");
    console.log(error.message);
    return false;
  }

  return true;

}

export async function updateCollision(updateRecord:any): Promise<boolean> {

    const supabase = await createClient();
  
    const { error } = await supabase
    .from('collisions')
    .update({ 
      status: updateRecord.status, 
      title: updateRecord.title,
      category: updateRecord.category, 
      location: updateRecord.location,
      collision_date: updateRecord.collision_date,
      collision_timeofday: updateRecord.collision_timeofday,
      latitude: updateRecord.latitude,
      longitude: updateRecord.longitude,
      pedestrians_injured: updateRecord.pedestrians_injured,
      pedestrians_fatal: updateRecord.pedestrians_fatal,
      hit_and_run_reported: updateRecord.hit_and_run_reported,
      under_influence_reported: updateRecord.under_influence_reported,
      city: updateRecord.city,
      census_CDUID: updateRecord.census_CDUID,
      vehicle_type: updateRecord.vehicle_type,
      road_type: updateRecord.road_type,
      updated_at: new Date().toISOString()

    })
    .eq('id', updateRecord.id)
    .select()
    .single();

    if (error) {
        console.log("Collisions update failed:");
        console.log(error.message);
        return false;
    }

    return true;

}