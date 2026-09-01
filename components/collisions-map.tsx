"use client";

import { useEffect, useRef, useState } from "react";
import {
  Map,
  NavigationControl,
  LngLatBounds,
  GeoJSONSource,
  Popup,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { CollisionRecord } from "@/lib/types/collisions";
import type {
  Feature,
  FeatureCollection,
  Point,
} from "geojson";
import convertCollisionsToGeoJSON from "@/lib/convert-collisions-to-geojson"
import { getDomainFromUrl } from "@/lib/get-domain-from-url";
import type { SourceRecord } from "@/lib/types/sources";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Props = {
  rows: CollisionRecord[];
  selectedCollisionId: string | undefined;
  sources: SourceRecord[]
};

export default function CollisionsMap({ rows, selectedCollisionId, sources }: Props) {

  const initialCenter: [number, number] = [-79.347, 43.651];
  const initialZoom = 12;

  // Holds the DOM element where MapLibre will render the map.
  const mapContainer = useRef<HTMLDivElement>(null);

  // Keeps the MapLibre instance alive across React renders.
  const mapRef = useRef<Map | null>(null);

  // Track open popups
  const popupRef = useRef<Popup | null>(null);

  // Track feature (row value) used for current popup
  const selectedFeatureRef = useRef<Feature<Point> | null>(null);

  // Tracks whether the map style, source, and layers have finished initializing.
  // This prevents React effects from trying to update MapLibre before it is ready.
  const [mapReady, setMapReady] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pageParam = searchParams.get("page");

  // Create the MapLibre map instance.
  // This only runs once because the map should be a long-lived object,
  // not something recreated whenever React state changes.
  useEffect(() => {

    // Prevent creating a second map instance.
    if (!mapContainer.current || mapRef.current) return;

    const map = new Map({
      container: mapContainer.current,

      // Set basemap style (original source: https://tiles.openfreemap.org/styles/liberty)
      style: "https://tiles.openfreemap.org/styles/liberty",

      // Initial camera position and zoom before bounding to data points later
      center: initialCenter,
      zoom: initialZoom,

      // Disable default tile fading animation
      fadeDuration: 0,

      // Prevent validation of JSON every time
      validateStyle: false,

      // Prevent mobile users from rotating the map
      dragRotate: false,
      touchPitch: false,

    });

    // Set maximum area of the world visible on zoom out
    // This app focuses on Ontario, so northeast NA is sufficient
    map.once("load", () => {
      map.setMaxBounds([
        [-100.0, 40.0],
        [-69.0, 58.0],
      ]);
    });

    // Add zoom control, hide compass control
    map.addControl(
      new NavigationControl({
        showCompass: false,
      })
    );

    // Store the map instance so other effects below can access it.
    mapRef.current = map;

    fitMapToCurrentPoints(rows, map);

    // Cleans up the MapLibre instance when React removes the component.
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Create the GeoJSON source, layers, and map interactions.
  // This is intentionally separate from the rows update effect below.
  // Sources and layers should only be created once.
  useEffect(() => {

    const map = mapRef.current;

    if (!map) return;

    const onLoad = () => {

      // Add the data source for the map point markers
      // The initial rows are included here so the first page load has data
      // immediately instead of waiting for a later React update.
      map.addSource("collisions", {
        type: "geojson",
        data: convertCollisionsToGeoJSON(rows),
        cluster: true,
        clusterMinPoints: 10,
      });


      // Configure and style clusters as circles with counts inside them
      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "collisions",

        // Only show this layer for clustered features.
        filter: ["has", "point_count"],

        paint: {
          // Set cluster circle colours and style
          "circle-color": "orange",
          "circle-stroke-width": 1,
          "circle-stroke-color": "brown",

          // Increase cluster size for larger groups.
          "circle-radius": [
            "step",
            ["get", "point_count"],
            18,
            50,
            26,
            200,
            36,
          ],
        },
      });

      // Display cluster count labels on top of cluster circles.
      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "collisions",
        filter: ["has", "point_count"],

        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-font": ["Noto Sans Regular"],
          "text-size": 12,
        },
      });

      // Add individual points that are not clustered
      map.addLayer({
        id: "unclustered-point",
        type: "circle",
        source: "collisions",

        // Only display features that are not clusters.
        filter: ["!", ["has", "point_count"]],

        paint: {
          "circle-color": [
            "case",
            [">", ["get", "pedestrians_fatal"], 0],
            "#ef1414", // darkish red
            "orange"
          ],
          "circle-radius": 10,
          "circle-stroke-width": 1,
          "circle-stroke-color": "brown",
        },
      });

      // Tweak the pointer when mouse is over clickable clusters and points
      map.on("mouseenter", "clusters", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "clusters", () => {
        map.getCanvas().style.cursor = "";
      });
      map.on("mouseenter", "unclustered-point", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "unclustered-point", () => {
        map.getCanvas().style.cursor = "";
      });

      // When a cluster is clicked, zoom into it
      map.on("click", "clusters", async (e) => {

        // Get the clicked cluster feature.
        const feature = e.features?.[0];

        if (!feature) return;

        // MapLibre stores this internally for clustered GeoJSON points.
        const clusterId = feature.properties!.cluster_id as number;

        // Access the GeoJSON source so we can ask MapLibre
        // what zoom level is needed to expand this cluster.
        const source = map.getSource("collisions") as GeoJSONSource;

        // Determine amount of zoom required to reveal contents of the cluster
        const expansionZoom =
          await source.getClusterExpansionZoom(clusterId);

        // Cluster features are always points, this this helps avoid TypeScript warnings
        const point = feature.geometry as Point;

        // Smoothly move the camera toward the cluster
        zoomToMapPoint(map, point, expansionZoom);

      });

      // clicking an individual collision point shows details.
      map.on("click", "unclustered-point", (e) => {
        const feature = e.features?.[0];

        if (!feature) return;

        const collisionFeature = feature as Feature<Point>;
        const collisionId = collisionFeature.properties?.id;

        if (collisionId) {
          selectCollision(collisionId);
        }
      });

      // signals MapLibre is fully renders, triggers useEffects below watching mapReady
      setMapReady(true);
    };


    // If the map already loaded, initialize immediately.
    // Otherwise wait for MapLibre's load event.
    if (map.loaded()) {
      onLoad();
    } else {
      map.once("load", onLoad);
    }

  }, []);

  // close any open collision popup when the page url param changes
  useEffect(() => {
    popupRef.current?.remove();
    popupRef.current = null;
    selectedFeatureRef.current = null;
  }, [pageParam]);

  // change URL collision ID when collision popup is opened
  function selectCollision(id: string) {
    const params = new URLSearchParams(window.location.search);

    params.set("selectedCollisionId", id);

    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  }

  // watch for selectedCollisionId changing from parent (initiated by CollisionsList component)
  useEffect(() => {
    if (!selectedCollisionId || !mapReady) return;

    const map = mapRef.current;

    const row = rows.find(
      (r) => r.id === selectedCollisionId
    );

    if (!row) {
      console.log("Could not find row for id", selectedCollisionId);
      return;
    }

    const feature: Feature<Point> = {
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [
          row.longitude,
          row.latitude,
        ],
      },
      properties: {
        id: row.id,
        title: row.title,
        url: row.url,
        location: row.location,
        collision_date: row.collision_date,
        collision_timeofday: row.collision_timeofday,
        pedestrians_injured: row.pedestrians_injured,
        pedestrians_fatal: row.pedestrians_fatal,
        hit_and_run_reported: row.hit_and_run_reported,
      },
    };

    const point = feature.geometry as Point;
    
    openCollisionPopup(feature);
    //zoomToMapPoint(map, point, 8);
    if (map !== null) {
      map.flyTo({
        center: point.coordinates as [number, number],
        zoom: 15,
        duration: 1500,
        essential: true,
      });
    }

  }, [selectedCollisionId, mapReady, rows]);

  // Update GeoJSON whenever the parent changes rows.
  // This does NOT recreate the source or layers.
  // It simply replaces the data inside the existing source.
  useEffect(() => {
    const map = mapRef.current;

    // Wait until MapLibre has finished creating the source.
    if (!map || !mapReady) return;


    const source = map.getSource("collisions") as
      | GeoJSONSource
      | undefined;

    if (!source) return;

    // Convert the incoming rows into GeoJSON.
    const data = convertCollisionsToGeoJSON(rows);

    // Updating the source automatically recalculates clustering.
    source.setData(data);

    if (!selectedCollisionId) {
      fitMapToCurrentPoints(rows, map);
    }

  }, [rows, mapReady, selectedCollisionId]);

  function fitMapToCurrentPoints(rows:CollisionRecord[], map: Map | null) {

    if (rows.length === 0 || map === null) return;

    //closeCollisionPopup();

    // Recalculate the visible map area so all current rows are visible.
    const bounds = rows.reduce(
      (bounds, row) =>
        bounds.extend([
          row.longitude,
          row.latitude,
        ]),

      // Start the bounds with the first point.
      new LngLatBounds(
        [rows[0].longitude, rows[0].latitude],
        [rows[0].longitude, rows[0].latitude]
      )
    );

    // Wait one browser frame before moving the camera.
    // This gives MapLibre time to process the updated GeoJSON.
    requestAnimationFrame(() => {
      map.fitBounds(bounds, {
        padding: 75,
        maxZoom: 14,
        duration: 1500,
        essential: true,
      });
    });
  }

  function closeCollisionPopup() {
    popupRef.current?.remove();
    popupRef.current = null;
  }
  
  function openCollisionPopup(feature: Feature<Point>) {

    const map = mapRef.current;
    selectedFeatureRef.current = feature;

    if (!map) return;

    // close any existing popup
    if (popupRef.current) {
      closeCollisionPopup()
    }

    const properties = feature.properties;

    if (!properties) return;

    const coordinates = (
      feature.geometry as Point
    ).coordinates.slice() as [number, number];

    const popup = document.createElement("div");

    let  fatal_text='';
    let fatal_hide='';
    if (properties.pedestrians_fatal==1) {
       fatal_text='1 fatality';
    } else if (properties.pedestrians_fatal>1) {
       fatal_text=properties.pedestrians_fatal + " fatalities";
    }
    if (properties.pedestrians_fatal==0) {
      fatal_hide='hidden';
    }
    let injured_text='';
    let injured_hide='';
    if (properties.pedestrians_injured==1) {
      injured_text='1 injury';
    } else if (properties.pedestrians_injured>1) {
      injured_text=properties.pedestrians_injured + " injuries";
    }
    if (properties.pedestrians_injured==0) {
      injured_hide='hidden';
    }

    let hitrun_hide='hidden';
    if (properties.hit_and_run_reported) {
      hitrun_hide='';
    }   

    popup.innerHTML = `
      <div class="h-auto p-4 m-0 bg-white relative shadow-lg shadow-gray-500/50">
        <h3 class="font-semibold text-sm md:text-base mt-1 mb-2 md:mb-1 w-[90%] text-pretty">
          ${properties.title}
        </h3>
        <p class="text-xs md:text-sm mt-0 mb-2 text-pretty">
          ${new Date(properties.collision_date.replace(/-/g, '\/')).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })} at ${properties.location.replace(", ON, Canada", "")}.
        </p>
        <p class="text-sm md:text-base my-4">
          <span class="font-body inline-block text-sm ml-1 mr-2 mb-2 text-white bg-red-500 py-1 px-2 rounded ${fatal_hide}">${fatal_text}</span>
          <span class="font-body inline-block text-sm ml-1 mr-2 mb-2 text-white bg-orange-500 py-1 px-2 rounded ${injured_hide}">${injured_text}</span>
          <span class="font-body inline-block text-sm ml-1 mr-2 mb-2 text-black bg-yellow-300 py-1 px-2 rounded ${hitrun_hide}">Hit &amp; Run</span>
          <span class="whitespace-nowrap inline-block mr-5 font-body">
            <a href=${properties.url} 
              target="_blank" 
              class="hover:!underline text-sky-700">
                Read on ${getDomainFromUrl(properties.url, sources)}
            </a><img src="./icon-new-tab.png" alt="Opens in new tab" class="w-[14px] h-auto inline hover:!underline ml-1 pl-0" />
          </span>
        </p>
      </div>
    `;

    popupRef.current = new Popup({
      focusAfterOpen: false,
      maxWidth: '70vw' 
    })
      .setLngLat(coordinates)
      .setDOMContent(popup)
      .addTo(map);
    
    /* map.easeTo({
      center: coordinates,
      offset: [0, -120],
      duration: 1000,
      essential: true,
    });*/

  }

  // when the window/browser is resized, recreate any open popup so it can be
  // be repositioned and have the correct marker tip added to it
  useEffect(() => {
    const handleResize = () => {
      const feature = selectedFeatureRef.current;
      if (feature) {
        openCollisionPopup(feature);
      }
    };
    const debounced = debounce(handleResize, 150); // debounce handleResize to prevent repeated firings
    window.addEventListener("resize", debounced);
    return () => {
      window.removeEventListener("resize", debounced);
    };
  }, []);

  return (
    <div className="w-full h-[340px] md:h-[500px] relative rounded-lg overflow-hidden border border-gray-400">
      <div
        ref={mapContainer}
        className="w-full h-[340px] md:h-[500px] rounded-lg"
      />
    </div>
  );
}

// helper function to zoom to a point on map
function zoomToMapPoint(map:Map | null, point:Point, expansionZoom:number) {
    if (map === null) return;
    map.flyTo({
      center: point.coordinates as [number, number],

      // Add extra zoom beyond the minimum expansion zoom
      // so users clearly see the points separate.
      zoom: Math.min(expansionZoom + 2, 18),

      speed: 0.8,
      curve: 1.4,

      // Longer animation feels better for map navigation.
      duration: 1500,

      // Allows animation even when browser prefers reduced motion.
      essential: true,

      // Keeps the target away from map edges.
      padding: 80,
    });
}

// helper function to prevent a function from running repeatedly during rapid events 
// (ex. window resize handler)
function debounce<T extends (...args: any[]) => void>(fn: T, delay: number) {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
}