
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { format, formatDistanceToNow } from 'date-fns';
import React from "react";

export default async function NewsPage() {
    
    const supabase = await createClient();

    // get news data
    const { data, error: newsError } = await supabase
    .from("collisions")
    .select('title, url, created_at')
    .eq("status", "approved")
    .eq("category", "news")
    .order('created_at', { ascending: true });

    if (newsError) {
        throw new Error(`Failed to fetch news: ${newsError.message}`);
    }

    return (
        <>
            <h1 className="font-heading font-bold text-4xl my-4">News Feed</h1>
            <p className="text-base my-4">Recent news articles related to pedestrian safety and infrastructure.</p>
            {data.map((article) => (
                <h2 className="font-heading text-xl font-bold mt-4">
                    <Link href={article.url} target="blank">
                        {article.title}</Link>
                    </h2>
            ))}
        </>
    );
}