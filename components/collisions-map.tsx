"use client";

import { useState, useEffect } from "react";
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
//import "react-datepicker/dist/react-datepicker.css";
import DateRangePicker from "@/components/date-range-picker";

type Props = {
  rows: LocationRow[];
  cityFilter: React.ReactNode;
};

type Cluster = {
    getChildCount: () => number;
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
  cityFilter,
}: Props) {

  // set values related to datepickers
  //const [startDate, setStartDate] = useState<Date | null>(new Date(2026, 4, 10));
  //const [endDate, setEndDate] = useState<Date | null>(new Date());

  //const minDate:Date | null = new Date(2026, 4, 10);
  //const maxDate:Date | null = new Date();
  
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
  
  return (
    <div className="space-y-6">

      {/* Map */}
      <div className="h-[500px] w-full overflow-hidden rounded-lg [&_.leaflet-tile]:scale-[1.002] [&_.leaflet-tile]:[mix-blend-mode:plus-lighter]">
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
      <Form action="" className="flex flex-wrap w-full w-full gap-2">
        <div className="flex flex-col w-full basis-full sm:basis-auto sm:w-60">
          {cityFilter}
        </div>
        <div className="flex flex-col w-auto min-w-[120px]">
          <DateRangePicker />
        </div>
        <div className="flex flex-col w-16">
          <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-0 border-0 rounded h-10">Filter</button>
        </div>
      </Form>

      {/* Data table */}
      <div className="w-full">

          {rows.map((row) => (
            <div
              key={row.id}
              onClick={() =>
                setSelectedId(row.id)
              }
              className={`
                w-full 
                border-1
                rounded-xl
                cursor-pointer
                my-3
                mx-0 
                p-5
                ${
                  selectedId === row.id
                    ? "bg-blue-200"
                    : "hover:bg-blue-300"
                }
                bg-slate-200
                hover:bg-blue-300
              `}
            >
              <h2 className="font-heading text-2xl">{row.title}</h2>
              <p className="text-lg">{row.location.replace(', ON, Canada','')} on {format(row.collision_date, 'MMMM d, yyyy')}</p>
              <p className="w-full clear-both mt-2 mb-5">
                {row.pedestrians_injured>0 && <span className="uppercase float-left m-0 p-0 mr-4 inline-flex items-middle gap-1 font-heading text-sm">{Array.from({ length: row.pedestrians_injured }).map((_, index) => (<img key={index} src="/walk-orange.svg" alt="Pedestrianjured" className="h-4 w-auto mx-0 px-0" />))} injured</span> }
                {row.pedestrians_fatal>0 && <span className="uppercase float-left m-0 p-0 mr-4 inline-flex items-middle gap-1 font-heading text-sm">{Array.from({ length: row.pedestrians_fatal }).map((_, index) => (<img key={index} src="/walk-red.svg" alt="Pedestrian" className="h-4 w-auto mx-0 px-0" />))} fatal</span> }
                {row.occupants_injured>0 && <span className="uppercase float-left m-0 p-0 mr-4 inline-flex items-middle gap-1 font-heading text-sm">{Array.from({ length: row.occupants_injured }).map((_, index) => (<img key={index} src="/truck-orange.svg" alt="Vehicle Occupant" className="h-5 w-auto mx-0 px-0" />))} injured</span> }
                {row.occupants_fatal>0 && <span className="uppercase float-left m-0 p-0 mr-4 inline-flex items-middle gap-1 font-heading text-sm">{Array.from({ length: row.occupants_fatal }).map((_, index) => (<img key={index} src="/truck-red.svg" alt="Vehicle Occupant" className="h-5 w-auto mx-0 px-0" />))} fatal</span> }
                {row.other_injured>0 && <span className="uppercase float-left m-0 p-0 mr-4 inline-flex items-middle gap-1 font-heading text-sm">{Array.from({ length: row.other_injured }).map((_, index) => (<img key={index} src="/other-orange.svg" alt="Other" className="h-5 w-auto mx-0 px-0" />))} injured</span> }
                {row.other_fatal>0 && <span className="uppercase float-left m-0 p-0 mr-4 inline-flex items-middle gap-1 font-heading text-sm">{Array.from({ length: row.other_fatal }).map((_, index) => (<img key={index} src="/other-red.svg" alt="Other" className="h-5 w-auto mx-0 px-0" />))} fatal</span> }                
              </p>
            </div>
          ))}
      </div>

    </div>
  );
}