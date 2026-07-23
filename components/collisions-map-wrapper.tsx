"use client";

import dynamic from "next/dynamic";
import { LocationRow } from "@/lib/locations-type";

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
  rows: LocationRow[];
};

export default function CollisionsMapWrapper({
  rows,
}: Props) {
  return (
    <CollisionsMap rows={rows} />
  );
}