"use client";

import Link from "next/link";
import Image from 'next/image';
import { useSearchParams } from "next/navigation";
import { useState, useEffect, useTransition } from "react";
import { FormattedDate } from "@/components/formatted-date";
import { getDomainFromUrl } from "@/lib/get-domain-from-url";
import type { NewsRecord } from "@/lib/types/news"
import type { SourceRecord } from "@/lib/types/sources"
import { fetchNewsPageAction } from "@/lib/actions/news-actions";
import { getPageNumbers } from "@/lib/get-page-numbers";

const ITEMS_PER_PAGE = 12;

type NewsListClientProps = {
  initialNews: NewsRecord[];
  sources: SourceRecord[];
  totalCount: number;
};

export default function NewsList({ 
  initialNews, 
  sources, 
  totalCount, 
}: NewsListClientProps) {
  const searchParams = useSearchParams();
  const pageParam = searchParams.get("page");
  const page = Math.max(1, Number(pageParam) || 1);

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  // Local state manages the active stories array seamlessly
  const [articles, setArticles] = useState<NewsRecord[]>(initialNews);
  const [isPending, startTransition] = useTransition();

  // re-fetch news every single time the URL page variable transitions
  useEffect(() => {
    // Skip extra server call on initial mount load
    if (page === 1 && articles === initialNews) return;

    startTransition(async () => {
      const response = await fetchNewsPageAction(page);
      setArticles(response.articles);
    });
  }, [page]);

  return (
    <>
      <div 
        className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 select-all w-full visible ${
          isPending ? "invisible" : ""
        }`}
      >
        {articles.map((article: NewsRecord) => (
          <div 
            key={article.id} 
            className="flex flex-col border border-gray-200 hover:bg-gray-50 rounded-xl p-0 bg-white"
          >
            <Link 
              href={article.url} 
              target="_blank"
              draggable={false}
              className="flex flex-col h-full"
            >
              <div className="w-full mb-4">
                  <Image 
                    src={article.image_url || "/placeholder-news.png"}
                    alt={"Image for " + article.title}
                    className="w-full h-auto object-cover rounded-t-lg aspect-[16/10]"
                    placeholder="blur"
                    blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAoHCBYWFRgWFhYZGRgZGBoYGBgYGBgYGBgYGBgZGRgYGBgcIS4lHB4rIRgYJjgmKy8xNTU1GiQ7QDs0Py40NTEBDAwMEA8QHhISHzQkISQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NP/AABEIAOEA4QMBIgACEQEDEQH/xAAWAAEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEAEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEQEBAQAAAAAAAAAAAAAAAAAAAQL/w2BDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAAEAAQBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAH/2gAMAwEAAhEDEQA/AKgA/9k="
                    width="300"
                    height="200"
                  />
              </div>
              <div className="flex flex-col flex-1">
                <h2 className="font-heading text-lg font-semibold text-pretty leading-tight line-clamp-4 mb-2 px-4 text-sky-700 hover:underline">
                    {article.title}
                </h2>
                <div className="mt-auto pt-2 px-4 mb-4 text-base text-gray-600">
                  <FormattedDate collisionDate={article.collision_date} collisionTime="" /><br />
                  From {getDomainFromUrl(article.url, sources)}
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-1 sm:gap-2 my-12 flex-wrap">
          {getPageNumbers(page, totalPages).map((pageNumber, index) => {
            if (pageNumber === "ellipsis") {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="px-1 sm:px-2 text-gray-500"
                  aria-hidden="true"
                >
                  …
                </span>
              );
            }

            const isActive = pageNumber === page;

            return (
              <Link
                key={pageNumber}
                href={
                  pageNumber === 1
                    ? "/news"
                    : `/news?page=${pageNumber}`
                }
                onClick={() => {
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  });
                }}
                aria-current={isActive ? "page" : undefined}
                className={`px-2.5 py-1.5 sm:px-3 sm:py-2 rounded text-sm sm:text-base ${
                  isActive
                    ? "bg-sky-700 text-white"
                    : "text-sky-700 hover:bg-gray-100"
                }`}
              >
                {pageNumber}
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
