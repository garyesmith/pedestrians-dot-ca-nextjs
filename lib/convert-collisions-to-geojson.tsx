import { LocationRow } from "@/lib/locations-type";
import type {
  Feature,
  FeatureCollection,
  Point,
} from "geojson";

// converts collision data to GeoJSON format
export default function convertCollisionsToGeoJSON(rows: LocationRow[]): FeatureCollection<Point> {
  
  return {
    type: "FeatureCollection",

    features: rows.map(
      (row): Feature<Point> => ({
        type: "Feature",

        geometry: {
          type: "Point",
          coordinates: [
            row.longitude,
            row.latitude,
          ],
        },

        properties: {
          id: row.id,
          title: row.title,
          url: row.url,
          location: row.location,
          city: row.city,
          collision_date: row.collision_date,
          collision_timeofday: row.collision_timeofday,
          pedestrians_injured: row.pedestrians_injured,
          pedestrians_fatal: row.pedestrians_fatal,
          occupants_injured: row.pedestrians_injured,
          occupants_fatal: row.pedestrians_fatal,
          other_injured: row.pedestrians_injured,
          other_fatal: row.pedestrians_fatal,
          hit_and_run_reported: row.hit_and_run_reported,
          under_influence_reported: row.under_influence_reported,
        },
      })
    ),
  };
}