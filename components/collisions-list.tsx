"use client";

import { useState, useEffect } from "react";
import { LocationRow } from "@/lib/locations-type";
import { format, formatDistanceToNow } from 'date-fns';

type Props = {
  rows: LocationRow[];
  onSelectMarker: Function;
};

export default function CollisionsList({
  rows,
  onSelectMarker
}: Props) {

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
        <div className="w-full bg-orange-100 border border-orange-200 font-heading rounded-lg p-5 mt-5">
              <h2 className="heading-text">
                {!!totalFatal && <span>{totalFatal} pedestrian{totalFatal>1 && <span>s</span>} killed </span>}
                {(!!totalFatal && !!totalInjured) && <span>and </span>}
                {!!totalInjured && <span>{totalInjured} pedestrian{totalInjured>1 && <span>s</span>} injured </span>}
                {!!rows.length && <span>in {rows.length} collision{rows.length>1 && <span>s</span>}.</span>}
              </h2>
        </div>
        <div className="w-full bg-gray-100 border border-gray-300 rounded-lg mt-5">
          {rows.slice(0, visibleCount).map((row) => (
            <div
              key={row.id}
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });
                onSelectMarker(row.id);
              }}
              className={`
                w-full 
                cursor-pointer
                py-3
                px-5
                bg-transparent
                border-b
                last:border-none
                border-gray-300
                flex
                flex-row
                gap-5
                md:gap-3
                ${
                  selectedId === row.id
                    ? "bg-blue-100"
                    : "hover:bg-blue-200"
                }
              `}
            >
              <h2 className="basis-[11%] font-heading text-md m-0 font-normal">{format(row.collision_date, 'MMM d, yyyy')}</h2>
              <h2 className="basis-[80%] font-heading text-md m-0 font-bold">{row.title}</h2>
              <p className="basis-[9%] m-0 mt-2">
                {row.pedestrians_injured>0 && <span className="uppercase float-right m-0 p-0 mr-4 inline-flex items-middle gap-1 font-heading text-sm">{Array.from({ length: row.pedestrians_injured }).map((_, index) => (<img key={index} src="/walk-orange.svg" alt="Pedestrianjured" className="h-4 w-auto mx-0 px-0" />))}</span> }
                {row.pedestrians_fatal>0 && <span className="uppercase float-right m-0 p-0 mr-4 inline-flex items-middle gap-1 font-heading text-sm">{Array.from({ length: row.pedestrians_fatal }).map((_, index) => (<img key={index} src="/walk-red.svg" alt="Pedestrian" className="h-4 w-auto mx-0 px-0" />))}</span> }
              </p>
            </div>
          ))}

          {visibleCount < rows.length && (
            <div className="flex justify-center items-center w-full h-auto my-12">
              <button 
                onClick={() => setVisibleCount((count) => count + ITEMS_PER_PAGE)}
                className="text-white px-5 py-1 rounded-md bg-blue-400 hover:bg-blue-500 cursor-pointer"
              >
                MORE ▼
              </button>
            </div>
          )}
        </div>
      </>
    );

}