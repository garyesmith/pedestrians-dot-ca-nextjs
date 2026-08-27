
import convertCollisionsToGeoJSON from "@/lib/convert-collisions-to-geojson";
import getCollisions from "@/lib/data/collisions";
import { NextResponse } from "next/server";
import shpwrite from "@mapbox/shp-write";

// exports all approved collisions data as an ESRI Shapefile ZIP container, with headers that trigger download

export async function GET() {

    const timestamp = new Date()
        .toISOString()
        .slice(0, 19)
        .replaceAll("-", "")
        .replaceAll(":", "")
        .replace("T", "");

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


    const zipBase64 = await shpwrite.zip(jsonData, {
        folder: "on-ped-collisions",
        types: {
            point: "on-ped-collisions",
        },
        compression: "DEFLATE",
        outputType: "base64",
    }) as string;

    const zipBuffer = Buffer.from(zipBase64, "base64");
    
    if (zipBuffer) {
        return new Response(zipBuffer, {
            headers: {
                "Content-Type": "application/zip",
                "Content-Disposition": `attachment; filename="on-ped-collisions-${timestamp}.zip"`,
            },
        });
    } else {
        return NextResponse.json(
            { status: "error" },
            { status: 500 }
        );
    }

}