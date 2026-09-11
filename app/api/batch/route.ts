import { NextResponse } from 'next/server';
import { getCollisions } from '@/lib/models/collisions';
import type { CollisionRecord } from '@/lib/types/collisions';

export async function GET(request: Request) {
  const { origin } = new URL(request.url);

  // 1. Fetch your array of collision records
  const collisions = await getCollisions();

  let sql = '';

  // 2. Use a standard for...of loop so 'await' works correctly
  for (const collision of collisions) {
    // Skip records missing coordinate data
    if (!collision.latitude || !collision.longitude) continue;

    const params = new URLSearchParams({
      lat: collision.latitude.toString(),
      lng: collision.longitude.toString()
    });

    const apiUrl = `${origin}/api/census?${params.toString()}`;

    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 200) {
        const data = await response.json();
        const cleanName = data.CDNAME.replace(/'/g, "''");
        sql += `\nUPDATE public.collisions SET census_CDUID='${data.CDUID}', census_CDNAME='${cleanName}', census_CDTYPE='${data.CDTYPE}' WHERE id='${collision.id}';`;
      }
    } catch (error) {
      console.error(`Error processing collision ID ${collision.id}:`, error);
    }
  }

  // 6. Return the constructed SQL text file back to the browser
  return new NextResponse(sql, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}
