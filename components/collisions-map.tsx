"use client";

import { useEffect, useRef } from "react";
import { Map, Marker, NavigationControl, LngLatBounds } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { LocationRow } from "@/lib/locations-type";

type Props = {
  rows: LocationRow[];
};

export default function CollisionsMap({ rows }: Props) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const markersRef = useRef<Marker[]>([]);

  // Initialize map once
  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new Map({
      container: mapContainer.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [-79.347, 43.651],
      zoom: 12,
    });

    map.addControl(new NavigationControl());
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update markers when rows change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // remove old markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // add new markers
    rows.forEach((row) => {
      const el = document.createElement("div");
      el.className = "marker";
      el.style.backgroundColor = "orange";
      el.style.width = "16px";
      el.style.height = "16px";
      el.style.borderRadius = "50%";

      const marker = new Marker({ element: el })
        .setLngLat([row.longitude, row.latitude])
        .addTo(map);

      markersRef.current.push(marker);
    });

    // Initialize the bounds are using the first marker
    const bounds = new LngLatBounds(
        markersRef.current[0].getLngLat(),
        markersRef.current[0].getLngLat()
    );

    // Extend the bounds to include all other points
    for (const marker of markersRef.current) {
        bounds.extend(marker.getLngLat());
    }

    // Fit the map to the bounds
    map.fitBounds(bounds, {
        padding: 50, // Optional: padding in pixels around the edges
        maxZoom: 15  // Optional: prevents zooming in too close if points are too tight
    });

  }, [rows]);

  return (
    <div className="w-full h-[500px] relative rounded-lg overflow-hidden border border-gray-400 overflow-hidden">
      <div
        ref={mapContainer}
        className="w-full h-full rounded-lg border-0"
      />
    </div>
  );
}