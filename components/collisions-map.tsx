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

type Props = {
    rows: LocationRow[];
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

  return (
    <div className="space-y-6">

      {/* Map */}
      <div className="h-[500px] w-full overflow-hidden rounded-lg">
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


      {/* Data table */}
      <table className="w-full border-collapse border">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2 text-left">
              Source
            </th>
            <th className="border p-2 text-left">
              Description
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              onClick={() =>
                setSelectedId(row.id)
              }
              className={`
                cursor-pointer
                ${
                  selectedId === row.id
                    ? "bg-yellow-100"
                    : "hover:bg-gray-50"
                }
              `}
            >
              <td className="border p-2">
                <a href={row.url} target="_blank" className="font-bold">{row.title}</a><br />
                {row.location}<br />
                At {row.collision_date} at {row.collision_timeofday}
              </td>

              <td className="border p-2">
                {row.category}
              </td>

            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}