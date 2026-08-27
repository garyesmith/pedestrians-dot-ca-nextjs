import NewsList from "@/components/news-list";
import getNews from "@/lib/data/news"
import getSources from "@/lib/data/sources"
import { NewsRecord } from "@/lib/types/news";
import type { SourceRecord } from "@/lib/types/sources";

export const metadata = {
  title: "Pedestrians.ca | Pedestrian News",
  description:
    "A regularly updated feed of recent news coverage related to pedestrian safety in Ontario.",
}

export default async function NewsPage() {
    
    // retrieve all approved news articles from the db
    const news: NewsRecord[] = await getNews(1);

    // retrieve all sources from the db
    const sources: SourceRecord[] = await getSources();

    const now = new Date().toISOString();

    return (
        <>
            <h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Pedestrian News Feed</h1>
            <p className="text-lg my-8 text-pretty max-w-[1024px]">News relevant to pedestrian safety in Ontario, across Canada, and around the world.</p>
            <NewsList news={news} sources={sources} hasMore={news.length === 10} now={now} />
        </>
    );
}