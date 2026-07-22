"use client";

import { useState, useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import { LocationRow } from "@/lib/locations-type";
import { format, formatDistanceToNow } from 'date-fns';
import Form from 'next/form';
import DateRangePicker from "@/components/date-range-picker";
import FitBounds from "@/components/map-fit-bounds";
import { useRef } from "react";

type Props = {
  rows: LocationRow[];
  cities: any[];
};

type Cluster = {
    getChildCount: () => number;
};

type MarkerData = {
  id: string;
  lat: number;
  lng: number;
};

// Component that moves the map when a table row is clicked
function MapFocus({
  rows,
  selectedId,
}: {
  rows: LocationRow[];
  selectedId: string | null;
}) {
  const map = useMap();

  useEffect(() => {
    const selected = rows.find(
      (r) => r.id === selectedId
    );

    if (selected) {
      map.flyTo(
        [
          selected.latitude,
          selected.longitude,
        ],
        14,
        {
          duration: 0.8,
        }
      );
    }
  }, [selectedId, rows, map]);

  return null;
}

export default function CollisionsMap({
  rows,
  cities,
}: Props) {
  
  // workaround for a leaflet bundler issue where relative paths to icon images don't always load
  useEffect(() => {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
      iconUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
      shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
    });
  }, []);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  
  function handleCityChange() {
    formRef.current?.requestSubmit()
  }

  let totalInjured = 0;
  let totalFatal = 0;
  rows.forEach((row) => {
    totalInjured += row.pedestrians_injured || 0;
    totalFatal += row.pedestrians_fatal || 0;
  });

  const markers = useMemo(() => {
    console.log("new markers created");
    return rows.map(c => ({
      id: c.id,
      lat: c.latitude,
      lng: c.longitude,
    }));
  }, [rows]);
 
  return (
    <div className="space-y-4">

      {/* Map */}
      <div className="h-[500px] w-full overflow-hidden rounded-md border border-gray-300 [&_.leaflet-tile]:scale-[1.002] [&_.leaflet-tile]:[mix-blend-mode:plus-lighter]">
        <MapContainer
          center={[43.6532, -79.3832]}
          zoom={12}
          className="h-full w-full" 
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapFocus
            rows={rows}
            selectedId={selectedId}
            />

          {/* The FitBounds component refreshes whenever the map markers change, and adjusts the
              zoom and centering to frame the new set of remaining markers */}
          <FitBounds markers={markers} />

          <MarkerClusterGroup 
            iconCreateFunction={(cluster: Cluster) => {
                return L.divIcon({
                    html: `
                        <div class="flex items-center justify-center
                                    rounded-full bg-blue-600 text-white
                                    w-12 h-12 font-bold">
                        ${cluster.getChildCount()}
                        </div>
                    `,
                    className: "",
                    iconSize: [48, 48],
                    });
                }}
          >
          {rows.map((row) => (
            <Marker
              key={row.id}
              position={[
                row.latitude,
                row.longitude,
              ]}
              eventHandlers={{
                click: () => setSelectedId(row.id),
              }}
            >
              <Popup>
                <div>
                  <h3 className="font-bold">
                    <a href={row.url} target="_blank" className="font-bold">{row.title}</a><br />
                    {row.location}
                  </h3>
                  <p>
                    {row.category}
                  </p>
                  <small>
                    Lat: {row.latitude}
                    <br />
                    Lng: {row.longitude}
                  </small>
                </div>
              </Popup>
            </Marker>
          ))}
          </MarkerClusterGroup>

        </MapContainer>
      </div>

      {/* Search form */}
      <Form action="" ref={formRef} className="flex flex-wrap w-full gap-2">
        <div className="flex flex-col w-full sm:w-[280px]">
          <select 
          name="city" 
          id="city" 
          className="px-4 py-0 rounded-md border bg-gray-100 border-gray-200 h-10 text-lg"
          onChange={handleCityChange}
          >
            <option value="All">All Ontario Cities</option>
            {cities.map(city => (
                <option key={city} value={city}>
                {city}
                </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col text-lg w-full sm:w-[280px]">
          <DateRangePicker formRef={formRef} />
        </div>
        <div className="hidden flex flex-col w-16"> {/* hid this element when auto-submit logic was added */}
          <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-0 border-0 rounded h-10">Filter</button>
        </div>
      </Form>

      {/* Data summary */}
      <div className="w-full bg-orange-100 border border-orange-200 font-heading rounded-lg p-5 mt-0">
            <h2 className="heading-text">
              {!!totalFatal && <span>{totalFatal} pedestrian{totalFatal>1 && <span>s</span>} killed </span>}
              {(!!totalFatal && !!totalInjured) && <span>and </span>}
              {!!totalInjured && <span>{totalInjured} pedestrian{totalInjured>1 && <span>s</span>} injured </span>}
              {!!rows.length && <span>in {rows.length} collision{rows.length>1 && <span>s</span>}.</span>}
            </h2>
      </div>
      {/* Data table */}
      <div className="w-full bg-white border border-gray-200 rounded-lg">

          {rows.map((row) => (
            <div
              key={row.id}
              onClick={() =>
                setSelectedId(row.id)
              }
              className={`
                w-full 
                cursor-pointer
                py-3
                px-5
                bg-transparent
                border-b
                last:border-none
                border-gray-300
                flex
                flex-row
                gap-5
                md:gap-3
                ${
                  selectedId === row.id
                    ? "bg-blue-100"
                    : "hover:bg-blue-200"
                }
              `}
            >
              <h2 className="basis-[11%] font-heading text-md m-0 font-normal">{format(row.collision_date, 'MMM d, yyyy')}</h2>
              <h2 className="basis-[80%] font-heading text-md m-0 font-bold">{row.title}</h2>
              <p className="basis-[9%] m-0 mt-2">
                {row.pedestrians_injured>0 && <span className="uppercase float-right m-0 p-0 mr-4 inline-flex items-middle gap-1 font-heading text-sm">{Array.from({ length: row.pedestrians_injured }).map((_, index) => (<img key={index} src="/walk-orange.svg" alt="Pedestrianjured" className="h-4 w-auto mx-0 px-0" />))}</span> }
                {row.pedestrians_fatal>0 && <span className="uppercase float-right m-0 p-0 mr-4 inline-flex items-middle gap-1 font-heading text-sm">{Array.from({ length: row.pedestrians_fatal }).map((_, index) => (<img key={index} src="/walk-red.svg" alt="Pedestrian" className="h-4 w-auto mx-0 px-0" />))}</span> }
              </p>
            </div>
          ))}
      </div>

    </div>
  );
}