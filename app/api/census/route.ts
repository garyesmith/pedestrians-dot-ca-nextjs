import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import * as topojson from 'topojson-client';
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import { point } from '@turf/helpers';
import type { FeatureCollection, Polygon, MultiPolygon, Feature } from 'geojson';
import { connection } from 'next/server';

interface CsdProperties {
  CDUID: string;
  CDNAME: string;
  CDTYPE: string;
}

type CsdFeature = Feature<Polygon | MultiPolygon, CsdProperties>;

// Cache the parsed GeoJSON features in memory across API executions
let cachedFeatures: CsdFeature[] = [];

try {
  // path to simplified topojson file
  const filePath = path.join(process.cwd(), 'static', 'ontario_csd_2025_simplified.topojson');
  
  if (fs.existsSync(filePath)) {
    const fileData = fs.readFileSync(filePath, 'utf8');
    const topoData = JSON.parse(fileData);

    // decode TopoJSON back into a standard GeoJSON FeatureCollection in memory.
    const geojson = topojson.feature(topoData, topoData.objects.ontario_csd_2025) as unknown as FeatureCollection<Polygon | MultiPolygon, CsdProperties>;
    cachedFeatures = geojson.features;
    
    console.log(`Loaded ${cachedFeatures.length} simplified census districts into memory.`);
  } else {
    console.error('TopoJSON file not found at:', filePath);
  }
} catch (err) {
  console.error('Failed to initialize census data:', err);
}

export async function GET(request: Request) {
  await connection();

  try {
    const { searchParams } = new URL(request.url);
    const latStr = searchParams.get('lat');
    const lngStr = searchParams.get('lng');

    if (!latStr || !lngStr) {
      return NextResponse.json({ error: 'Missing lat or lng parameters.' }, { status: 400 });
    }

    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);

    if (isNaN(lat) || isNaN(lng)) {
      return NextResponse.json({ error: 'Invalid coordinates.' }, { status: 400 });
    }

    if (cachedFeatures.length === 0) {
      return NextResponse.json({ error: 'Census data unavailable.' }, { status: 500 });
    }

    const userPoint = point([lng, lat]);
    let matchedDistrict: CsdProperties | null = null;

    // Loop through the features. At 314KB, this array iteration is blazingly fast.
    for (const feature of cachedFeatures) {
      if (booleanPointInPolygon(userPoint, feature)) {
        matchedDistrict = feature.properties;
        break;
      }
    }

    if (matchedDistrict) {
      return NextResponse.json({
        CDUID: matchedDistrict.CDUID,
        CDNAME: matchedDistrict.CDNAME,
        CDTYPE: matchedDistrict.CDTYPE
      });
    }

    return NextResponse.json({ error: 'Point outside Ontario boundaries.' }, { status: 404 });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
