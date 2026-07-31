
import getCollisions from "@/lib/get-collisions";
import { NextResponse } from "next/server";
import { LocationRow } from "@/lib/locations-type";

// exports all approved collisions data as CSV file, with headers that trigger download
export async function GET() {

    const collisions:LocationRow[]= await getCollisions();

    let header=collisions[0];

    const headers: (keyof LocationRow)[] = [
        "id", "collision_date", "collision_timeofday", "title", "url", 
        "latitude", "longitude", "location", "city", "pedestrians_injured", 
        "pedestrians_fatal", "occupants_injured", "occupants_fatal", 
        "other_injured", "other_fatal", "hit_and_run_reported", "under_influence_reported"
    ];

    let csvData = headers.join(",");

    collisions.forEach((row) => {
        const rowValues = headers.map(key => {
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

        csvData += "\n" + rowValues.join(",");
    });

    const timestamp = new Date()
    .toISOString()
    .slice(0, 19)
    .replaceAll("-", "")
    .replaceAll(":", "")
    .replace("T", "");
    
     if (csvData !== undefined) {
        return new NextResponse(csvData, {
            status: 200,
            headers: {
                "Content-Type": "text/csv",
                "Content-Disposition": `attachment; filename="on-ped-collisions-${timestamp}.csv"`,
            },
        });
    }
    
    return NextResponse.json(
        { status: "error" },
        { status: 500 }
    );
}