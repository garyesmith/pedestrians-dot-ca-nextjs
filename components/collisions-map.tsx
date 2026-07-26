"use client";

import { useEffect, useRef, useState } from "react";
import {
  Map,
  NavigationControl,
  LngLatBounds,
  GeoJSONSource,
  Popup,
  prewarm,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { LocationRow } from "@/lib/locations-type";
import type {
  Feature,
  FeatureCollection,
  Point,
} from "geojson";

prewarm();

type Props = {
  rows: LocationRow[];
  selectedMarkerId: string | null;
};

export default function CollisionsMap({ rows, selectedMarkerId }: Props) {

  // Holds the DOM element where MapLibre will render the map.
  const mapContainer = useRef<HTMLDivElement>(null);

  // Keeps the MapLibre instance alive across React renders.
  const mapRef = useRef<Map | null>(null);

  // Track open popups
  const popupRef = useRef<Popup | null>(null);

  // Tracks whether the map style, source, and layers have finished initializing.
  // This prevents React effects from trying to update MapLibre before it is ready.
  const [mapReady, setMapReady] = useState(false);


  // Create the MapLibre map instance.
  // This only runs once because the map should be a long-lived object,
  // not something recreated whenever React state changes.
  useEffect(() => {

    // Prevent creating a second map instance.
    if (!mapContainer.current || mapRef.current) return;

    const map = new Map({
      container: mapContainer.current,

      // Base map style (original source: https://tiles.openfreemap.org/styles/liberty)
      style: "https://tiles.openfreemap.org/styles/liberty", ///maps/liberty.json", 

      // Initial camera position before fitting to data.
      center: [-79.347, 43.651],
      zoom: 12,

      // Disable default tile fading animation.
      fadeDuration: 0,

      // Prevent validation of JSON every time
      validateStyle: false,

      // Prevent mobile users from rotating the map
      dragRotate: false,
      touchPitch: false,

    });

    map.once("load", () => {
      map.setMaxBounds([
        [-100.0, 40.0],
        [-69.0, 58.0],
      ]);
    });

    // Adds zoom controls and compass controls.
    map.addControl(
      new NavigationControl({
        showCompass: false,
      })
    );

    // Store the map instance so other effects can access it.
    mapRef.current = map;


    // Clean up the MapLibre instance when React removes the component.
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

      //
      // Add the data source.
      //
      // The initial rows are included here so the first page load has data
      // immediately instead of waiting for a later React update.
      //
      map.addSource("collisions", {
        type: "geojson",
        data: buildData(rows),

        // Enable built-in MapLibre clustering.
        cluster: true,

        // Only create clusters when there are at least 10 points.
        clusterMinPoints: 10,
      });


      //
      // Cluster circles.
      //
      // These represent groups of nearby points.
      //
      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "collisions",

        // Only show this layer for clustered features.
        filter: ["has", "point_count"],

        paint: {
          // Change cluster colour based on number of points.
          "circle-color": [
            "step",
            ["get", "point_count"],
            "orange",
            50,
            "orange",
            200,
            "orange",
          ],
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


      //
      // Cluster count labels.
      //
      // Displays "25", "100", etc. on top of cluster circles.
      //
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


      //
      // Individual points that are not currently clustered.
      //
      map.addLayer({
        id: "unclustered-point",
        type: "circle",
        source: "collisions",

        // Only display features that are not clusters.
        filter: ["!", ["has", "point_count"]],

        paint: {
          "circle-color": "orange",
          "circle-radius": 10,
          "circle-stroke-width": 1,
          "circle-stroke-color": "brown",
        },
      });



      //
      // Improve UX by showing a pointer cursor over clickable clusters and points
      //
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

      // Enable for debugging on dev, comment out for production
      //map.on("error", (e) => {
      //  console.error("MAP ERROR", e.error);
      //});

      //
      // Clicking a cluster zooms into that cluster.
      //
      map.on("click", "clusters", async (e) => {

        // Get the clicked cluster feature.
        const feature = e.features?.[0];

        if (!feature) return;


        // MapLibre stores this internally for clustered GeoJSON points.
        const clusterId = feature.properties!.cluster_id as number;


        // Access the GeoJSON source so we can ask MapLibre
        // what zoom level is needed to expand this cluster.
        const source = map.getSource("collisions") as GeoJSONSource;


        const expansionZoom =
          await source.getClusterExpansionZoom(clusterId);


        // Cluster features are always points, but TypeScript
        // needs help narrowing the geometry type.
        const point = feature.geometry as Point;

        // Smoothly move the camera toward the cluster
        zoomToMapPoint(map, point, expansionZoom);

      });

      //
      // Clicking an individual collision point shows details.
      //
      map.on("click", "unclustered-point", (e) => {

        const feature = e.features?.[0];

        if (!feature) return;

        openCollisionPopup(feature as Feature<Point>);

      });

      //
      // Signal that MapLibre is fully initialized.
      //
      // This triggers the rows update effect below.
      //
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

  // watch for rows prop changing (when filtering is applied) and when it does, close any open popups
  useEffect(() => {
    closeCollisionPopup();
  }, [rows]);

  // watch for selectedMarkerId changing from parent (initiated by CollisionsList component)
  useEffect(() => {
    if (!selectedMarkerId || !mapReady) return;

    const map = mapRef.current;

    const row = rows.find(
      (r) => r.id === selectedMarkerId
    );

    if (!row) {
      console.log("Could not find row for id", selectedMarkerId);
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
      },
    };

    const point = feature.geometry as Point;
    
    openCollisionPopup(feature);
    zoomToMapPoint(map, point, 8);
    

  }, [selectedMarkerId, mapReady, rows]);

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
    const data = buildData(rows);


    // Updating the source automatically recalculates clustering.
    source.setData(data);



    // Recalculate the visible map area so all current rows are visible.
    if (rows.length === 0) return;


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

  }, [rows, mapReady]);

  function closeCollisionPopup() {
    popupRef.current?.remove();
    popupRef.current = null;
  }
  
  function openCollisionPopup(feature: Feature<Point>) {

    const map = mapRef.current;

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

    let killed_text='';
    if (properties.pedestrians_fatal>0) {
      killed_text=properties.pedestrians_fatal + " killed";
    }
    let injured_text='';
    if (properties.pedestrians_injured>0) {
      injured_text=properties.pedestrians_injured + " injured";
    }
    if (killed_text.length && injured_text.length) {
      killed_text+=' and ';
    }

    popup.innerHTML = `
      <div class="p-4 bg-white relative rounded-lg shadow-lg shadow-gray-500/50">
        <h3 class="font-bold text-base mt-[24px]">
          ${properties.title}
        </h3>
        <p class="text-sm my-3">
          ${properties.location}<br />
          At ${properties.collision_date} ${properties.collision_timeofday}<br />
        </p>
        <p class="text-base my-4">
          <span class="text-red-600">${killed_text}</span><span class="text-orange-600">${injured_text}</span>
        </p>
        <p class="absolute right-[30px] bottom-[30px]">
          <a 
            href="${properties.url}" 
            target="_blank"
            rel="noopener noreferrer"
            class="px-4 py-2 my-4 rounded-sm bg-blue-400 text-white text-sm uppercase"
          >
            Source &raquo;
          </a>
        </p>
      </div>
    `;

    popupRef.current = new Popup({
      focusAfterOpen: false,
    })
      .setLngLat(coordinates)
      .setDOMContent(popup)
      .addTo(map);
    
    map.easeTo({
      center: coordinates,
      offset: [0, -120],
      duration: 1000,
      essential: true,
    });

  }

  return (
    <div className="w-full h-[340px] md:h-[500px] relative rounded-lg overflow-hidden border border-gray-400">
      <div
        ref={mapContainer}
        className="w-full h-[340px] md:h-[500px] rounded-lg"
      />
    </div>
  );
}



//
// Helper function to convert application data into GeoJSON.
//
// Keeping this separate makes it reusable for:
// - initial map creation
// - later updates via source.setData()
//
function buildData(rows: LocationRow[]): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",

    features: rows.map(
      (row): Feature<Point> => ({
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
        },
      })
    ),
  };
}

// zoom to point on map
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