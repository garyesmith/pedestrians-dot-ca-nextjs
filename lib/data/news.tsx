
import { createClient } from "@/lib/supabase/server";

const ITEMS_PER_PAGE = 12;

export default async function getNews(page = 1) {
    const supabase = await createClient();

    const from = (page - 1) * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;

    console.log("getNews page:", page);
    console.log("getNews range:", from, to);

    const {
        data,
        error: newsError,
        count,
    } = await supabase
        .from("collisions")
        .select(
            "id, title, url, collision_date, image_url",
            { count: "exact" }
        )
        .eq("status", "approved")
        .eq("category", "news")
        .order("collision_date", { ascending: false })
        .order("created_at", { ascending: false })
        .range(from, to);

    if (newsError) {
        throw new Error(`Failed to fetch news: ${newsError.message}`);
    }

    return {
        articles: data ?? [],
        totalCount: count ?? 0,
    };
}
