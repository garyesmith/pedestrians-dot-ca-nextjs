import NewsList from "@/components/news-list";
import getNews from "@/lib/get-news"
import getSources from "@/lib/get-sources"
import { NewsArticle } from "@/lib/news-type";
import type { Source } from "@/lib/source-type";

export const metadata = {
  title: "Pedestrians.ca | Pedestrian News",
  description:
    "A regularly updated feed of recent news coverage related to pedestrian safety in Ontario.",
}

export default async function NewsPage() {
    
    // retrieve all approved news articles from the db
    const news: NewsArticle[] = await getNews(1);

    // retrieve all sources from the db
    const sources: Source[] = await getSources();

    const now = new Date().toISOString();

    return (
        <>
            <h1 className="font-heading font-semibold text-xl md:text-2xl mt-2 mb-4">Pedestrian News Feed</h1>
            <p className="text-lg my-8 text-pretty max-w-[1024px]">News about pedestrians and traffic safety beyond collision reporting.</p>
            <NewsList news={news} sources={sources} hasMore={news.length === 10} now={now} />
        </>
    );
}