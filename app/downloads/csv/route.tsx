
import { getCollisions } from "@/lib/models/collisions";
import { NextResponse } from "next/server";
import { CollisionRecord } from "@/lib/types/collisions";
import { getAllPedestrians } from "@/lib/models/pedestrians";
import type { PedestrianRecord } from "@/lib/types/pedestrians";
import JSZip from 'jszip';
import { readFile } from "fs/promises";
import path from "path";

// exports all approved collisions data as CSV file, with headers that trigger download
export async function GET() {

    const collisions:CollisionRecord[]= await getCollisions();

    let collisionHeaders: (keyof CollisionRecord)[] = [
        "id", "collision_date", "collision_timeofday", "title", "url", 
        "latitude", "longitude", "location", "city", "pedestrians_injured", 
        "pedestrians_fatal", "hit_and_run_reported", "under_influence_reported"
    ];

    let collisionCsvData = collisionHeaders.join(",");

    collisions.forEach((row) => {
        const rowValues = collisionHeaders.map(key => {
            let value = row[key];

            // cast boolean to 'yes' and 'no' here so it displays more nicely in ArcGIS Pro or simialr tools
            if ((key === 'hit_and_run_reported' || key === 'under_influence_reported') && (value === null || value === undefined || !value)) {
                value='NO';
            } else if (key === 'hit_and_run_reported' || key === 'under_influence_reported') {
                value='YES';
            }

            // convert value to string and handle nulls
            let stringValue = value === null || value === undefined ? "" : String(value);

            // Escape existing double quotes inside text fields to prevent CSV corruption
            stringValue = stringValue.replace(/"/g, '""');

            // Wrap every field safely in quotes
            return `"${stringValue}"`;
        });

        collisionCsvData += "\n" + rowValues.join(",");
    });

    // build out associated pedestrian records as a CSV
    const pedestrians:PedestrianRecord[]= await getAllPedestrians();
   
    let pedestrianHeaders: (keyof PedestrianRecord)[] = [
        "id", "collision_id", "outcome", "age", "gender"
    ];

    let pedestrianCsvData = pedestrianHeaders.join(",");

    pedestrians.forEach((row) => {

        const rowValues = pedestrianHeaders.map(key => {
            let value = row[key];

            // convert value to string and handle nulls
            let stringValue = value === null || value === undefined ? "" : String(value);

            // escape existing double quotes inside text fields to prevent CSV corruption
            stringValue = stringValue.replace(/"/g, '""');

            // wrap every field safely in quotes
            return `"${stringValue}"`;
        });

        pedestrianCsvData += "\n" + rowValues.join(",");
    });

    // create a new zip container
    const zip = new JSZip();

    // add the collisions CSV data to a file in the zip
    zip.file("collisions.csv", collisionCsvData);

    // add the pedestrians CSV data to a file in the zip
    zip.file("collisions_pedestrians.csv", pedestrianCsvData);

    // read in the readme.txt template file, swap in today's data,
    // and then add it to the zip
    const filePath = path.join(process.cwd(), "static", "readme_template.txt");
    let readmeTxt = await readFile(filePath, "utf8");
    const today=new Date().toISOString().split('T')[0];
    readmeTxt = readmeTxt.replaceAll('[DATE]', today);
    zip.file("README.txt", readmeTxt);

    const finalZipArrayBuffer = await zip.generateAsync({ type: "arraybuffer" });

    const zipBuffer = Buffer.from(finalZipArrayBuffer);
        
    const timestamp = new Date()
        .toISOString()
        .slice(0, 19)
        .replaceAll("-", "")
        .replaceAll(":", "")
        .replace("T", "");

    if (zipBuffer) {
        return new Response(zipBuffer, {
            headers: {
                "Content-Type": "application/zip",
                "Content-Disposition": `attachment; filename="collisions-csv-${timestamp}.zip"`,
            },
        });
    } else {
        return NextResponse.json(
            { status: "error" },
            { status: 500 }
        );
    }
}