"use client";

import { useState, useEffect } from "react";
import { CollisionRecord } from "@/lib/types/collisions";
import { getDomainFromUrl } from "@/lib/get-domain-from-url";
import { FormattedDate } from "@/components/formatted-date";
import FatalityInjuryCounts from "@/components/fatality-injury-counts";
import Link from "next/link";
import type { SourceRecord } from "@/lib/types/sources";

type CollisionListProps = {
  rows: CollisionRecord[];
  onSelectMarker: Function;
  sources: SourceRecord[];
};

export default function CollisionsList({
  rows,
  onSelectMarker,
  sources
}: CollisionListProps) {

    const [selectedId, setSelectedId] =
        useState<string | null>(null);

    // track a visible count to show only some elements in the list at a time
    // (this value increments when the 'more' button below is clicked.)
    const ITEMS_PER_PAGE:number=10;
    const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

    // whenever the rows data changes, reset the visible count
    useEffect(() => {
      setVisibleCount(ITEMS_PER_PAGE);
    }, [rows]);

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
        <div className="w-full mt-0 overflow-hidden">
          {rows.slice(0, visibleCount).map((row, index) => (
            <div
              key={row.id}
              className={`
                w-full 
                h-auto
                px-0
                py-5
                flex
                flex-row
                gap-5
                md:gap-3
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
                <div className="flex items-baseline">
                  <p className="font-body flex-row md:flex-col text-base items-center mt-2">
                    <span className="mr-4 font-body font-light">Reported by {getDomainFromUrl(row.url, sources)}.</span>
                    <span className="block sm:hidden clear-both sm:clear-none h-3 sm:h-0 pl-0 ml-0">&nbsp;</span>
                    <FatalityInjuryCounts row={row} />
                    <span className="whitespace-nowrap flex-row md:flex-col mr-5">
                      <Link href={row.url} 
                        target="_blank" 
                        className="hover:!underline text-sky-700 items-center">
                          Read
                      </Link>&nbsp;<img src="./icon-new-tab.png" alt="Opens in new tab" className="w-[14px] h-auto inline" />
                    </span>
                    <span className="whitespace-nowrap">
                      <Link href="#" 
                        className="hover:!underline text-sky-700"
                        onClick={() => {
                          window.scrollTo({
                            top: 0,
                            behavior: "smooth",
                          });
                          onSelectMarker(row.id);
                        }}
                      >Map</Link>&nbsp;<img src="./icon-geolocate.png" alt="View on map" className="w-[14px] h-auto inline" />
                    </span>
                  </p>
                </div>
              </div>
            </div>
          ))}

          {visibleCount < rows.length && (
            <div className="flex justify-center items-center w-full h-auto my-12">
              <button 
                onClick={() => setVisibleCount((count) => count + ITEMS_PER_PAGE)}
                className="text-sky-700 hover:!underline text-lg md:text-xl px-6 py-2 rounded-md cursor-pointer"
              >
                Read More &nbsp;<span className="text-xs md:text-sm">▼</span>
              </button>
            </div>
          )}
        </div>
      </>
    );

}