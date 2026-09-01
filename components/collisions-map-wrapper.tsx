"use client";

import dynamic from "next/dynamic";
import { CollisionRecord } from "@/lib/types/collisions";
import CollisionsMapFilter from "@/components/collisions-map-filter";
import CollisionsList from "@/components/collisions-list";
import CollisionsMap from "@/components/collisions-map";
import { useState } from "react";
import type { SourceRecord } from "@/lib/types/sources";

type Props = {
  rows: CollisionRecord[];
  cities: any[];
  sources: SourceRecord[];
  selectedCollisionId: string | undefined;
};

export default function CollisionsMapWrapper({
  rows,
  cities, 
  sources,
  selectedCollisionId
}: Props) {

  return (
    <>
      <CollisionsMap rows={rows} selectedCollisionId={selectedCollisionId} sources={sources} />
      <CollisionsMapFilter cities={cities} />
      <CollisionsList rows={rows} selectedCollisionId={selectedCollisionId} sources={sources} />
    </>
  );
}