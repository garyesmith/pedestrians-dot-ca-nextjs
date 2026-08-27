
import convertCollisionsToGeoJSON from "@/lib/convert-collisions-to-geojson";
import getCollisions from "@/lib/data/collisions";
import { NextResponse } from "next/server";

// exports all approved collisions data as GeoJSON file, with headers that trigger download
export async function GET() {

    const collisions= await getCollisions();

    let jsonData = convertCollisionsToGeoJSON(collisions);

    // booleans cause problems in ArcGIS Pro, so let's make them strings "YES" and "NO" instead
    // (but not modifying converCollisionsToGeoJSON function because it's used internally elsewhere where we may want the booleans)
    jsonData.features.forEach((feature) => {
        if (feature.properties) {
            feature.properties.hit_and_run_reported =
            feature.properties.hit_and_run_reported === true ? "YES" : "NO";

            feature.properties.under_influence_reported =
            feature.properties.under_influence_reported === true ? "YES" : "NO";
        }
    });

    const timestamp = new Date()
    .toISOString()
    .slice(0, 19)
    .replaceAll("-", "")
    .replaceAll(":", "")
    .replace("T", "");
    
     if (jsonData !== undefined) {
        return NextResponse.json(jsonData, {
            headers: {
                "Content-Type": "application/geo+json",
                "Content-Disposition": `attachment; filename="on-ped-collisions-${timestamp}.geojson"`,
            },
        });
    }

    return NextResponse.json(
        { status: "error" },
        { status: 500 }
    );
}