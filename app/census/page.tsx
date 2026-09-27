
import { createClient } from "@/lib/supabase/server";
import { getCollisionCensusDistrictRates } from "@/lib/models/collisions";
import CensusMap from '@/components/census-map';

export default async function CensusPage() {

  const cesusDistrictCollisionData = await getCollisionCensusDistrictRates();

  return (
    <main style={{ padding: '24px', fontFamily: 'sans-serif' }}>
      <h1 style={{ marginBottom: '4px' }}>Pedestrian Collision Rates by Census District</h1>
      {/* Pass your computed database metrics object directly down as a prop */}
      <CensusMap metrics={cesusDistrictCollisionData} />
    </main>
  );
}
