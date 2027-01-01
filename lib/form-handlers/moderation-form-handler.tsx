"use server";

import { createClient } from "@/lib/supabase/server";
import type { CollisionRecord } from "@/lib/types/collisions";
import type { PedestrianRecord } from "@/lib/types/pedestrians";
import { hideCollision, updateCollision } from "@/lib/models/collisions";
import { recreateCollisionPedestrians } from "@/lib/models/pedestrians";
import { revalidatePath } from "next/cache"; 

export type FormState = {
  success: boolean;
  message: string;
  row?: CollisionRecord;
};

export async function submitModerateForm(prevState: FormState, formData: FormData): Promise<FormState> {
    
  // this is passed as attribute on one of the three submit buttons (approved/hidden/draft)
  const status = formData.get("status") || "draft"; 
  const collisionId = formData.get('collision-id') as string;

  // if this is a hide request, do so immediately without processing all the other fields
  if (status=="hidden") {
    if (await hideCollision(collisionId)) {
      return {
        success: true,
        message: 'Collision hidden.'
      }
    } else {
      return {
        success: false,
        message: 'Failed to hide collision.'
      }
    }
  }

  let latitude:number | null | string = formData.get('latitude') as string;
  if (latitude!==null) {
    latitude = parseFloat(latitude);
  }
  let longitude:number | null | string = formData.get('longitude') as string;
  if (longitude!==null) {
    longitude = parseFloat(longitude);
  }

  // if not a hide request, build out values for record to update
  let updateRecord={
    id: collisionId,
    status: status as string,
    title: formData.get('title') as string,
    url: formData.get('url') as string,
    location: formData.get('address') as string,
    category: formData.get('category') as string,
    collision_date: formData.get('collision-date') as string,
    collision_timeofday: formData.get('collision-timeofday') as string,
    latitude,
    longitude,
    vehicle_type: formData.get('vehicle-type') as string,
    road_type: formData.get('road-type') as string,
    city: formData.get('city') as string,
    census_CDUID: formData.get('census_CDUID') as string,
    hit_and_run_reported: formData.has('hit-and-run') as boolean,
    under_influence_reported: formData.has('under-influence') as boolean,
    pedestrians_injured: 0,
    pedestrians_fatal: 0,
  }

  console.log("UPDATE RECORD:");
  console.log(updateRecord);

  // obtain pedestrians data as a raw string of (hopefully) JSON
  const pedestriansRaw = formData.get("pedestrians");

  // define an empty array to hold pedestrian data, and define its type
  let pedestrians: {
    id?: string;
    outcome: "injured" | "fatal" | "unknown";
    age: string;
    gender: string;
  }[] = [];

  // attempt to parse the pedestrians string into a JSON object
  if (typeof pedestriansRaw === "string" && pedestriansRaw) {
    try {
      pedestrians = JSON.parse(pedestriansRaw);
    } catch {
      return {
        success: false,
        message: "Invalid pedestrian data."
      };
    }
  }

  // define all valid values for pedestrian properties
  const validOutcomes = ["injured", "fatal", "unknown"];
  const validAges = [
    "unknown",
    "infant",
    "child",
    "teenager",
    "adult",
    "senior",
    "20s",
    "30s",
    "40s",
    "50s",
    "60s",
    "70s",
    "80s",
    "90s",
    "100+",
  ];
  const validGenders = ["unknown", "female", "male"];

  // loop through pedestrians object to make sure each contains only valid data
  for (const pedestrian of pedestrians) {
    if (!validOutcomes.includes(pedestrian.outcome)) {
      return {
        success: false,
        message: "Invalid pedestrian outcome."
      };
    }

    // abort with error if pedestrian age is invalid
    if (!validAges.includes(pedestrian.age)) {
      return {
        success: false,
        message: "Invalid pedestrian age."
      };
    }

    // abort with error if pedestrian gender is invalid
    if (!validGenders.includes(pedestrian.gender)) {
      return {
        success: false,
        message: "Invalid pedestrian gender."
      };
    }
  }

  // calculate summary totals for injuries and fatalities using the detailed pedestrian data
  updateRecord.pedestrians_injured = pedestrians.filter(
    p => p.outcome === "injured"
  ).length;
  updateRecord.pedestrians_fatal = pedestrians.filter(
    p => p.outcome === "fatal"
  ).length;

  console.log(`Saving collision with ID: ${collisionId}`);

  // update the record in the collisions table
  if (!updateCollision(updateRecord)) {
    return { success: false, message: 'Collision could not be updated.' }
  }

  // delete an recreate records in pedestrians table for this collision
  if (!recreateCollisionPedestrians(collisionId, pedestrians as PedestrianRecord[])) {
    return { success: false, message: 'Collision pedestrian records could not be updated.' }
  }

  console.log("Form Save Succeeded.");
  
  revalidatePath('/moderation'); 

  return { success: true, message: "Record saved successfully." };

}