
"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState, useEffect, useTransition } from "react";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { getDomainFromUrl } from "@/lib/get-domain-from-url";
import type { NewsRecord } from "@/lib/types/news";
import type { SourceRecord } from "@/lib/types/sources";
import { fetchNewsPageAction } from "@/lib/actions/news-actions";
import { getPageNumbers } from "@/lib/get-page-numbers";

const timeZone = "America/Toronto";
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

  const [collisions, setCollisions] = useState<NewsRecord[]>(initialNews);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (page === 1 && collisions === initialNews) return;

    startTransition(async () => {
      const response = await fetchNewsPageAction(page);
      setCollisions(response.news);
    });
  }, [page]);

  return (
    <>
      {/* News list */}
      <div
        className={`flex flex-col w-full max-w-[1024px] select-none ${
          isPending ? "invisible" : ""
        }`}
      >
        {collisions.map((collision: NewsRecord) => (
          
        <Link
          key={collision.id}
          href={collision.url}
          target="_blank"
          draggable={false}
          className="group grid grid-cols-[96px_minmax(0,1fr)] min-[440px]:flex min-[440px]:flex-row min-[440px]:items-center gap-x-3 min-[440px]:gap-5 gap-y-2 w-full py-4 px-2"
        >
          {/* Thumbnail */}
          <div className="relative shrink-0 w-24 h-20 sm:w-32 sm:h-24 overflow-hidden rounded-md">
            <Image
              src={collision.image_url || "/placeholder-news.png"}
              alt={"Image for " + collision.title}
              fill
              sizes="(max-width: 640px) 96px, 128px"
              className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-110"
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAAD/2wCEAAoHCBYWFRgWFhYZGRgZGBoYGBgYGBgYGBgYGBgZGRgYGBgcIS4lHB4rIRgYJjgmKy8xNTU1GiQ7QDs0Py40NTEBDAwMEA8QHhISHzQkISQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NP/AABEIAOEA4QMBIgACEQEDEQH/xAAWAAEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEAEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEQEBAQAAAAAAAAAAAAAAAAAAAQL/w2BDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAAEAAQBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAH/2gAMAwEAAhEDEQA/AKgA/9k="
            />
          </div>

          {/* News text */}
          <div className="col-span-2 min-[440px]:col-span-1 flex flex-col justify-center flex-1 min-w-0 py-1">
            <h2 className="font-heading text-lg sm:text-xl font-semibold text-pretty leading-snug text-sky-700 group-hover:underline line-clamp-3">
              {collision.title}
            </h2>

            <div className="mt-2 text-md sm:text-lg text-gray-700">
              Posted{" "}
              {format(
                toZonedTime(collision.collision_date, timeZone),
                "MMM d"
              )}{" "}
              by {getDomainFromUrl(collision.url, sources)}
            </div>
          </div>
        </Link>

        ))}
      </div>

      {/* Pagination */}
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
