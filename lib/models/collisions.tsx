
import { createClient } from "@/lib/supabase/server";
import { supabase as publicSupabase } from "@/lib/supabase/public";
import { CollisionRecord } from "@/lib/types/collisions";
import { DistrictCollisionsData } from "@/lib/types/census-districts"

// get all approved collisions, filtered by city and dates if provided
export async function getCollisions(city:string='all', earliestDate:string='', latestDate:string=''): Promise<CollisionRecord[]> {

    const supabase = await createClient();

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

    if (city!="all") {
        query = query.eq("city", city);
    }
    if (earliestDate.length) {
        query = query.gte('collision_date', earliestDate);
    }
    if (latestDate.length) {
        query = query.lte('collision_date', latestDate);
    }

    const { data, error } = await query;

    if (error) {
        throw new Error(`Failed to fetch collisions: ${error.message}`);
    }

    return data as CollisionRecord[];

}

// add a bare-bones collision record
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

// give one collision record a 'hidden' status
export async function hideCollision(collisionId:string): Promise<boolean> {

    const supabase = await createClient();

    const { data: updatedRow, error } = await supabase
    .from('collisions')
    .update({ 
      status: "hidden", 
      updated_at: new Date().toISOString()

    })
    .eq('id', collisionId)
 
  if (error) {
    console.log("Collisions hide failed:");
    console.log(error.message);
    return false;
  }

  return true;

}

// update a single collision record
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

// retrieve array of all cities for currently approved collisions, with duplicates removed
export async function getUniqueCollisionCities(): Promise<string[]> {

    'use cache';
    
    // retrieve all cities from approved collisions
    const { data, error: citiesError } = await publicSupabase
    .from("collisions")
    .select('city')
    .eq("status", "approved")
    .eq("category", "collision")
    .order('city', { ascending: true });

    if (citiesError) {
        throw new Error(`Failed to fetch cities: ${citiesError.message}`);
    }

    if (!data) return [];

    // de-duplicate the list by:
    // 1. using map to extract only the city values from the objects
    // 2. putting values a set which will eliminate duplicates
    // 3. filtering to keep only values that resolve to 'true' to remove nulls
    // 4. converting the set back to an array
    const uniqueCities:string[] = [...new Set(
        data
        .map(row => row.city)
        .filter(Boolean) 
    )];

    return uniqueCities

}

// get collision information for all census districts, including calculated collision rates per 100k
export async function getCollisionCensusDistrictRates(): Promise<Record<string, DistrictCollisionsData>> {
  
  const supabase = await createClient();
  const collisions= await getCollisions();

  // read in census population data for each district
  const { data: districtsData, error: distError } = await supabase
    .from('census_districts')
    .select('CDUID, population_2021');

  // create an index of all collision outcome totals (injuries and fatalities) by CDUID
  const collisionIndex: Record<string, number> = {};
  collisions?.forEach((row) => {
    const recordCduid = row.census_CDUID; 
    if (!recordCduid) return;
    const casualties = (row.pedestrians_injured || 0) + (row.pedestrians_fatal || 0);
    collisionIndex[recordCduid] = (collisionIndex[recordCduid] || 0) + casualties;
  });

  // loop through all census districts to aggregate all values and calculate collision rate per 100k
  const processedMetrics: Record<string, DistrictCollisionsData> = {};
  districtsData?.forEach((district) => {
    const cduid = district.CDUID;
    const population = district.population_2021 || 0;
    const totalCollisions = collisionIndex[cduid] || 0;
    const ratePer100k = population > 0 ? (totalCollisions / population) * 100000 : 0;
    processedMetrics[cduid] = {
      cduid,
      totalCollisions,
      population,
      ratePer100k: parseFloat(ratePer100k.toFixed(2)),
    };
  });
  return processedMetrics;
}