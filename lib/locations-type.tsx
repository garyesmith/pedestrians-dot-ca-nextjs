
export type LocationRow = {
  id: string;
  title: string;
  url: string;
  collision_date: string,
  collision_timeofday: string,
  latitude: number;
  longitude: number;
  location: string;
  category: string;
  pedestrians_injured: number;
  pedestrians_fatal: number;
  hit_and_run_reported: boolean;
  under_influence_reported: boolean;
  city: string;
};