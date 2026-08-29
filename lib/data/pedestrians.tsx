import { createClient } from "@/lib/supabase/server";
import type { PedestrianRecord } from "@/lib/types/pedestrians";

export async function getAllPedestrians(): Promise<PedestrianRecord[]> {
    const supabase = await createClient();

    const { data: pedestrianRows, error: pedestrianError } = await supabase
    .from("pedestrians")
    .select("id, collision_id, outcome, age, gender")
    .order("id");

    if (pedestrianError) {
        console.log("Could not retrieve pedestrian records.");
        return [];
    }

    return pedestrianRows;

}
export async function getCollisionPedestrians(collisionIds: string[]): Promise<PedestrianRecord[]> {

    const supabase = await createClient();

    const { data: pedestrianRows, error: pedestrianError } = await supabase
    .from("pedestrians")
    .select("id, collision_id, outcome, age, gender")
    .in(
      "collision_id",
      collisionIds
    )
    .order("id");

    if (pedestrianError) {
        console.log("Could not retrieve pedestrian records.");
        return [];
    }

    return pedestrianRows;

}

export async function recreateCollisionPedestrians(collisionId:string, pedestrians:PedestrianRecord[]): Promise<boolean> {

    // Delete any existing pedestrian records for this collision
    const supabase = await createClient();
    const { error: deletePedestriansError } = await supabase
        .from("pedestrians")
        .delete()
        .eq("collision_id", collisionId);

    if (deletePedestriansError) {
        return false;
    }

    // Insert new pedestrian records for this collision
    if (pedestrians.length > 0) {
        const pedestrianRows = pedestrians.map((pedestrian) => ({
            collision_id: collisionId,
            outcome: pedestrian.outcome,
            age: pedestrian.age,
            gender: pedestrian.gender,
        }));

        const { error: pedestrianInsertError } = await supabase
            .from("pedestrians")
            .insert(pedestrianRows);

        if (pedestrianInsertError) {
            return false;
        }
    }

    return true;

}