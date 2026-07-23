"use client";

import dynamic from "next/dynamic";
import { LocationRow } from "@/lib/locations-type";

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
};

export default function CollisionsMapWrapper({
  rows,
}: Props) {
  return (
    <CollisionsMap rows={rows} />
  );
}