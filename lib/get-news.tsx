
import { createClient } from "@/lib/supabase/server";

const ITEMS_PER_PAGE = 10;

export default async function getNews(page = 1) {

    const supabase = await createClient();

    const from = (page - 1) * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;

    const { data, error: newsError } = await supabase
    .from("collisions")
    .select("id, title, url, collision_date, image_url")
    .eq("status", "approved")
    .eq("category", "news")
    .order('collision_date', { ascending: false })
    .order("created_at", { ascending: false })
    .range(from, to);

    if (newsError) {
        throw new Error(`Failed to fetch news: ${newsError.message}`);
    }

    return data;

}