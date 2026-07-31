"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from 'next/cache'

export type FormState = {
  success: boolean
  message: string
}

export async function submitModerateForm(prevState: FormState, formData: FormData): Promise<FormState> {
    
  // obtain values from form submit
  const articleId = formData.get('article-id')
  const address = formData.get('address')
  const category = formData.get('category')
  const collisionDate = formData.get('collision-date')
  const collisionTimeOfDay = formData.get('collision-timeofday')
  const latitude: FormDataEntryValue | null = formData.get('latitude')
  const longitude: FormDataEntryValue | null = formData.get('longitude')
  const pedestrians_injured = formData.get('pedestrians-injured');
  const pedestrians_fatal = formData.get('pedestrians-fatal');
  const other_injured = formData.get('other-injured');
  const other_fatal = formData.get('other-fatal');
  const occupants_injured = formData.get('occupants-injured');
  const occupants_fatal = formData.get('occupants-fatal');
  const hit_and_run_reported = formData.get('hit-and-run');
  const under_influence_reported = formData.get('under-influence');
  const city = formData.get('city')
  
  // format data as required
  if (latitude==null) {
    var formattedLatitude: number | null = null;
  } else {
    var formattedLatitude: number | null = parseFloat(latitude.toString());
  }
  if (longitude==null) {
    var formattedLongitude: number | null = null;
  } else {
    var formattedLongitude: number | null = parseFloat(longitude.toString());
  }
  if (hit_and_run_reported==null) {
    var formattedHitRun=false;
  } else {
     var formattedHitRun=true;
  }
  if (under_influence_reported==null) {
    var formattedUnderInfluence=false;
  } else {
    var formattedUnderInfluence=true;
  }

  console.log(`Approving article ID: ${articleId}`);

  // run the update query on the supabase db
  const supabase = await createClient();
  const { error } = await supabase
    .from('collisions')
    .update({ 
      status: 'approved', 
      category: category, 
      location: address,
      collision_date: collisionDate ,
      collision_timeofday: collisionTimeOfDay,
      latitude: formattedLatitude,
      longitude: formattedLongitude,
      pedestrians_injured: pedestrians_injured,
      pedestrians_fatal: pedestrians_fatal,
      other_injured: other_injured,
      other_fatal: other_fatal,
      occupants_injured: occupants_injured,
      occupants_fatal: occupants_fatal,
      hit_and_run_reported: formattedHitRun,
      under_influence_reported: formattedUnderInfluence,
      city: city,

    })
    .eq('id', articleId);
 
  if (error) {
    console.log("Approval failed:");
    console.log(error.message);
    return { success: false, message: error.message }
  }

  console.log("Approval Succeeded.");
  
  revalidatePath('/moderation')

  return { success: true, message: 'Database updated.' }

}