"use client";

import { useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";

type MarkerData = {
  id: string;
  lat: number;
  lng: number;
};

export default function FitBounds({ markers }: { markers: MarkerData[] }) {
  const map = useMap();

  useEffect(() => {
    if (!markers.length) return;

    const bounds = L.latLngBounds(
      markers.map((m) => [m.lat, m.lng] as [number, number])
    );

    map.fitBounds(bounds, {
      padding: [40, 40], // optional margin in pixels
      maxZoom: 15,       // optional cap so it doesn't zoom too far in
    });
  }, [markers, map]);

  return null;
}
