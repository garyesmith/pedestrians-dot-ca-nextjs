"use client";

import { useEffect, useRef, useState } from "react";
import { Map, NavigationControl, LngLatBounds, GeoJSONSource, Popup } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { CollisionRecord } from "@/lib/types/collisions";
import { SourceRecord } from "@/lib/types/sources";
import { getDomainFromUrl } from "@/lib/get-domain-from-url";
import convertCollisionsToGeoJSON from "@/lib/convert-collisions-to-geojson";
import { usePathname, useRouter } from "next/navigation";

type Props = {
  collisions: CollisionRecord[];
  selectedCollisionId?: string;
  sources: SourceRecord[];
};

// populate the JSX for a map popup (tooltips) for a collision
const getPopupContent = (record: CollisionRecord, sources: SourceRecord[]) => {
  const fatal = record.pedestrians_fatal;
  const injured = record.pedestrians_injured;
  
  return `
    <div class="bg-white p-4 font-sans leading-snug rounded-lg">
      <h3 class="m-0 mb-2 pr-8 text-lg font-semibold text-slate-900 leading-tight">
        ${record.title}
      </h3>
      <p class="text-base m-0 mb-3 text-slate-700 font-normal">
        ${new Date(record.collision_date.replace(/-/g, '/')).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' })} 
        at ${record.location.replace(", ON, Canada", "")}
      </p>
      <div class="flex flex-wrap gap-1.5 mb-4">
        ${fatal > 0 ? `<span class="bg-red-600 text-white px-2 py-1 rounded text-sm font-normal tracking-tight">${fatal} fatalit${fatal > 1 ? 'ies' : 'y'}</span>` : ''}
        ${injured > 0 ? `<span class="bg-orange-500 text-white px-2 py-1 rounded text-sm font-normal tracking-tight">${injured} injur${injured > 1 ? 'ies' : 'y'}</span>` : ''}
        ${record.hit_and_run_reported ? `<span class="bg-yellow-300 text-black px-2 py-1 rounded text-sm font-normal tracking-tight">Hit & Run</span>` : ''}
      </div>
      <a href="${record.url}" target="_blank" class="whitespace-nowrap inline-flex items-center pt-2 text-base text-sky-700 outline-none focus-visible:outline-2 focus-visible:outline-offset-2">
        Read on ${getDomainFromUrl(record.url, sources)} 
        <img
            src="./icon-new-tab.png"
            alt="Opens in new tab"
            class="w-[15px] h-auto ml-1 shrink-0 outline-none"
        />
      </a>
    </div>
  `;
};

export default function CollisionsMap({ collisions, selectedCollisionId, sources }: Props) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const popupRef = useRef<Popup | null>(null);
  const [mapReady, setMapReady] = useState(false);
  
  const router = useRouter();
  const pathname = usePathname();

  // map initialization that runs only once when this component first mounts
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // create map with initial settings and controls
    const map = new Map({
      container: mapContainerRef.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [-84.5, 48.5], 
      zoom: 5,
      maxBounds: [[-100.0, 40.0], [-69.0, 58.0]],
      dragRotate: false,
    });
    map.addControl(new NavigationControl({ showCompass: false }));
    mapRef.current = map;

    map.on('load', () => {

      // set map source data to be the collisions data, converted to geojson
      map.addSource("collisions", {
        type: "geojson",
        data: convertCollisionsToGeoJSON(collisions),
        cluster: true,
        clusterMinPoints: 10,
        clusterRadius: 50
      });

      // add collision cluster circles to the map
      map.addLayer({
        id: "clusters", type: "circle", source: "collisions", filter: ["has", "point_count"],
        paint: { "circle-color": "#f97316", "circle-stroke-width": 1, "circle-stroke-color": "#9a3412", "circle-radius": ["step", ["get", "point_count"], 18, 50, 26, 200, 36] }
      });

      // add collision cluster numbers to the map
      map.addLayer({
        id: "cluster-count", type: "symbol", source: "collisions", filter: ["has", "point_count"],
        layout: { "text-field": "{point_count_abbreviated}", "text-font": ["Noto Sans Regular"], "text-size": 12 }
      });

      // add unclustered (individual) collision points to the map
      // red if fatalities, orange if no fatalities
      map.addLayer({
        id: "unclustered-point", type: "circle", source: "collisions", filter: ["!", ["has", "point_count"]],
        paint: { "circle-color": ["case", [">", ["get", "pedestrians_fatal"], 0], "#ef4444", "#f97316"], "circle-radius": 10, "circle-stroke-width": 1, "circle-stroke-color": "#9a3412" }
      });

      // when cluster is clicked, zoom in on it and expand into sub-points
      map.on("click", "clusters", async (e) => {
        const feature = e.features?.[0];
        const source = map.getSource("collisions") as GeoJSONSource;
        const zoom = await source.getClusterExpansionZoom(feature?.properties?.cluster_id);
        map.easeTo({ center: (feature?.geometry as any).coordinates, zoom: zoom + 1 });
      });

      // when individual collision point clicked, add its collision ID to the URL
      // this will automatically be detected in the useEffect below, triggering a popup to open
      // note: scroll false prevents page from jumping up to top on URL param change
      map.on("click", "unclustered-point", (e) => {
        const id = e.features?.[0]?.properties?.id;
        if (id) {
          const params = new URLSearchParams(window.location.search);
          params.set("selectedCollisionId", id);
          router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        }
      });

      // adjust mouse pointer style as it enters or leaves unclustered points
      map.on("mouseenter", "unclustered-point", () => map.getCanvas().style.cursor = "pointer");
      map.on("mouseleave", "unclustered-point", () => map.getCanvas().style.cursor = "");

      setMapReady(true);
    });

    return () => map.remove();
  }, []);

  // handle changes to curent map collisions array, or to collision ID in URL, ie. when filters change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    // update map source data when the collisions array changes
    const source = map.getSource("collisions") as GeoJSONSource;
    if (source) source.setData(convertCollisionsToGeoJSON(collisions));

    // open collision popup when collision ID in URL changes
    if (selectedCollisionId) {
      const record = collisions.find(r => r.id === selectedCollisionId);
      if (record) {
        if (popupRef.current) popupRef.current.remove();
        popupRef.current = new Popup({ offset: 15, maxWidth: '300px' })
          .setLngLat([record.longitude, record.latitude])
          .setHTML(getPopupContent(record, sources))
          .addTo(map);

        map.flyTo({ center: [record.longitude, record.latitude], zoom: 15, duration: 1000 });
      }
    } else if (collisions.length > 0) { // if no popup open, resize map zoom to fit current points
      const bounds = collisions.reduce((b, r) => b.extend([r.longitude, r.latitude]), 
        new LngLatBounds([collisions[0].longitude, collisions[0].latitude], [collisions[0].longitude, collisions[0].latitude]));
      map.fitBounds(bounds, { padding: 70, maxZoom: 12 });
    }
  }, [collisions, selectedCollisionId, mapReady]);

  return (
    <div className="w-full h-[400px] md:h-[600px] relative rounded-xl overflow-hidden border border-white">
      <div ref={mapContainerRef} className="w-full h-full rounded-xl" />
    </div>
  );
}