"use client";

import dynamic from "next/dynamic";
import { CollisionRecord } from "@/lib/types/collisions";
import CollisionsMapFilter from "@/components/collisions-map-filter";
import CollisionsList from "@/components/collisions-list";
import { useState } from "react";
import type { SourceRecord } from "@/lib/types/sources";

const CollisionsMap = dynamic(
  () => import("./collisions-map"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[500px] bg-gray-200 rounded-lg flex justify-center items-center">
        <img src="/loading.gif" alt="Loading..." className="w-[32px] h-auto center" />
      </div>
    ),
  }
);

type Props = {
  rows: CollisionRecord[];
  cities: any[];
  sources: SourceRecord[];
};

export default function CollisionsMapWrapper({
  rows,
  cities, 
  sources
}: Props) {

  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  
  return (
    <>
      <CollisionsMap rows={rows} selectedMarkerId={selectedMarkerId} sources={sources} />
      <CollisionsMapFilter cities={cities} />
      <CollisionsList rows={rows} onSelectMarker={setSelectedMarkerId} sources={sources} />
    </>
  );
}