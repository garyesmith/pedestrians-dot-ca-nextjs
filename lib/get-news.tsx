
import { createClient } from "@/lib/supabase/server";

export default async function getNews() {

    const supabase = await createClient();

    const { data, error: newsError } = await supabase
    .from("collisions")
    .select("id, title, url, collision_date, image_url")
    .eq("status", "approved")
    .eq("category", "news")
    .order('collision_date', { ascending: false });

    if (newsError) {
        throw new Error(`Failed to fetch news: ${newsError.message}`);
    }

    return data;

}