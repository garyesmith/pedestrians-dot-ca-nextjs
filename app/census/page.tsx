
import { createClient } from "@/lib/supabase/server";
import CensusMap from '@/components/census-map';

export interface DistrictMetrics {
  cduid: string;
  totalCollisions: number;
  population: number;
  ratePer100k: number;
}

async function getCollisionRates(): Promise<Record<string, DistrictMetrics>> {
  
  const supabase = await createClient();

  console.log("Supabase client initialized, fetching data tables...");

  // 1. FIXED: Update column name to 'census_CDUID' matching your database schema
  const { data: collisionsData, error: collError } = await supabase
    .from('collisions')
    .select('census_CDUID, pedestrians_injured, pedestrians_fatal')
    .eq("status", "approved")
    .eq("category", "collision");

  // 2. Keep this as 'cduid' since your districts table uses that name
  const { data: districtsData, error: distError } = await supabase
    .from('census_districts')
    .select('CDUID, population_2021');

  if (collError || distError) {
    console.error('Supabase fetch failure:', collError || distError);
    return {};
  }

  console.log(`Fetched ${collisionsData?.length || 0} collisions and ${districtsData?.length || 0} districts`);

  // 3. FIXED: Aggregate using the correct column name 'census_CDUID'
  const collisionTotals: Record<string, number> = {};
  collisionsData?.forEach((row) => {
    // Read the column via its precise database name token
    const recordCduid = row.census_CDUID; 
    if (!recordCduid) return;
    
    const casualties = (row.pedestrians_injured || 0) + (row.pedestrians_fatal || 0);
    collisionTotals[recordCduid] = (collisionTotals[recordCduid] || 0) + casualties;
  });

  // 4. Combine seamlessly with demographic baselines
  const processedMetrics: Record<string, DistrictMetrics> = {};
  
  districtsData?.forEach((district) => {
    const cduid = district.CDUID;
    const population = district.population_2021 || 0;
    const totalCollisions = collisionTotals[cduid] || 0;

    const ratePer100k = population > 0 ? (totalCollisions / population) * 100000 : 0;

    processedMetrics[cduid] = {
      cduid,
      totalCollisions,
      population,
      ratePer100k: parseFloat(ratePer100k.toFixed(2)),
    };
  });

  return processedMetrics;
}


export default async function CensusPage() {

  const metricsData = await getCollisionRates();

  //console.log("got metrics data");
  //console.log(metricsData);

  return (
    <main style={{ padding: '24px', fontFamily: 'sans-serif' }}>
      <h1 style={{ marginBottom: '4px' }}>Ontario Pedestrian Safety Metrics</h1>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        Casualty rate per 100,000 residents grouped by Census Division bounds.
      </p>
      {/* Pass your computed database metrics object directly down as a prop */}
      <CensusMap metrics={metricsData} />
    </main>
  );
}
