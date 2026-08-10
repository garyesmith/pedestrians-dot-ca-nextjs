"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from 'next/image'
import formatFancyDate from "@/lib/format-fancy-date";
import { FormattedDate } from "@/components/formatted-date";
import { getDomainFromUrl } from "@/lib/get-domain-from-url";
import { NewsArticle } from "@/lib/news-type";
import { SourceListProps } from "@/lib/source-type";

type NewsListProps = {
  news: NewsArticle[];
  hasMore: boolean;
  now: string;
} & SourceListProps;

const ITEMS_PER_PAGE = 10;

export default function NewsList({
  news: initialNews,
  sources,
  hasMore: initialHasMore,
  now,
}: NewsListProps) {
  
  const [news, setNews] = useState(initialNews);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [formattedDate, setFormattedDate] = useState('');

  async function loadMore() {
    if (loading || !hasMore) return;

    setLoading(true);

    try {
      const nextPage = page + 1;

      const response = await fetch(
        `/api/news?page=${nextPage}`
      );

      if (!response.ok) {
        throw new Error("Failed to load news");
      }

      const result = await response.json();

      setNews((current) => [
        ...current,
        ...result.articles,
      ]);

      setPage(nextPage);
      setHasMore(result.hasMore);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
        {news.map((article) => (
            <div key={article.id} className="w-full max-w-[940px] h-auto min-h-[130px] flex mb-5">
                <div className="flex w-full pt-4 border-top border-gray-200">
                    <div className="w-[20%] min-w-[75px] max-w-[130px] m-0 mr-3 p-0 pt-3 h-full">
                        <Link href={article.url} target="blank">
                            <Image src={article.image_url || "./placeholder-news.png"}
                                alt={"Image for " + article.title}
                                className="w-full h-auto border-0 aspect-square rounded-lg"
                                placeholder="blur"
                                blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAoHCBYWFRgWFhYZGRgZGBoYGBgYGBgYGBgYGBgZGRgYGBgcIS4lHB4rIRgYJjgmKy8xNTU1GiQ7QDs0Py40NTEBDAwMEA8QHhISHzQkISQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NP/AABEIAOEA4QMBIgACEQEDEQH/xAAWAAEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEAEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEQEBAQAAAAAAAAAAAAAAAAAAAQL/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAAEAAQBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAH/2gAMAwEAAhEDEQA/AKgA/9k="
                                width="130"
                                height="130"
                            />
                        </Link>
                    </div>
                    <div className="w-[80%] w-full h-full float-left">
                        <h2 className="font-heading text-lg md:text-xl mt-2 m-0 font-semibold text-balanced">
                            <Link href={article.url} target="blank" className="hover:!underline">
                                {article.title}
                            </Link>
                        </h2>
                        <p className="text-base md:text-lg flex flex-col md:flex-row md:items-center mt-1 text-balanced">
                            <FormattedDate collisionDate={article.collision_date} collisionTime="" />&nbsp;via {getDomainFromUrl(article.url, sources)}.
                            <span className="hidden whitespace-nowrap ml-0 mt-1 md:mt-0 md:ml-2">
                                <Link href={article.url} 
                                target="_blank" 
                                className="hover:!underline text-sky-700 m-0 text-lg md:text-xl">Read
                                </Link>&nbsp;<img src="./icon-new-tab.png" alt="Opens in new tab" className="w-[14px] h-auto inline" />
                            </span>
                        </p>
                    </div>
                </div>
            </div>
        ))}
        {hasMore && (
            <div className="flex justify-center items-center w-full h-auto my-12">
              <button 
              onClick={loadMore}
                disabled={loading}
                className="text-sky-700 hover:!underline text-lg md:text-xl px-6 py-2 rounded-md cursor-pointer"
              >
                Read More &nbsp;<span className="text-xs md:text-sm">▼</span>
              </button>
            </div>
        )}
    </>
  );
}