
import convertCollisionsToGeoJSON from "@/lib/convert-collisions-to-geojson";
import { getCollisions } from "@/lib/models/collisions";
import { getAllPedestrians } from "@/lib/models/pedestrians";
import type { PedestrianRecord } from "@/lib/types/pedestrians";
import { NextResponse } from "next/server";
import shpwrite from "@mapbox/shp-write";
import JSZip from 'jszip';
import { readFile } from "fs/promises";
import path from "path";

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


    // build out associated pedestrian records as a CSV
    const pedestrians:PedestrianRecord[]= await getAllPedestrians();
   
    const headers: (keyof PedestrianRecord)[] = [
        "id", "collision_id", "outcome", "age", "gender"
    ];

    let csvData = headers.join(",");

    pedestrians.forEach((row) => {

        const rowValues = headers.map(key => {
            let value = row[key];

            // convert value to string and handle nulls
            let stringValue = value === null || value === undefined ? "" : String(value);

            // escape existing double quotes inside text fields to prevent CSV corruption
            stringValue = stringValue.replace(/"/g, '""');

            // wrap every field safely in quotes
            return `"${stringValue}"`;
        });

        csvData += "\n" + rowValues.join(",");
    });
    
    // create the base shapefile, in zip format
    const zipBase64 = await shpwrite.zip(jsonData, {
        folder: "collisions",
        types: {
            point: "collisions",
        },
        compression: "DEFLATE",
        outputType: "base64",
    }) as string;

    // load the shapefile zip into a JSZip object so it can be modified
    const zip = new JSZip();
    await zip.loadAsync(zipBase64, { base64: true });

    // target existing subfolder in the zip
    const subFolder = zip.folder("collisions");

    // add additional files to the ZIP folder
    if (subFolder) {

        // add the CSV data to a file in the zip
        subFolder.file("collisions_pedestrians.csv", csvData);

        // read in the readme.txt template file, swap in today's data,
        // and then add it to the zip
        const filePath = path.join(process.cwd(), "static", "readme_template.txt");
        let readmeTxt = await readFile(filePath, "utf8");
        const today=new Date().toISOString().split('T')[0];
        readmeTxt = readmeTxt.replaceAll('[DATE]', today);
        subFolder.file("README.txt", readmeTxt);

        const finalZipArrayBuffer = await zip.generateAsync({ type: "arraybuffer" });

        const zipBuffer = Buffer.from(finalZipArrayBuffer);
            
        if (zipBuffer) {
            return new Response(zipBuffer, {
                headers: {
                    "Content-Type": "application/zip",
                    "Content-Disposition": `attachment; filename="collisions-shp-${timestamp}.zip"`,
                },
            });
        } else {
            return NextResponse.json(
                { status: "error" },
                { status: 500 }
            );
        }
    }
}