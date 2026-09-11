'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import { DistrictMetrics } from '@/app/census/page';

import 'maplibre-gl/dist/maplibre-gl.css';

interface CensusMapProps {
  metrics: Record<string, DistrictMetrics>;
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

function buildGlColorSpecification(metrics: Record<string, DistrictMetrics>): ColorSpecResult {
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

    const supabasePmtilesUrl = 'https://erdxfnhkntivheucnowj.supabase.co/storage/v1/object/public/census-tiles/ontario_csd.pmtiles';

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [-79.38, 43.65],
      zoom: 6,
    });

    const popup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 15
    });

    map.on('load', () => {
      map.addSource('ontario-csd-source', {
        type: 'vector',
        url: `pmtiles://${supabasePmtilesUrl}`,
      });

      // Compute calculations and set state for HTML UI rendering
      const colorSpec = buildGlColorSpecification(metrics);
      setLegendData(colorSpec);

      map.addLayer({
        id: 'ontario-csd-fill',
        type: 'fill',
        source: 'ontario-csd-source',
        'source-layer': 'ontario_csd',
        paint: {
          'fill-color': colorSpec.glExpression as maplibregl.ExpressionSpecification,
          'fill-opacity': 0.45,
        },
      });

      map.addLayer({
        id: 'ontario-csd-outline',
        type: 'line',
        source: 'ontario-csd-source',
        'source-layer': 'ontario_csd',
        paint: {
          'line-color': '#4b5563',
          'line-width': 0.7,
          'line-opacity': 0.4,
        },
      });
    });

    map.on('mousemove', 'ontario-csd-fill', (e) => {
      if (e.features && e.features.length > 0) {
        map.getCanvas().style.cursor = 'pointer';
        
        const feature = e.features[0];
        const props = feature.properties as { CSDNAME?: string; name?: string; CDUID?: string };
        const cduid = props.CDUID || '';
        const districtName = props.CSDNAME || props.name || 'Unknown Area';
        
        // Inside the mousemove event
        const record = metrics[cduid];

        // Determine the content based on whether the record exists
        const popupHTML = record ? `
          <div class="p-1 text-sm leading-relaxed bg-white">
            <strong class="text-base text-slate-900">${districtName}</strong>
            <hr class="my-2 border-slate-200" />
            <div class="space-y-1">
              <p><strong>CDUID:</strong> <code class="bg-slate-100 px-1 rounded">${cduid}</code></p>
              <p><strong>Total Casualties:</strong> ${record.totalCollisions}</p>
              <p><strong>Population:</strong> ${record.population.toLocaleString()}</p>
              <p class="text-red-700 font-bold">Rate per 100k: ${record.ratePer100k}</p>
            </div>
          </div>
        ` : `
          <div class="p-1 text-sm leading-relaxed bg-white">
            <strong class="text-base text-slate-900">${districtName}</strong>
            <hr class="my-2 border-slate-200" />
            <p class="text-slate-500 italic">No dataset records available for this area.</p>
          </div>
        `;

        popup.setLngLat(e.lngLat).setHTML(popupHTML).addTo(map);
      }
    });

    map.on('mouseleave', 'ontario-csd-fill', () => {
      map.getCanvas().style.cursor = '';
      popup.remove();
    });

    return () => {
      map.remove();
      maplibregl.removeProtocol('pmtiles');
    };
  }, [metrics]);

  return (
    <div style={{ width: '100%', height: '600px', position: 'relative' }}>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

      {/* 5. FLOATING LEGEND COMPONENT OVERLAY */}
      {legendData && (
        <div
          style={{
            position: 'absolute',
            bottom: '24px',
            left: '24px',
            backgroundColor: '#ffffff',
            padding: '12px 16px',
            borderRadius: '6px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            fontFamily: 'sans-serif',
            fontSize: '12px',
            color: '#1f2937',
            zIndex: 10,
            width: '220px',
            border: '1px solid #e5e7eb',
          }}
        >
          <strong style={{ fontSize: '13px', display: 'block', marginBottom: '8px', color: '#111827' }}>
            Casualty Rate per 100k
          </strong>
          
          {/* Tier 1: Stays locked explicitly to Zero counts */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ width: '16px', height: '16px', backgroundColor: '#0571b0', borderRadius: '3px', marginRight: '8px' }} />
            <span>0.0 (No Collisions)</span>
          </div>

          {/* Tier 2 */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ width: '16px', height: '16px', backgroundColor: '#92c5de', borderRadius: '3px', marginRight: '8px' }} />
            <span>0.1 – {legendData.thresholds[1].toFixed(1)}</span>
          </div>

          {/* Tier 3 */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ width: '16px', height: '16px', backgroundColor: '#f7f7f7', borderRadius: '3px', marginRight: '8px', border: '1px solid #d1d5db' }} />
            <span>{legendData.thresholds[1].toFixed(1)} – {legendData.thresholds[2].toFixed(1)}</span>
          </div>

          {/* Tier 4 */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ width: '16px', height: '16px', backgroundColor: '#f4a582', borderRadius: '3px', marginRight: '8px' }} />
            <span>{legendData.thresholds[2].toFixed(1)} – {legendData.thresholds[3].toFixed(1)}</span>
          </div>

          {/* Tier 5 */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ width: '16px', height: '16px', backgroundColor: '#ca0020', borderRadius: '3px', marginRight: '8px' }} />
            <span style={{ fontWeight: 'bold' }}>{legendData.thresholds[3].toFixed(1)} – {legendData.maxRate.toFixed(1)}+</span>
          </div>
        </div>
      )}

    </div>
  );
}
