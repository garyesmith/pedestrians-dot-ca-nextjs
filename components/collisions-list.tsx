"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CollisionRecord } from "@/lib/types/collisions";
import { getDomainFromUrl } from "@/lib/get-domain-from-url";
import { FormattedDate } from "@/components/formatted-date";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getPageNumbers } from "@/lib/get-page-numbers";
import type { SourceRecord } from "@/lib/types/sources";

type CollisionListProps = {
  rows: CollisionRecord[];
  selectedCollisionId: string | undefined;
  sources: SourceRecord[];
};

export default function CollisionsList({
  rows,
  sources
}: CollisionListProps) {

  const ITEMS_PER_PAGE = 12;

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const listRef = useRef<HTMLDivElement>(null);

  const selectedCollisionId =
    searchParams.get("selectedCollisionId") ?? undefined;

  const pageParam = searchParams.get("page");
  const currentPage = pageParam
    ? Math.max(1, parseInt(pageParam, 10) || 1)
    : 1;

  const totalPages = Math.ceil(rows.length / ITEMS_PER_PAGE);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const currentRows = rows.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );
 
  // update pagination settings when either the selected rows change or id param changes
  useEffect(() => {
    if (!selectedCollisionId) return;

    const selectedIndex = rows.findIndex(
      (row) => row.id === selectedCollisionId
    );

    if (selectedIndex === -1) return;

    const selectedPage =
      Math.floor(selectedIndex / ITEMS_PER_PAGE) + 1;

    // Only update the URL if we're not already on the correct page.
    if (currentPage !== selectedPage) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("page", selectedPage.toString());

      router.replace(`${pathname}?${params.toString()}`, {
        scroll: false,
      });
    }
  }, [
    rows,
    selectedCollisionId,
    currentPage,
    searchParams,
    pathname,
    router,
  ]);

  function selectCollision(id: string) {
    console.log("selecting collision ID " + id);
    const params = new URLSearchParams(searchParams.toString());
    params.set("selectedCollisionId", id);
    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // some simple calcs to determine the total pedestrians injured and killed
  let totalInjured = 0;
  let totalFatal = 0;
  rows.forEach((row) => {
    totalInjured += row.pedestrians_injured || 0;
    totalFatal += row.pedestrians_fatal || 0;
  });

  return (
    <>
      <div
        className={`w-full bg-white border-2 font-body rounded-lg p-5 mt-5 mb-1 ${
          rows.length > 0 ? "border-red-500" : "border-gray-500"
        }`}
      >
            <h2 className="heading-text text-base md:text-lg">
              {totalFatal==1 && <span className="text-red-600">{totalFatal} pedestrian fatality </span>}
              {totalFatal>1 && <span className="text-red-600">{totalFatal} pedestrian fatalities </span>}
              {(!!totalFatal && !!totalInjured) && <span>and </span>}
              {totalInjured==1 && <span className="text-orange-600">{totalInjured} pedestrian injury </span>}
              {totalInjured>1 && <span className="text-orange-600">{totalInjured} pedestrian injuries </span>}
              {(totalFatal==0 && totalInjured==0 && rows.length>0) && <span>No injuries or fatalities </span>}
              {!!rows.length && <span>in {rows.length} collision{rows.length>1 && <span>s</span>}.</span>}
              {rows.length<1 && <span>No pedestrian collisions reported.</span>}
            </h2>
      </div>
      <div 
        ref={listRef}
        className="w-full mt-0"
      >
        {currentRows.map((row) => (
        <div
          key={row.id}
          className={`
            w-full 
            h-auto
            px-0
            py-2
            mt-5
            -mb-1
            flex
            flex-row
            gap-5
            md:gap-3
            rounded-lg
             ${
              row.id === selectedCollisionId
                ? "bg-[#fefcd5] pl-2 -ml-2 mt-2 pt-2"
                : ""
            }
          `}
        >           
          <div className="w-full">
            <h2 className="font-heading text-xl sm:text-2xl m-0 font-semibold text-pretty">
              {row.title}
            </h2>
            <p className="font-body text-lg flex flex-col md:flex-row md:items-center mt-1 text-pretty">
              <span className="inline-flex items-center md:mr-2">
                <FormattedDate collisionDate={row.collision_date} collisionTime={row.collision_timeofday} />&nbsp;at {row.location.replace(', ON, Canada','')}.</span>
            </p>
            <p className="text-base mt-2">
              {!!row.pedestrians_fatal &&
                  <span className="text-sm whitespace-nowrap inline-flex items-baseline mr-3 -ml-1 mb-3">
                      {row.pedestrians_fatal==1 && <span className="ml-1 mr-2 text-white bg-red-500 py-1 px-2 rounded">1 Fatality</span>}
                      {row.pedestrians_fatal>1 && <span className="ml-1 mr-2 text-white bg-red-500 py-1 px-2 rounded">{row.pedestrians_fatal} Fatalities</span>}
                  </span>
              }
              {!!row.pedestrians_fatal && !!row.pedestrians_injured && <span> and </span>}
              {!!row.pedestrians_injured && 
                  <span className="text-sm whitespace-nowrap inline-flex items-baseline mr-3 -ml-1 mb-3">
                      {row.pedestrians_injured==1 && <span className="ml-1 mr-2 text-white bg-orange-500 py-1 px-2 rounded">1 Injury</span>}
                      {row.pedestrians_injured>1 && <span className="ml-1 mr-2 text-white bg-orange-500 py-1 px-2 rounded">{row.pedestrians_injured} Injuries</span>}
                  </span>
              }
              {row.hit_and_run_reported && <span className="whitespace-nowrap inline-flex items-baseline bg-yellow-300 text-sm text-black mr-4 py-1 px-2 rounded">Hit &amp; Run</span>}
              <br className="block sm:hidden" />
              <span className="whitespace-nowrap inline-flex items-center mr-5 mb-3">
                <Link
                  href={row.url}
                  target="_blank"
                  className="hover:!underline text-sky-700"
                >
                  Read on {getDomainFromUrl(row.url, sources)}
                </Link>
                <img
                  src="./icon-new-tab.png"
                  alt="Opens in new tab"
                  className="w-[14px] h-auto ml-1 shrink-0"
                />
              </span>
              <br className="block sm:hidden" />
              <span className="whitespace-nowrap inline-flex items-center mb-3">
                <button
                  type="button"
                  className="hover:!underline text-sky-700"
                  onClick={() => selectCollision(row.id)}
                >
                  Find on Map
                </button>
                <img
                  src="./icon-geolocate.png"
                  alt="View on map"
                  className="w-[14px] h-auto ml-1 shrink-0"
                />
              </span>
            </p>
          </div>
        </div>
        ))}

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-1 sm:gap-2 my-12 flex-wrap">
            {getPageNumbers(currentPage, totalPages).map((page, index) => {
              if (page === "ellipsis") {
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

              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => {
                    const params = new URLSearchParams(
                      searchParams.toString()
                    );

                    params.set("page", page.toString());
                    params.delete("selectedCollisionId");

                    router.replace(
                      `${pathname}?${params.toString()}`,
                      { scroll: false }
                    );

                    listRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                    
                  }}
                  aria-current={currentPage === page ? "page" : undefined}
                  className={`px-2.5 py-1.5 sm:px-3 sm:py-2 rounded text-sm sm:text-base ${
                    currentPage === page
                      ? "bg-sky-700 text-white"
                      : "text-sky-700 hover:bg-gray-100"
                  }`}
                >
                  {page}
                </button>
              );
            })}
          </div>
        )}

      </div>
    </>
  );

}