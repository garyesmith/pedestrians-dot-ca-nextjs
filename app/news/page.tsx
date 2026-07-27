
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import formatFancyDate from "@/lib/format-fancy-date";
import { getDomainFromUrl } from "@/lib/get-domain-from-url"

export default async function NewsPage() {
    
    const supabase = await createClient();

    // get news data
    const { data, error: newsError } = await supabase
    .from("collisions")
    .select("id, title, url, created_at, image_url")
    .eq("status", "approved")
    .eq("category", "news")
    .order('created_at', { ascending: true });

    if (newsError) {
        throw new Error(`Failed to fetch news: ${newsError.message}`);
    }

    return (
        <>
            <h1 className="font-heading font-bold text-3xl my-4">News Feed</h1>
            <p className="text-base my-4">Recent news articles related to pedestrian safety and infrastructure.</p>
            {data.map((article) => (
                <div key={article.id} className="w-full max-w-[1024px] h-auto min-h-[120px] flex mb-5">
                    <div className="flex w-full pt-4 border-top border-gray-200">
                        <div className="w-[11%] min-w-[96px] max-w-[200px] m-0 mr-3 p-0 pt-2 h-full">
                            <Link href={article.url} target="blank">
                                <img src={article.image_url || "./placeholder-news.png"}
                                    alt="Image for ${article.title}"
                                    className="w-full h-auto border border-gray-500"
                                />
                            </Link>
                        </div>
                        <div className="w-[90%] w-full h-full float-left">
                            <h2 className="font-heading text-xl md:text-2xl mt-2 m-0 font-bold text-pretty">
                                <Link href={article.url} target="blank">
                                    {article.title}
                                </Link>
                            </h2>
                            <p className="text-xl text-lg md:text-xl flex flex-col md:flex-row md:items-center mt-1 text-pretty">
                                Posted {formatFancyDate(article.created_at)} on {getDomainFromUrl(article.url)}.
                                <span className="whitespace-nowrap ml-2">
                                    <Link href={article.url} 
                                    target="_blank" 
                                    className="hover:underline! text-sky-700 m-0 text-lg">
                                        Read
                                    </Link>&nbsp;<img src="./icon-new-tab.png" alt="Opens in new tab" className="w-[14px] h-auto inline" />
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </>
    );
}