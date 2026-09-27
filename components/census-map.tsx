'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import { DistrictCollisionsData } from '@/lib/types/census-districts';

import 'maplibre-gl/dist/maplibre-gl.css';

interface CensusMapProps {
  metrics: Record<string, DistrictCollisionsData>;
}

// Structuring a type definition to pass thresholds safely out of the processing engine
interface ColorSpecResult {
  glExpression: any[];
  minRate: number;
  maxRate: number;
  thresholds: number[];
}

let colors=['#1a3672', '#60a5fa', '#e5e7eb', '#f87171', '#dc2626'];

// determine color classification for given census district collision rate per 100k
function getQuintileColor(rate: number, thresholds: number[]): number {
  if (rate === 0) return 0; // all 0 collision district get lowest classification
  if (rate <= thresholds[0]) return 1; 
  if (rate <= thresholds[1]) return 2;
  if (rate <= thresholds[2]) return 3;
  return 4; 
}

function buildGlColorSpecification(metrics: Record<string, DistrictCollisionsData>): ColorSpecResult {
  const glExpression: any[] = ['match', ['get', 'CDUID']];
  const entries = Object.entries(metrics);

  // Isolate only the regions that actually have positive collision rates
  const positiveRates = Object.values(metrics)
    .map((m) => m.ratePer100k)
    .filter((rate) => rate > 0)
    .sort((a, b) => a - b);

  const minRate = positiveRates.length > 0 ? Math.min(...Object.values(metrics).map(m => m.ratePer100k)) : 0;
  const maxRate = positiveRates.length > 0 ? positiveRates[positiveRates.length - 1] : 0;
  const totalPositives = positiveRates.length;

  // Split only the POSITIVE numbers into 4 even tiers
  const thresholds = [
    positiveRates[Math.floor(totalPositives * 0.25)] || 0,
    positiveRates[Math.floor(totalPositives * 0.50)] || 0,
    positiveRates[Math.floor(totalPositives * 0.75)] || 0
  ];

  if (entries.length === 0) {
    glExpression.push('NOTHING_FOUND', '#e5e7eb');
  } else {
    entries.forEach(([cduid, item]) => {
      const bucketColor = colors[getQuintileColor(item.ratePer100k, thresholds)];
      glExpression.push(cduid, bucketColor);
    });
  }

  glExpression.push('#e5e7eb');
  
  // Pass an adjusted 4-threshold set down to the HTML Legend Component
  return { 
    glExpression, 
    minRate, 
    maxRate, 
    // Format: [0, first positive split, second positive split, third positive split]
    thresholds: [0, thresholds[0], thresholds[1], thresholds[2]] 
  };
}

export default function CensusMap({ metrics }: CensusMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  
  // Create a tracking state for legend text values that runs exactly once on load
  const [legendData, setLegendData] = useState<ColorSpecResult | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const protocol = new Protocol();
    maplibregl.addProtocol('pmtiles', protocol.tile);

    const supabasePmtilesUrl = 'https://erdxfnhkntivheucnowj.supabase.co/storage/v1/object/public/census-tiles/ontario_lcd.pmtiles';

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: "https://tiles.openfreemap.org/styles/positron",
      center: [-84.5, 48.5], 
      zoom: 4,
    });

    const popup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 15
    });

    map.on('load', () => {
      map.addSource('ontario-lcd-source', {
        type: 'vector',
        url: `pmtiles://${supabasePmtilesUrl}`,
      });

      // Compute calculations and set state for HTML UI rendering
      const colorSpec = buildGlColorSpecification(metrics);
      setLegendData(colorSpec);

      map.addLayer({
        id: 'ontario-lcd-fill',
        type: 'fill',
        source: 'ontario-lcd-source',
        'source-layer': 'ontario_lcd',
        paint: {
          'fill-color': colorSpec.glExpression as maplibregl.ExpressionSpecification,
          'fill-opacity': 0.45,
        },
      });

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

    map.on('mousemove', 'ontario-lcd-fill', (e) => {
      if (e.features && e.features.length > 0) {
        map.getCanvas().style.cursor = 'pointer';
        
        const feature = e.features[0];
        const props = feature.properties as { CDNAME?: string; name?: string; CDUID?: string };
        const cduid = props.CDUID || '';
        const districtName = props.CDNAME || props.name || 'Unknown Area';
        
        // Inside the mousemove event
        const record = metrics[cduid];

        // Determine the content based on whether the record exists
        const popupHTML = record ? `
          <div class="p-4 rounded-lg text-sm leading-relaxed bg-white">
            <h3 class="text-base text-slate-900"><b>${districtName}</b> (CDUID #${cduid})</h3>
            <div class="space-y-1">
              <p>${record.totalCollisions || 'No'} collisions for ${record.population.toLocaleString()} people.</p>
              <p class="font-bold text-black">Rate per 100k: ${record.ratePer100k}</p>
            </div>
          </div>
        ` : `
          <div class="p-1 text-sm leading-relaxed bg-white">
            <strong class="text-base text-slate-900">${districtName}</strong>
            <p class="text-slate-500 italic">No data available for this area.</p>
          </div>
        `;

        popup.setLngLat(e.lngLat).setHTML(popupHTML).addTo(map);
      }
    });

    map.on('mouseleave', 'ontario-lcd-fill', () => {
      map.getCanvas().style.cursor = '';
      popup.remove();
    });

    return () => {
      map.remove();
      maplibregl.removeProtocol('pmtiles');
    };
  }, [metrics]);

  return (
   <div className="w-full h-[400px] md:h-[600px] relative rounded-xl overflow-hidden border border-white mt-4">
      <div ref={mapContainerRef} className="w-full h-full rounded-xl" />

      {legendData && (
        <div className="absolute bottom-6 left-6 z-10 w-[220px] rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-3 font-sans text-xs text-[#1f2937] shadow-[0_4px_12px_rgba(0,0,0,0.15)]">
          <strong className="mb-2 block text-[13px] text-[#111827]">
            Collision Rate per 100k
          </strong>

          <div className="mb-1 flex items-center">
            <span className="mr-2 h-4 w-4 rounded-[3px]" style={{ backgroundColor: colors[0] }} />
            <span>0.0 (No Collisions)</span>
          </div>

          <div className="mb-1 flex items-center">
            <span className="mr-2 h-4 w-4 rounded-[3px]" style={{ backgroundColor: colors[1] }} />
            <span>0.1 – {legendData.thresholds[1].toFixed(1)}</span>
          </div>

          <div className="mb-1 flex items-center">
            <span className="mr-2 h-4 w-4 rounded-[3px]" style={{ backgroundColor: colors[2] }} />
            <span>
              {legendData.thresholds[1].toFixed(1)} –{" "}
              {legendData.thresholds[2].toFixed(1)}
            </span>
          </div>

          <div className="mb-1 flex items-center">
            <span className="mr-2 h-4 w-4 rounded-[3px]" style={{ backgroundColor: colors[3] }} />
            <span>
              {legendData.thresholds[2].toFixed(1)} –{" "}
              {legendData.thresholds[3].toFixed(1)}
            </span>
          </div>

          <div className="flex items-center">
            <span className="mr-2 h-4 w-4 rounded-[3px]" style={{ backgroundColor: colors[4] }} />
            <span className="font-bold">
              {legendData.thresholds[3].toFixed(1)} –{" "}
              {legendData.maxRate.toFixed(1)}+
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
