import NewsList from "@/components/news-list";
import getNews from "@/lib/get-news"
import { NewsArticle } from "@/lib/news-type";

export default async function NewsPage() {
    
    // retrieve all approved news articles from the db
    const news: NewsArticle[] = await getNews();

    return (
        <>
            <h1 className="font-heading font-semibold text-2xl md:text-3xl mt-0 mb-4">Pedestrian News</h1>
            <NewsList news={news} />
        </>
    );
}