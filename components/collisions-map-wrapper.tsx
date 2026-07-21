"use client";

import dynamic from "next/dynamic";
import { LocationRow } from "@/lib/locations-type";
import { Suspense } from "react";

const CollisionsMap = dynamic(
  () => import("./collisions-map"),
  {
    ssr: false,
    loading: () => (
      <div>
        Loading map...
      </div>
    ),
  }
);

type Props = {
  rows: LocationRow[];
  cityFilter: React.ReactNode;
};

export default function CollisionsMapWrapper({
  rows,
  cityFilter,
}: Props) {
  return (
    <CollisionsMap rows={rows} cityFilter={cityFilter} />
  );
}