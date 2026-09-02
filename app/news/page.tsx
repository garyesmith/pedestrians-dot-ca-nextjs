import NewsList from "@/components/news-list";
import getNews from "@/lib/models/news"
import getSources from "@/lib/models/sources"
import type { SourceRecord } from "@/lib/types/sources";

export default async function NewsPage() {
    
    // fetch news data to populate initial page
    const { articles: news, totalCount } = await getNews(1); 
    const sources: SourceRecord[] = await getSources();
    const now = new Date().toISOString();

    return (
        <>
            <h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Pedestrian News Feed</h1>
            <p className="text-lg my-8 text-pretty max-w-[1024px]">News relevant to pedestrian safety in Ontario, across Canada, and around the world.</p>
            
            <NewsList
                initialNews={news}
                sources={sources}
                totalCount={totalCount}
            />
        </>
    );
}
