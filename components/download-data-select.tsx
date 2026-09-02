"use client";

import Link from "next/link";

export default function DownloadDataSelect() {
  return (
    <select id="download" 
            key={Date.now()} 
            name="download" 
            defaultValue="" 
            autoComplete="off" 
            className="font-body hidden sm:block sm:absolute top-1 right-0 text-sm text-sky-700 bg-gray-100 rounded px-5 py-1"
            onChange={(e) => {
                if (e.target.value.length) {
                    window.location.href = "/downloads/"+e.target.value;
                }
            }}
    >
        <option value="" disabled>Download data as...</option>
        <option value="geojson">GeoJSON [WGS84]</option>
        <option value="shapefile">ESRI Shapefile [WGS84]</option>
        <option value="csv">CSV [WGS84]</option>
    </select>
  );
}