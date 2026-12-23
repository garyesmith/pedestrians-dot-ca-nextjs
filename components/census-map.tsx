'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import { DistrictCollisionsData } from '@/lib/types/census-districts';

import 'maplibre-gl/dist/maplibre-gl.css';


// ============================================================
// 1. CONFIGURATION
// ============================================================

// Five colours representing collision-rate classifications:
// Dark blue = zero collisions
// Light blue = lowest positive rates
// Grey = middle positive rates
// Light red = higher positive rates
// Dark red = highest positive rates
const colors = [
  '#1a3672',
  '#60a5fa',
  '#e5e7eb',
  '#f87171',
  '#dc2626',
];

// Collision data is indexed by census district identifier (CDUID).
interface CensusMapProps {
  metrics: Record<string, DistrictCollisionsData>;
}

// Results of the classification process.
// The same thresholds are used by the map and its legend.
interface ColorSpecResult {
  glExpression: maplibregl.ExpressionSpecification;
  thresholds: number[];
  maxRate: number;
}


// ============================================================
// 2. DATA CLASSIFICATION
// ============================================================

// Assign a colour category based on a district's collision rate.
//
// Zero-rate districts always receive their own category.
// Positive rates are divided into four approximately equal groups.
function getQuintileColor(rate: number, thresholds: number[]): number {
  if (rate === 0) return 0;

  if (rate <= thresholds[0]) return 1;
  if (rate <= thresholds[1]) return 2;
  if (rate <= thresholds[2]) return 3;

  return 4;
}


// Calculate the classification thresholds and build the MapLibre
// expression that assigns a colour to each census district.
function buildGlColorSpecification(
  metrics: Record<string, DistrictCollisionsData>
): ColorSpecResult {

  // Exclude zero-rate districts and sort the remaining rates.
  // This ensures that areas without collisions don't affect
  // the classification of areas with positive collision rates.
  const rates = Object.values(metrics)
    .map(district => district.ratePer100k)
    .filter(rate => rate > 0)
    .sort((a, b) => a - b);

  // Find the 25th, 50th and 75th percentile boundaries.
  // These divide positive collision rates into four groups.
  const thresholds = [0.25, 0.5, 0.75].map(percentile =>
    rates[Math.floor(rates.length * percentile)] ?? 0
  );

  const maxRate = rates.at(-1) ?? 0;

  // Build a MapLibre match expression using each district's CDUID.
  const expression: (string | string[])[] = [
    'match',
    ['get', 'CDUID'],
  ];

  // Assign a colour to each census district.
  Object.entries(metrics).forEach(([cduid, district]) => {
    const color = colors[
      getQuintileColor(district.ratePer100k, thresholds)
    ];

    expression.push(cduid, color);
  });

  // Use grey for districts without matching collision data.
  expression.push('#e5e7eb');

  // Tell TypeScript this completed array is a valid MapLibre expression.
  const glExpression =
  expression as maplibregl.ExpressionSpecification;

  return {
    glExpression,
    thresholds: [0, ...thresholds],
    maxRate,
  };
  
}


// ============================================================
// 3. MAP INITIALIZATION AND INTERACTION
// ============================================================

export default function CensusMap({ metrics }: CensusMapProps) {

  // Reference to the HTML element where MapLibre will render the map.
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Stores the calculated thresholds for the map legend.
  const [legendData, setLegendData] = useState<ColorSpecResult | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Register the PMTiles protocol so MapLibre can read the
    // Ontario census district vector tile archive.
    const protocol = new Protocol();
    maplibregl.addProtocol('pmtiles', protocol.tile);

    const pmtilesUrl =
      'https://erdxfnhkntivheucnowj.supabase.co/storage/v1/object/public/census-tiles/ontario_lcd.pmtiles';

    // Initialize the map using a neutral basemap.
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: 'https://tiles.openfreemap.org/styles/positron',
      center: [-84.5, 48.5],
      zoom: 4,
    });

    // Reusable popup for displaying district collision statistics.
    const popup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 15,
    });

    // Wait for the basemap to load before adding our geographic data.
    map.on('load', () => {

      // Load the Ontario census district boundaries from PMTiles.
      map.addSource('ontario-lcd-source', {
        type: 'vector',
        url: `pmtiles://${pmtilesUrl}`,
      });

      // Calculate district colours and update the legend.
      const colorSpec = buildGlColorSpecification(metrics);
      setLegendData(colorSpec);

      // Add the coloured census district polygons.
      map.addLayer({
        id: 'ontario-lcd-fill',
        type: 'fill',
        source: 'ontario-lcd-source',
        'source-layer': 'ontario_lcd',
        paint: {
          'fill-color': colorSpec.glExpression,
          'fill-opacity': 0.45,
        },
      });

      // Add subtle outlines to distinguish neighbouring districts.
      map.addLayer({
        id: 'ontario-lcd-outline',
        type: 'line',
        source: 'ontario-lcd-source',
        'source-layer': 'ontario_lcd',
        paint: {
          'line-color': '#444444',
          'line-width': 0.7,
          'line-opacity': 0.4,
        },
      });
    });


    // Display collision statistics when hovering over a district.
    map.on('mousemove', 'ontario-lcd-fill', (e) => {
      if (!e.features?.length) return;

      map.getCanvas().style.cursor = 'pointer';

      const feature = e.features[0];

      const props = feature.properties as {
        CDNAME?: string;
        name?: string;
        CDUID?: string;
      };

      const cduid = props.CDUID || '';
      const districtName = props.CDNAME || props.name || 'Unknown Area';

      // Find the collision statistics associated with this district.
      const record = metrics[cduid];

      // Show statistics when available, otherwise explain that
      // no collision data exists for the selected district.
      const popupHTML = record
        ? `
          <div class="p-4 rounded-lg text-sm leading-relaxed bg-white">
            <h3 class="text-base text-slate-900">
              <b>${districtName}</b> (CDUID #${cduid})
            </h3>
            <div class="space-y-1">
              <p>
                ${record.totalCollisions || 'No'} collisions for
                ${record.population.toLocaleString()} people.
              </p>
              <p class="font-bold text-black">
                Rate per 100k: ${record.ratePer100k}
              </p>
            </div>
          </div>
        `
        : `
          <div class="p-1 text-sm leading-relaxed bg-white">
            <strong class="text-base text-slate-900">${districtName}</strong>
            <p class="text-slate-500 italic">
              No data available for this area.
            </p>
          </div>
        `;

      popup.setLngLat(e.lngLat).setHTML(popupHTML).addTo(map);
    });

    // Remove the popup and restore the cursor when leaving a district.
    map.on('mouseleave', 'ontario-lcd-fill', () => {
      map.getCanvas().style.cursor = '';
      popup.remove();
    });

    // Clean up the map and PMTiles protocol when the component
    // unmounts or the collision metrics change.
    return () => {
      map.remove();
      maplibregl.removeProtocol('pmtiles');
    };

  }, [metrics]);


  // ============================================================
  // 4. RENDER MAP AND LEGEND
  // ============================================================

  return (
    <div className="w-full h-[400px] md:h-[600px] relative rounded-xl overflow-hidden border border-white mt-4">

      {/* MapLibre renders the interactive map inside this container. */}
      <div ref={mapContainerRef} className="w-full h-full rounded-xl" />

      {/* Display the legend once the classification thresholds are ready. */}
      {legendData && (
        <div className="absolute bottom-6 left-6 z-10 w-[220px] rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-3 font-sans text-xs text-[#1f2937] shadow-[0_4px_12px_rgba(0,0,0,0.15)]">

          <strong className="mb-2 block text-[13px] text-[#111827]">
            Collision Rate per 100k
          </strong>

          {/* Zero collisions: dark blue. */}
          <div className="mb-1 flex items-center">
            <span
              className="mr-2 h-4 w-4 rounded-[3px]"
              style={{ backgroundColor: colors[0] }}
            />
            <span>0.0 (No Collisions)</span>
          </div>

          {/* Lowest positive collision rates: light blue. */}
          <div className="mb-1 flex items-center">
            <span
              className="mr-2 h-4 w-4 rounded-[3px]"
              style={{ backgroundColor: colors[1] }}
            />
            <span>
              0.0 – {legendData.thresholds[1].toFixed(1)}
            </span>
          </div>

          {/* Second positive collision-rate group: grey. */}
          <div className="mb-1 flex items-center">
            <span
              className="mr-2 h-4 w-4 rounded-[3px]"
              style={{ backgroundColor: colors[2] }}
            />
            <span>
              {legendData.thresholds[1].toFixed(1)} –{' '}
              {legendData.thresholds[2].toFixed(1)}
            </span>
          </div>

          {/* Third positive collision-rate group: light red. */}
          <div className="mb-1 flex items-center">
            <span
              className="mr-2 h-4 w-4 rounded-[3px]"
              style={{ backgroundColor: colors[3] }}
            />
            <span>
              {legendData.thresholds[2].toFixed(1)} –{' '}
              {legendData.thresholds[3].toFixed(1)}
            </span>
          </div>

          {/* Highest positive collision rates: dark red. */}
          <div className="flex items-center">
            <span
              className="mr-2 h-4 w-4 rounded-[3px]"
              style={{ backgroundColor: colors[4] }}
            />
            <span className="font-bold">
              {legendData.thresholds[3].toFixed(1)} –{' '}
              {legendData.maxRate.toFixed(1)}+
            </span>
          </div>

        </div>
      )}
    </div>
  );
}